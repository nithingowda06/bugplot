from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query
from sqlalchemy import or_, select
from app.models.project import Project

from app.dependencies.workspace import Db, User, accessible_workspaces
from app.models.onboarding import Workspace

router = APIRouter()
NAVIGATION = {
    "Dashboard": "/dashboard", "Projects": "/dashboard/projects", "Workspaces": "/dashboard/workspaces",
    "Create workspace": "/dashboard/workspaces/new", "Notifications": "/dashboard/notifications",
    "Profile": "/dashboard/settings/profile", "Preferences": "/dashboard/settings/preferences",
    "Security": "/dashboard/settings/security", "Notification preferences": "/dashboard/settings/notifications",
    "Help and documentation": "/docs",
}


@router.get("/search")
async def search(db: Db, user: User, q: Annotated[str, Query(max_length=100)] = "",
                 limit: Annotated[int, Query(ge=1, le=20)] = 12):
    term = q.strip()
    navigation = [{"label": label, "href": href, "type": "navigation"}
                  for label, href in NAVIGATION.items() if term.casefold() in label.casefold()]
    query = accessible_workspaces(UUID(user.id)).where(Workspace.status == "active")
    if term:
        query = query.where(Workspace.name.icontains(term, autoescape=True))
    rows = (await db.execute(query.order_by(Workspace.name, Workspace.id).limit(limit))).all()
    workspaces = [{"label": workspace.name, "href": f"/dashboard/workspaces/{workspace.id}",
                   "type": "workspace"} for workspace, _ in rows]
    projects = select(Project.id, Project.name).where(Project.status == "active", Project.workspace_id.in_(
        accessible_workspaces(UUID(user.id)).with_only_columns(Workspace.id).where(Workspace.status == "active"),
    ))
    if term:
        projects = projects.where(or_(Project.name.icontains(term, autoescape=True),
                                      Project.normalized_url.icontains(term, autoescape=True)))
    matches = [{"label": name, "href": f"/dashboard/projects/{identifier}", "type": "project"}
               for identifier, name in await db.execute(projects.order_by(Project.name, Project.id).limit(limit))]
    return {"items": (navigation + matches + workspaces)[:limit]}
