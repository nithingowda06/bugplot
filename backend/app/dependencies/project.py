from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select

from app.core.permissions import ROLE_PERMISSIONS
from app.dependencies.workspace import Db, User, accessible_workspaces, workspace_access
from app.models.onboarding import Workspace
from app.models.project import Project, ProjectEnvironment


async def require_project_access(project_id: UUID, db: Db, user: User):
    project = await db.scalar(select(Project).where(
        Project.id == project_id,
        Project.workspace_id.in_(accessible_workspaces(UUID(user.id)).with_only_columns(Workspace.id)),
    ))
    if project is None:
        raise HTTPException(404, "Project not found")
    return project


def require_project_permission(permission="project:write", *, restore=False):
    async def authorize(project_id: UUID, db: Db, user: User):
        project = await require_project_access(project_id, db, user)
        workspace, role = await workspace_access(db, UUID(user.id), project.workspace_id, lock=True)
        if permission not in ROLE_PERMISSIONS.get(role, ()):
            raise HTTPException(403, "Your workspace role cannot make this change")
        await db.refresh(project, with_for_update=True)
        if workspace.status != "active" or (project.status != "active" and not restore):
            raise HTTPException(409, "The workspace or project is archived")
        return project
    return authorize


async def require_environment_access(db, project, environment_id):
    environment = await db.scalar(select(ProjectEnvironment).where(
        ProjectEnvironment.project_id == project.id, ProjectEnvironment.id == environment_id,
    ))
    if environment is None:
        raise HTTPException(404, "Environment not found")
    return environment
