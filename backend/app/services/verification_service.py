import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser

from fastapi import HTTPException
from sqlalchemy import and_, case, exists, func, or_, select

from app.core.config import get_settings
from app.core.network_security import VerificationFailure, destination
from app.core.permissions import ROLE_PERMISSIONS
from app.models.project import ProjectEnvironment, ProjectScope
from app.models.verification import VerificationAttempt, VerificationChallenge
from app.services.activity_service import record_activity
from app.services.dns_verification_service import record_name, txt_tokens
from app.services.notification_service import notify
from app.services.secure_http_service import fetch_proof

AUTHORIZATION_TERMS = "2026-11-step-6"


def now():
    return datetime.now(timezone.utc)


def new_token():
    return secrets.token_urlsafe(32)


def token_hash(token):
    return hashlib.sha256(token).hexdigest()


def tokens_match(candidates, expected):
    return any(hmac.compare_digest(token_hash(candidate), expected) for candidate in candidates)


class HeadProof(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.state = "before"
        self.ignored = None
        self.tokens = []

    def handle_starttag(self, tag, attrs):
        if self.ignored:
            return
        if tag == "head" and self.state == "before":
            self.state = "head"
        elif tag == "body" or (self.state == "head" and tag not in {
            "base", "link", "meta", "noscript", "script", "style", "template", "title",
        }):
            self.state = "after"
        elif self.state == "head" and tag in {"template", "noscript", "script", "style", "title"}:
            self.ignored = tag
        elif tag == "meta" and self.state == "head":
            attributes = dict(attrs)
            if len(attributes) == len(attrs) and attributes.get("name") == "bugpilot-verification" and attributes.get("content"):
                self.tokens.append(attributes["content"].encode("utf-8"))

    def handle_endtag(self, tag):
        if self.ignored:
            if tag == self.ignored:
                self.ignored = None
        elif tag == "head":
            self.state = "after"

    def handle_data(self, data):
        if not self.ignored and data.strip():
            self.state = "after"


async def check_proof(method, origin, expected):
    if method == "dns":
        candidates = await txt_tokens(origin)
    else:
        body = await fetch_proof(origin, file=method == "file")
        if method == "file":
            candidates = [body.removeprefix(b"bugpilot-verification=").removesuffix(b"\n")] if body.startswith(b"bugpilot-verification=") else []
        else:
            parser = HeadProof()
            parser.feed(body.decode("utf-8", errors="replace"))
            parser.close()
            candidates = parser.tokens
    if not tokens_match(candidates, expected):
        raise VerificationFailure("proof_mismatch", "The published verification value does not match this challenge.")


def method_available(method):
    return method == "dns" or get_settings().verification_http_enabled


def validate_method(method, env):
    if not method_available(method):
        raise HTTPException(503, "HTTP verification is disabled until outbound network controls are configured")
    try:
        if method == "dns":
            record_name(env.normalized_origin)
        else:
            destination(env.normalized_origin)
    except VerificationFailure as exc:
        raise HTTPException(422, exc.message) from None


def authorized(env):
    return bool(env.authorization_confirmed_at and not env.authorization_revoked_at
                and env.authorized_origin == env.normalized_origin)


def effective_status(env, challenge=None):
    expires = env.verification_expires_at
    if challenge and env.verification_status in ("pending", "failed"):
        expires = challenge.expires_at
    if expires and expires <= now() and env.verification_status in ("verified", "pending", "failed"):
        return "expired"
    if env.verification_status == "verified" and not (
        expires and authorized(env) and challenge and challenge.status == "verified"
        and challenge.id == env.active_verification_id and challenge.environment_id == env.id
        and challenge.project_id == env.project_id and challenge.normalized_origin == env.normalized_origin
    ):
        return "unverified"
    return env.verification_status


def effective_status_expression(environment):
    return case(
        (and_(environment.verification_status == "verified", environment.verification_expires_at <= func.now()), "expired"),
        (and_(environment.verification_status.in_(("pending", "failed")), select(VerificationChallenge.expires_at)
              .where(VerificationChallenge.id == environment.active_verification_id).scalar_subquery() <= func.now()), "expired"),
        (and_(environment.verification_status == "verified", or_(environment.verification_expires_at.is_(None),
               environment.authorization_confirmed_at.is_(None), environment.authorization_revoked_at.is_not(None),
               environment.authorized_origin.is_distinct_from(environment.normalized_origin),
               ~exists().where(VerificationChallenge.id == environment.active_verification_id,
                               VerificationChallenge.environment_id == environment.id,
                               VerificationChallenge.project_id == environment.project_id,
                               VerificationChallenge.normalized_origin == environment.normalized_origin,
                               VerificationChallenge.status == "verified"))), "unverified"),
        else_=environment.verification_status,
    )


async def active_challenge(db, env):
    return await db.get(VerificationChallenge, env.active_verification_id) if env.active_verification_id else None


async def invalidate(db, env, *, status="revoked", revoke_authorization=False):
    challenge = await active_challenge(db, env)
    if challenge and challenge.status in ("pending", "verified"):
        challenge.status = "revoked"
        challenge.revoked_at = now()
    env.active_verification_id = None
    env.verification_status = status
    env.verification_method = None
    env.verified_at = None
    env.verification_expires_at = None
    if revoke_authorization and env.authorization_confirmed_at:
        env.authorization_revoked_at = now()


async def expire(db, project, env, challenge, request, actor):
    if env.verification_status == "expired" or effective_status(env, challenge) != "expired":
        return
    env.verification_status = "expired"
    if challenge and challenge.status in ("pending", "verified"):
        challenge.status = "expired"
    await audit(db, project, env, actor, request, "verification.expired", recipient=challenge.created_by if challenge else None)


async def audit(db, project, env, actor, request, kind, *, recipient=None, send=False):
    record_activity(db, actor, kind, "project", project.id, workspace_id=project.workspace_id,
                    request_id=request.state.request_id, environment_id=env.id)
    if recipient or send:
        await notify(db, recipient or actor, kind, kind.replace(".", " ").capitalize(), env.name,
                     workspace_id=project.workspace_id,
                     action_url=f"/dashboard/projects/{project.id}/environments/{env.id}/verification",
                     preference="workspace_updates")


async def limit_challenges(db, project):
    since = now() - timedelta(hours=1)
    count = await db.scalar(select(func.count()).select_from(VerificationChallenge).where(
        VerificationChallenge.workspace_id == project.workspace_id, VerificationChallenge.created_at >= since,
    ))
    if count >= get_settings().verification_challenges_per_hour:
        raise HTTPException(429, "This workspace has reached its hourly challenge limit", headers={"Retry-After": "3600"})


async def limit_attempts(db, project, method):
    settings = get_settings()
    since = now() - timedelta(hours=1)
    method_filter = VerificationAttempt.verification_method == "dns" if method == "dns" else VerificationAttempt.verification_method.in_(("meta", "file"))
    threshold = settings.verification_dns_attempts_per_hour if method == "dns" else settings.verification_http_attempts_per_hour
    total, matching = (await db.execute(select(func.count(), func.count().filter(method_filter))
        .join(VerificationChallenge, VerificationChallenge.id == VerificationAttempt.challenge_id)
        .where(VerificationChallenge.workspace_id == project.workspace_id, VerificationAttempt.created_at >= since))).one()
    if total >= settings.verification_attempts_per_hour or matching >= threshold:
        raise HTTPException(429, "This workspace has reached its hourly verification limit", headers={"Retry-After": "3600"})


async def eligible(db, workspace, project, env, role):
    scope = await db.scalar(select(ProjectScope.configuration).where(ProjectScope.project_id == project.id)) or {}
    challenge = await active_challenge(db, env)
    checks = {
        "workspace_inactive": workspace.status == "active",
        "project_inactive": project.status == "active" and project.workspace_id == workspace.id,
        "environment_inactive": env.status == "active" and env.project_id == project.id,
        "authorization_required": authorized(env),
        "verification_required": effective_status(env, challenge) == "verified" and bool(
            challenge and challenge.status == "verified" and challenge.normalized_origin == env.normalized_origin
            and challenge.environment_id == env.id and challenge.project_id == project.id
            and challenge.workspace_id == workspace.id),
        "origin_outside_scope": env.normalized_origin in scope.get("allowed_origins", []),
        "scope_incomplete": bool(scope.get("included_paths") and scope.get("allowed_http_methods")),
        "permission_required": "testing:write" in ROLE_PERMISSIONS.get(role, ()),
    }
    reasons = [reason for reason, passed in checks.items() if not passed]
    return {"eligible": not reasons, "reasons": reasons}
