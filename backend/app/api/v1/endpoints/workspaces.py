from datetime import date
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import or_, select

from app.dependencies.workspace import (
    Db, User, accessible_workspaces, require_workspace_membership,
    require_workspace_owner, require_workspace_permission, workspace_access,
)
from app.models.onboarding import Workspace, WorkspaceMember
from app.models.profile import Profile
from app.schemas.dashboard import ActivityRecord, PageResponse
from app.schemas.workspace import ArchiveInput, WorkspaceCreate, WorkspaceMemberResponse, WorkspaceResponse, WorkspaceUpdate
from app.services.activity_service import list_activity, record_activity
from app.services.notification_service import notify
from app.services.workspace_service import (
    COMPANY_FIELDS, archive_workspace, create_workspace, lock_workspace_lifecycle,
    preferences, workspace_response,
)

router = APIRouter(prefix="/workspaces")
Membership = Annotated[tuple, Depends(require_workspace_membership)]
Owner = Annotated[tuple, Depends(require_workspace_owner)]
Editor = Annotated[tuple, Depends(require_workspace_permission("settings:write"))]
Page = Annotated[int, Query(ge=1, le=1000)]
Limit = Annotated[int, Query(ge=1, le=50)]
Search = Annotated[str | None, Query(max_length=100)]


@router.get("", response_model=list[WorkspaceResponse])
async def list_workspaces(db: Db, user: User, include_archived: bool = False,
                          page: Page = 1, limit: Limit = 50):
    query = accessible_workspaces(UUID(user.id))
    if not include_archived:
        query = query.where(Workspace.status == "active")
    rows = (await db.execute(query.order_by(Workspace.name, Workspace.id)
                             .offset((page - 1) * limit).limit(limit))).all()
    return [workspace_response(*row) for row in rows]


@router.post("", status_code=201, response_model=WorkspaceResponse)
async def create(data: WorkspaceCreate, request: Request, db: Db, user: User):
    workspace = await create_workspace(db, UUID(user.id), data, request.state.request_id)
    return workspace_response(workspace, "owner")


@router.get("/{workspace_id}", response_model=WorkspaceResponse)
async def get_workspace(access: Membership):
    return workspace_response(*access)


@router.patch("/{workspace_id}", response_model=WorkspaceResponse)
async def update_workspace(data: WorkspaceUpdate, request: Request, access: Editor, db: Db, user: User):
    workspace, role = access
    changes = data.model_dump(mode="json", exclude_unset=True)
    updated = []
    company = dict(workspace.settings)
    for key, value in changes.items():
        if key in COMPANY_FIELDS:
            if company.get(key) != value:
                company[key] = value
                updated.append(key)
        elif getattr(workspace, key) != value:
            setattr(workspace, key, value)
            updated.append(key)
    if updated:
        workspace.settings = company
        record_activity(db, UUID(user.id), "workspace.updated", "workspace", workspace.id,
                        workspace_id=workspace.id, request_id=request.state.request_id,
                        changed_fields=updated)
        await notify(db, UUID(user.id), "workspace.updated", "Workspace settings updated",
                     f"Settings were updated for {workspace.name}.", workspace_id=workspace.id,
                     action_url=f"/dashboard/workspaces/{workspace.id}/settings",
                     preference="workspace_updates")
        await db.flush()
        await db.refresh(workspace)
    return workspace_response(workspace, role)


@router.post("/{workspace_id}/switch", response_model=WorkspaceResponse)
async def switch_workspace(workspace_id: UUID, db: Db, user: User):
    await lock_workspace_lifecycle(db)
    user_id = UUID(user.id)
    workspace, role = await workspace_access(db, user_id, workspace_id)
    if workspace.status != "active":
        raise HTTPException(409, "Workspace is archived")
    prefs = await preferences(db, user_id, create=True)
    prefs.active_workspace_id = workspace.id
    return workspace_response(workspace, role)


@router.post("/{workspace_id}/archive", response_model=WorkspaceResponse)
async def archive(data: ArchiveInput, request: Request, access: Owner, db: Db, user: User):
    workspace, role = access
    await archive_workspace(db, workspace, UUID(user.id), data.replacement_workspace_id,
                            request.state.request_id)
    await db.flush()
    await db.refresh(workspace)
    return workspace_response(workspace, role)


@router.post("/{workspace_id}/restore", response_model=WorkspaceResponse)
async def restore(request: Request, access: Owner, db: Db, user: User):
    workspace, role = access
    if workspace.status == "archived":
        workspace.status = "active"
        workspace.archived_at = None
        record_activity(db, UUID(user.id), "workspace.restored", "workspace", workspace.id,
                        workspace_id=workspace.id, request_id=request.state.request_id)
        await db.flush()
        await db.refresh(workspace)
    return workspace_response(workspace, role)


@router.get("/{workspace_id}/members", response_model=PageResponse[WorkspaceMemberResponse])
async def members(access: Membership, db: Db, user: User, q: Search = None,
                  sort: Literal["name", "role", "joined"] = "name", page: Page = 1, limit: Limit = 20):
    workspace, role = access
    can_view_email = role in ("owner", "admin")
    query = (select(WorkspaceMember, Profile).join(Profile, Profile.id == WorkspaceMember.user_id)
             .where(WorkspaceMember.workspace_id == workspace.id))
    if q:
        match = Profile.full_name.icontains(q, autoescape=True)
        if can_view_email:
            match = or_(match, Profile.email.icontains(q, autoescape=True))
        query = query.where(match)
    order = {"name": Profile.full_name, "role": WorkspaceMember.role, "joined": WorkspaceMember.joined_at}
    rows = (await db.execute(query.order_by(order[sort].asc().nulls_last(), WorkspaceMember.id)
                             .offset((page - 1) * limit).limit(limit + 1))).all()
    return {"items": [
        {"id": member.id, "name": profile.full_name, "avatar_url": profile.avatar_url,
         "email": profile.email if can_view_email or str(profile.id) == user.id else None,
         "role": member.role, "status": "active" if member.joined_at else "pending",
         "joined_at": member.joined_at}
        for member, profile in rows[:limit]
    ], "page": page, "has_more": len(rows) > limit}


@router.get("/{workspace_id}/activity", response_model=PageResponse[ActivityRecord])
async def activity(access: Membership, db: Db, q: Search = None, event: Search = None,
                   start: date | None = None, end: date | None = None, page: Page = 1, limit: Limit = 20):
    return await list_activity(db, access[0].id, page, limit, q, event, start, end)
