from datetime import timedelta
from time import monotonic
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import StrictBool
from sqlalchemy import select

from app.api.v1.endpoints.projects import Read
from app.api.v1.endpoints.workspaces import Limit, Page
from app.core.config import get_settings
from app.core.network_security import VerificationFailure
from app.dependencies.project import require_environment_access, require_project_permission
from app.dependencies.workspace import Db, User, workspace_access
from app.models.project import Project
from app.models.verification import VerificationAttempt, VerificationChallenge
from app.schemas.workspace import Inputs
from app.services.dns_verification_service import record_name
from app.services.project_service import fields
from app.services import verification_service as service

router = APIRouter(prefix="/projects/{project_id}/environments/{environment_id}")
manage_project = require_project_permission("verification:write")
Manage = Annotated[Project, Depends(manage_project)]


class CreateChallenge(Inputs):
    method: Literal["dns", "meta", "file"]


class DeclareAuthorization(Inputs):
    confirmed: StrictBool


async def environment(db, project, environment_id, *, writable=False):
    env = await require_environment_access(db, project, environment_id)
    if writable and env.status != "active":
        raise HTTPException(409, "The environment is archived")
    return env


async def challenge_details(db, project, env, identifier):
    row = await db.scalar(select(VerificationChallenge).where(
        VerificationChallenge.id == identifier, VerificationChallenge.environment_id == env.id,
        VerificationChallenge.project_id == project.id, VerificationChallenge.workspace_id == project.workspace_id,
    ))
    if row is None:
        raise HTTPException(404, "Verification challenge not found")
    return row


def public_challenge(row):
    result = fields(row, omit={"token_hash"})
    if row.status == "pending" and row.expires_at <= service.now():
        result["status"] = "expired"
    return result


@router.get("/verification")
async def status(environment_id: UUID, request: Request, project: Read, db: Db, user: User):
    uid = UUID(user.id)
    workspace, role = await workspace_access(db, uid, project.workspace_id)
    env = await environment(db, project, environment_id)
    challenge = await service.active_challenge(db, env)
    if env.verification_status != "expired" and service.effective_status(env, challenge) == "expired":
        workspace, role = await workspace_access(db, uid, project.workspace_id, lock=True)
        await db.refresh(project, with_for_update=True)
        await db.refresh(env)
        challenge = await service.active_challenge(db, env)
        await service.expire(db, project, env, challenge, request, uid)
    return {
        "environment_id": env.id, "environment_name": env.name, "project_name": project.name,
        "base_url": env.base_url, "normalized_origin": env.normalized_origin,
        "status": service.effective_status(env, challenge), "authorized": service.authorized(env),
        "authorization_terms_version": env.authorization_terms_version,
        "authorized_at": env.authorization_confirmed_at, "verification_expires_at": env.verification_expires_at,
        "available_methods": [method for method in ("dns", "meta", "file") if service.method_available(method)],
        "active_challenge": public_challenge(challenge) if challenge else None,
        "eligibility": await service.eligible(db, workspace, project, env, role),
    }


@router.post("/authorization")
async def declare(data: DeclareAuthorization, environment_id: UUID, request: Request, project: Manage, db: Db, user: User):
    if not data.confirmed:
        raise HTTPException(422, "Confirm that you are authorized for this environment")
    env = await environment(db, project, environment_id, writable=True)
    if not service.authorized(env):
        env.authorized_by = UUID(user.id)
        env.authorized_origin = env.normalized_origin
        env.authorization_confirmed_at = service.now()
        env.authorization_revoked_at = None
        env.authorization_terms_version = service.AUTHORIZATION_TERMS
        await service.audit(db, project, env, UUID(user.id), request, "authorization.declared")
    return {"authorized": True}


@router.post("/verification/challenges", status_code=201)
async def create(data: CreateChallenge, environment_id: UUID, request: Request, response: Response, project: Manage, db: Db, user: User):
    uid = UUID(user.id)
    env = await environment(db, project, environment_id, writable=True)
    if not service.authorized(env):
        raise HTTPException(409, "Declare authorization before generating a challenge")
    service.validate_method(data.method, env)
    await service.limit_challenges(db, project)
    await service.expire(db, project, env, await service.active_challenge(db, env), request, uid)
    await service.invalidate(db, env)
    token = service.new_token()
    row = VerificationChallenge(workspace_id=project.workspace_id, project_id=project.id, environment_id=env.id,
        created_by=uid, verification_method=data.method, token_hash=service.token_hash(token.encode("ascii")),
        normalized_origin=env.normalized_origin, status="pending",
        expires_at=service.now() + timedelta(hours=get_settings().verification_challenge_hours))
    db.add(row)
    await db.flush()
    env.active_verification_id = row.id
    env.verification_status = "pending"
    env.verification_method = data.method
    await service.audit(db, project, env, uid, request, "verification.challenge_created")
    value = f"bugpilot-verification={token}"
    proof = {
        "dns": lambda: {"record_name": record_name(env.normalized_origin), "value": value},
        "meta": lambda: {"url": env.normalized_origin + "/", "value": f'<meta name="bugpilot-verification" content="{token}">'},
        "file": lambda: {"url": env.normalized_origin + "/.well-known/bugpilot-verification.txt",
                         "filename": "bugpilot-verification.txt", "value": value},
    }[data.method]()
    response.headers["Cache-Control"] = "no-store"
    return {**public_challenge(row), "proof": proof}


