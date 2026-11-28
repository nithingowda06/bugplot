from typing import Annotated
from uuid import UUID

from fastapi import Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.permissions import ROLE_PERMISSIONS
from app.core.security import AuthenticatedUser
from app.db.session import get_db
from app.dependencies.auth import get_current_active_user
from app.models.onboarding import Workspace, WorkspaceMember

Db = Annotated[AsyncSession, Depends(get_db)]
User = Annotated[AuthenticatedUser, Depends(get_current_active_user)]


def accessible_workspaces(user_id: UUID):
    return (
        select(Workspace, WorkspaceMember.role)
        .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
        .where(WorkspaceMember.user_id == user_id, WorkspaceMember.joined_at.is_not(None))
    )


async def workspace_access(db: AsyncSession, user_id: UUID, workspace_id: UUID, *, lock=False):
    query = accessible_workspaces(user_id).where(Workspace.id == workspace_id)
    if lock:
        query = query.with_for_update(of=(Workspace, WorkspaceMember))
    result = (await db.execute(query)).one_or_none()
    if result is None:
        raise HTTPException(404, "Workspace not found")
    return result


async def require_workspace_membership(workspace_id: UUID, db: Db, user: User):
    return await workspace_access(db, UUID(user.id), workspace_id)


def require_workspace_permission(permission: str, *, allow_archived=False):
    async def authorize(workspace_id: UUID, db: Db, user: User):
        from app.services.workspace_service import lock_workspace_lifecycle

        if permission == "lifecycle:write":
            await lock_workspace_lifecycle(db)
        workspace, role = await workspace_access(db, UUID(user.id), workspace_id, lock=True)
        if permission not in ROLE_PERMISSIONS.get(role, ()):
            raise HTTPException(403, "Your workspace role does not permit this action")
        if workspace.status != "active" and not allow_archived:
            raise HTTPException(409, "Workspace is archived")
        return workspace, role

    return authorize


require_workspace_owner = require_workspace_permission("lifecycle:write", allow_archived=True)
