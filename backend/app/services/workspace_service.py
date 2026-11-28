import re
from datetime import datetime, timezone
from uuid import UUID, uuid4

from fastapi import HTTPException
from sqlalchemy import select, text, update
from sqlalchemy.dialects.postgresql import insert

from app.core.permissions import ROLE_PERMISSIONS
from app.dependencies.workspace import accessible_workspaces
from app.models.dashboard import UserPreferences
from app.models.onboarding import Workspace, WorkspaceMember
from app.services.activity_service import record_activity
from app.services.notification_service import notify

COMPANY_FIELDS = {"workspace_type", "company_name", "industry", "team_size"}


def workspace_response(workspace, role):
    return {
        **{key: getattr(workspace, key) for key in (
            "id", "name", "slug", "description", "avatar_url", "timezone", "status",
            "archived_at", "created_at", "updated_at", "owner_id", "default_testing_preferences",
        )},
        **{key: workspace.settings.get(key) for key in COMPANY_FIELDS},
        "role": role,
        "permissions": sorted(ROLE_PERMISSIONS.get(role, ())),
    }


async def lock_workspace_lifecycle(db):
    # Serialize the short workspace lifecycle and preference-reference mutations.
    await db.execute(text("SELECT pg_advisory_xact_lock(1942627041)"))


async def lock_onboarding(db, user_id):
    await db.execute(text("SELECT pg_advisory_xact_lock(1942627042, hashtext(:user_id))"),
                     {"user_id": str(user_id)})


async def preferences(db, user_id, *, create=False):
    if create:
        await db.execute(insert(UserPreferences).values(id=uuid4(), user_id=user_id)
                         .on_conflict_do_nothing(index_elements=["user_id"]))
    return await db.scalar(select(UserPreferences).where(UserPreferences.user_id == user_id))


async def active_workspace(db, user_id, requested=None):
    query = accessible_workspaces(user_id).where(Workspace.status == "active")
    if requested is not None:
        selected = (await db.execute(query.where(Workspace.id == requested))).one_or_none()
        if selected is None:
            raise HTTPException(404, "Active workspace not found")
        return selected
    prefs = await preferences(db, user_id)
    if prefs:
        for workspace_id in (prefs.active_workspace_id, prefs.default_workspace_id):
            if workspace_id:
                selected = (await db.execute(query.where(Workspace.id == workspace_id))).one_or_none()
                if selected:
                    return selected
    return (await db.execute(query.order_by(Workspace.created_at, Workspace.id).limit(1))).first()


async def create_workspace(db, owner_id: UUID, data, request_id=None):
    identifier = uuid4()
    prefix = re.sub(r"[^a-z0-9]+", "-", data.name.lower()).strip("-")[:62] or "workspace"
    values = data.model_dump(mode="json", exclude_unset=True, exclude={"name", "creation_key"})
    settings = {key: values.pop(key) for key in COMPANY_FIELDS if key in values}
    result = await db.execute(
        insert(Workspace).values(id=identifier, owner_id=owner_id, name=data.name,
                                 slug=f"{prefix}-{identifier.hex}", creation_key=data.creation_key,
                                 settings=settings, **values)
        .on_conflict_do_nothing(index_elements=["owner_id", "creation_key"])
        .returning(Workspace)
    )
    workspace = result.scalar_one_or_none()
    if workspace is None:
        return await db.scalar(select(Workspace).where(
            Workspace.owner_id == owner_id, Workspace.creation_key == data.creation_key,
        ))
    db.add(WorkspaceMember(workspace_id=workspace.id, user_id=owner_id, role="owner",
                           joined_at=datetime.now(timezone.utc)))
    record_activity(db, owner_id, "workspace.created", "workspace", workspace.id,
                    workspace_id=workspace.id, request_id=request_id)
    await notify(db, owner_id, "workspace.created", "Workspace created",
                 f"{workspace.name} is ready.", workspace_id=workspace.id,
                 action_url=f"/dashboard/workspaces/{workspace.id}", preference="workspace_updates")
    return workspace


async def archive_workspace(db, workspace, user_id, replacement_id, request_id):
    if workspace.status == "archived":
        return
    alternatives = accessible_workspaces(user_id).where(
        Workspace.status == "active", Workspace.id != workspace.id,
    )
    if replacement_id:
        alternatives = alternatives.where(Workspace.id == replacement_id)
    replacement = (await db.execute(alternatives.order_by(Workspace.created_at, Workspace.id).limit(1))).first()
    if not replacement:
        raise HTTPException(409, "Select another accessible active workspace before archiving")
    workspace.status = "archived"
    workspace.archived_at = datetime.now(timezone.utc)
    from app.models.project import Project, ProjectEnvironment
    from app.models.verification import VerificationChallenge

    await db.execute(update(VerificationChallenge).where(
        VerificationChallenge.workspace_id == workspace.id,
        VerificationChallenge.status.in_(("pending", "verified")),
    ).values(status="revoked", revoked_at=workspace.archived_at))
    await db.execute(update(ProjectEnvironment).where(
        ProjectEnvironment.project_id.in_(select(Project.id).where(Project.workspace_id == workspace.id)),
        ProjectEnvironment.active_verification_id.is_not(None),
    ).values(active_verification_id=None, verification_status="revoked",
             verification_method=None, verified_at=None, verification_expires_at=None))

    await db.execute(update(UserPreferences).where(UserPreferences.active_workspace_id == workspace.id)
                     .values(active_workspace_id=None))
    await db.execute(update(UserPreferences).where(UserPreferences.default_workspace_id == workspace.id)
                     .values(default_workspace_id=None))
    prefs = await preferences(db, user_id, create=True)
    if prefs.active_workspace_id is None or replacement_id:
        prefs.active_workspace_id = replacement[0].id
    record_activity(db, user_id, "workspace.archived", "workspace", workspace.id,
                    workspace_id=workspace.id, request_id=request_id)
