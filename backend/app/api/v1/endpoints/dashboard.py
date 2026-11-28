from datetime import date, datetime, time, timezone
from uuid import UUID

from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select
from app.models.project import Project
from app.models.dashboard import ActivityLog
from app.services.project_service import project_rows, summary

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
    metrics = {metric: {"value": None, "previous": None} for metric in METRICS}
    recent = []
    website_activity = []
    if selected:
        workspace_id = selected[0].id
        counts = await summary(db, workspace_id)
        for metric, key in (("total_websites", "total"), ("active_websites", "active"), ("archived_projects", "archived"), ("verified_projects", "verified"), ("pending_projects", "pending")):
            metrics[metric] = {"value": counts[key], "previous": None}
        projects = await project_rows(db, select(Project).where(Project.workspace_id == workspace_id)
                                      .order_by(Project.updated_at.desc(), Project.id).limit(5))
        recent = [{"id": row["id"], "name": row["name"], "url": row["website_url"],
                   "environment": f'{row["environment_count"]} active', "verification": row["verification_status"],
                   "latest_status": "Not tested yet", "last_activity": row["updated_at"],
                   "href": f'/dashboard/projects/{row["id"]}'} for row in projects]
        day = func.date_trunc("day", func.timezone("UTC", ActivityLog.created_at))
        activity = select(day, func.count()).where(ActivityLog.workspace_id == workspace_id,
                                                   ActivityLog.resource_type == "project")
        if start:
            activity = activity.where(ActivityLog.created_at >= datetime.combine(start, time.min, timezone.utc))
        if end:
            activity = activity.where(ActivityLog.created_at <= datetime.combine(end, time.max, timezone.utc))
        rows = await db.execute(activity.group_by(day).order_by(day.desc()).limit(90))
        website_activity = [{"label": date.strftime("%b %d"), "value": count}
                            for date, count in reversed(rows.all())]
    return {
        "workspace": workspace_response(*selected) if selected else None,
        "metrics": metrics,
        "projects": recent, "test_runs": [], "bugs": [],
        "series": {"test_executions": [], "bug_severity": [], "quality": [],
                   "success_rate": [], "website_activity": website_activity},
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
