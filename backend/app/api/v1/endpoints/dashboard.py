from datetime import date
from uuid import UUID

from fastapi import APIRouter, HTTPException

from app.api.v1.endpoints.workspaces import Limit, Page, Search
from app.dependencies.workspace import Db, User
from app.schemas.dashboard import ActivityRecord, OverviewResponse, PageResponse
from app.services.activity_service import list_activity
from app.services.dashboard_service import METRICS, getting_started
from app.services.workspace_service import active_workspace, workspace_response

router = APIRouter(prefix="/dashboard")


@router.get("/overview", response_model=OverviewResponse)
async def overview(db: Db, user: User, workspace_id: UUID | None = None,
                   start: date | None = None, end: date | None = None):
    if start and end and start > end:
        raise HTTPException(422, "Start date must precede the end date")
    selected = await active_workspace(db, UUID(user.id), workspace_id)
    return {
        "workspace": workspace_response(*selected) if selected else None,
        "metrics": {metric: {"value": None, "previous": None} for metric in METRICS},
        "projects": [], "test_runs": [], "bugs": [],
        "series": {"test_executions": [], "bug_severity": [], "quality": [],
                   "success_rate": [], "website_activity": []},
    }


@router.get("/getting-started")
async def checklist(db: Db, user: User):
    return await getting_started(db, user)


@router.get("/activity", response_model=PageResponse[ActivityRecord])
async def activity(db: Db, user: User, workspace_id: UUID | None = None, q: Search = None,
                   event: Search = None, start: date | None = None, end: date | None = None,
                   page: Page = 1, limit: Limit = 20):
    selected = await active_workspace(db, UUID(user.id), workspace_id)
    if not selected:
        return {"items": [], "page": page, "has_more": False}
    return await list_activity(db, selected[0].id, page, limit, q, event, start, end)