@router.get("/verification/challenges/{challenge_id}")
async def challenge(environment_id: UUID, challenge_id: UUID, project: Read, db: Db):
    env = await environment(db, project, environment_id)
    return public_challenge(await challenge_details(db, project, env, challenge_id))


@router.post("/verification/challenges/{challenge_id}/verify")
async def verify(project_id: UUID, environment_id: UUID, challenge_id: UUID, request: Request, project: Manage, db: Db, user: User):
    uid = UUID(user.id)
    env = await environment(db, project, environment_id, writable=True)
    challenge = await challenge_details(db, project, env, challenge_id)
    if (challenge.id != env.active_verification_id or challenge.status != "pending"
            or challenge.normalized_origin != env.normalized_origin or not service.authorized(env)):
        raise HTTPException(409, "This verification challenge is no longer active")
    if challenge.expires_at <= service.now():
        await service.expire(db, project, env, challenge, request, uid)
        await db.commit()
        raise HTTPException(409, "The verification challenge expired")
    service.validate_method(challenge.verification_method, env)
    await service.limit_attempts(db, project, challenge.verification_method)
    if env.last_verification_attempt_at and env.last_verification_attempt_at > service.now() - timedelta(seconds=10):
        raise HTTPException(429, "Wait before retrying verification", headers={"Retry-After": "10"})
    attempt_time = service.now()
    env.last_verification_attempt_at = attempt_time
    attempt = VerificationAttempt(challenge_id=challenge.id, environment_id=env.id, attempted_by=uid,
        verification_method=challenge.verification_method, status="running", request_id=request.state.request_id)
    db.add(attempt)
    await service.audit(db, project, env, uid, request, "verification.attempted")
    method, origin, expected = challenge.verification_method, challenge.normalized_origin, challenge.token_hash
    await db.commit()

    failure = None
    started = monotonic()
    try:
        await service.check_proof(method, origin, expected)
    except VerificationFailure as exc:
        failure = exc

    attempt.duration_ms = round((monotonic() - started) * 1000)
    try:
        project = await manage_project(project_id, db, user)
        env = await environment(db, project, environment_id, writable=True)
        await db.refresh(env)
        challenge = await challenge_details(db, project, env, challenge_id)
        await db.refresh(challenge)
    except HTTPException:
        attempt.status = "cancelled"
        attempt.error_code = "access_changed"
        await db.commit()
        raise
    if (env.active_verification_id != challenge_id or challenge.status != "pending" or
            env.normalized_origin != origin or not service.authorized(env) or
            challenge.expires_at <= service.now() or env.last_verification_attempt_at != attempt_time):
        await service.expire(db, project, env, challenge if env.active_verification_id == challenge_id else None, request, uid)
        attempt.status = "cancelled"
        attempt.error_code = "challenge_changed"
        await db.commit()
        raise HTTPException(409, "The environment or challenge changed during verification")
    if failure:
        attempt.status = "failed"
        attempt.error_code = failure.code
        attempt.safe_error_message = failure.message
        env.verification_status = "failed"
        await service.audit(db, project, env, uid, request, "verification.failed", send=True)
    else:
        timestamp = service.now()
        attempt.status = "verified"
        challenge.status = "verified"
        challenge.verified_at = timestamp
        env.verification_status = "verified"
        env.verified_at = timestamp
        env.verification_expires_at = timestamp + timedelta(days=get_settings().verification_validity_days)
        await service.audit(db, project, env, uid, request, "verification.succeeded", send=True)
    return {"status": env.verification_status, "error_code": attempt.error_code, "message": attempt.safe_error_message}


@router.post("/verification/revoke")
async def revoke(environment_id: UUID, request: Request, project: Manage, db: Db, user: User):
    env = await environment(db, project, environment_id, writable=True)
    if env.active_verification_id or env.verification_status not in ("unverified", "revoked"):
        await service.invalidate(db, env)
        await service.audit(db, project, env, UUID(user.id), request, "verification.revoked", send=True)
    return {"status": service.effective_status(env, await service.active_challenge(db, env))}


@router.post("/authorization/revoke")
async def revoke_authorization(environment_id: UUID, request: Request, project: Manage, db: Db, user: User):
    env = await environment(db, project, environment_id, writable=True)
    if service.authorized(env):
        await service.invalidate(db, env, revoke_authorization=True)
        await service.audit(db, project, env, UUID(user.id), request, "authorization.revoked", send=True)
    return {"authorized": False}


@router.get("/verification/history")
async def history(environment_id: UUID, project: Read, db: Db, page: Page = 1, limit: Limit = 20):
    env = await environment(db, project, environment_id)
    rows = (await db.scalars(select(VerificationAttempt).where(VerificationAttempt.environment_id == env.id)
        .order_by(VerificationAttempt.created_at.desc(), VerificationAttempt.id)
        .offset((page - 1) * limit).limit(limit + 1))).all()
    return {"items": [fields(row) for row in rows[:limit]], "page": page, "has_more": len(rows) > limit}
