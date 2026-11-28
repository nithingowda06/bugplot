from datetime import date, datetime, time, timezone
from typing import Annotated, Literal
from uuid import UUID, uuid5

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import exists, func, or_, select

from app.api.v1.endpoints.workspaces import Limit, Membership, Page, Search
from app.dependencies.project import require_project_access, require_project_permission
from app.dependencies.workspace import Db, User, require_workspace_permission
from app.models.onboarding import OnboardingProgress
from app.models.project import (
    Project, ProjectEnvironment, ProjectNotificationPreferences, ProjectScope, ProjectTag, ProjectTestingPreferences,
)
from app.schemas.project import (
    ApplicationType, DraftConversion, EnvironmentType, ProjectCreate, ProjectNotifications, ProjectUpdate, Scope,
    Status, TagCreate, TestingPreferences, Verification,
)
from app.services.activity_service import list_activity
from app.services.verification_service import effective_status_expression, invalidate
from app.services.project_service import configuration, create_project, event, fields, project_rows, replace_tags, summary, verification_summary

router = APIRouter()
Read = Annotated[Project, Depends(require_project_access)]
Write = Annotated[Project, Depends(require_project_permission())]
Lifecycle = Annotated[Project, Depends(require_project_permission("project:archive", restore=True))]
Create = Annotated[tuple, Depends(require_workspace_permission("project:write"))]


async def project_response(db, identifier):
    return (await project_rows(db, select(Project).where(Project.id == identifier)))[0]


@router.get("/workspaces/{workspace_id}/projects")
async def list_projects(access: Membership, db: Db, q: Search = None, application_type: ApplicationType | None = None,
                        status: Status | None = None, verification: Verification | None = None,
                        environment_type: EnvironmentType | None = None, tag: Search = None,
                        start: date | None = None, end: date | None = None, page: Page = 1, limit: Limit = 12,
                        sort: Literal["updated", "created", "name_asc", "name_desc"] = "updated"):
    workspace = access[0]
    query = select(Project).where(Project.workspace_id == workspace.id)
    if q:
        query = query.where(or_(Project.name.icontains(q, autoescape=True), Project.normalized_url.icontains(q, autoescape=True)))
    if application_type:
        query = query.where(Project.application_type == application_type)
    if status:
        query = query.where(Project.status == status)
    if verification:
        query = query.where(verification_summary() == verification)
    if environment_type:
        query = query.where(exists().where(ProjectEnvironment.project_id == Project.id,
                                          ProjectEnvironment.status == "active",
                                          ProjectEnvironment.environment_type == environment_type))
    if tag:
        query = query.where(exists().where(ProjectTag.project_id == Project.id, ProjectTag.normalized_name == tag.strip().casefold()))
    if start and end and start > end:
        raise HTTPException(422, "Start date must precede the end date")
    if start:
        query = query.where(Project.created_at >= datetime.combine(start, time.min, timezone.utc))
    if end:
        query = query.where(Project.created_at <= datetime.combine(end, time.max, timezone.utc))
    order = {"updated": Project.updated_at.desc(), "created": Project.created_at.desc(),
             "name_asc": func.lower(Project.name).asc(), "name_desc": func.lower(Project.name).desc()}
    rows = await project_rows(db, query.order_by(order[sort], Project.id).offset((page-1)*limit).limit(limit+1))
    return {"items": rows[:limit], "page": page, "has_more": len(rows) > limit,
            "summary": await summary(db, workspace.id)}


@router.post("/workspaces/{workspace_id}/projects", status_code=201)
async def create(data: ProjectCreate, request: Request, access: Create, db: Db, user: User):
    project = await create_project(db, access[0].id, UUID(user.id), data, request)
    return await project_response(db, project.id)


@router.get("/projects/{project_id}")
async def detail(project: Read, db: Db):
    return await project_response(db, project.id)


@router.patch("/projects/{project_id}")
async def edit(data: ProjectUpdate, request: Request, project: Write, db: Db, user: User):
    changes = data.model_dump(exclude_unset=True, exclude={"tags"})
    for field, value in changes.items():
        setattr(project, field, value)
    if "tags" in data.model_fields_set:
        added, removed = await replace_tags(db, project.id, data.tags)
        if added:
            await event(db, project, UUID(user.id), request, "tag.added")
        if removed:
            await event(db, project, UUID(user.id), request, "tag.removed")
    if changes:
        await db.flush()
        await event(db, project, UUID(user.id), request, "project.updated", changed=changes)
    await db.flush()
    await db.refresh(project)
    return await project_response(db, project.id)


async def transition(project, status, request, db, user):
    if project.status != status:
        project.status = status
        project.archived_at = datetime.now(timezone.utc) if status == "archived" else None
        if status == "archived":
            for env in await db.scalars(select(ProjectEnvironment).where(ProjectEnvironment.project_id == project.id)):
                await invalidate(db, env)
        await db.flush()
        await event(db, project, UUID(user.id), request, "project.archived" if status == "archived" else "project.restored",
                    notification=True)
        await db.refresh(project)
    return await project_response(db, project.id)


@router.post("/projects/{project_id}/archive")
async def archive(request: Request, project: Lifecycle, db: Db, user: User):
    return await transition(project, "archived", request, db, user)


@router.post("/projects/{project_id}/restore")
async def restore(request: Request, project: Lifecycle, db: Db, user: User):
    return await transition(project, "active", request, db, user)


@router.get("/projects/{project_id}/overview")
async def overview(project: Read, db: Db):
    environments = (await db.execute(select(ProjectEnvironment, effective_status_expression(ProjectEnvironment)).where(ProjectEnvironment.project_id == project.id,
                                                                      ProjectEnvironment.status == "active")
                                    .order_by(ProjectEnvironment.is_default.desc(), ProjectEnvironment.name))).all()
    return {"project": await project_response(db, project.id), "environments": [{**fields(row), "verification_status": status} for row, status in environments],
            "testing_preferences": await configuration(db, ProjectTestingPreferences, project.id),
            "activity": (await list_activity(db, project.workspace_id, 1, 5, resource_id=project.id))["items"],
            "metrics": dict.fromkeys(("test_runs", "passed", "failed", "open_bugs", "critical_bugs",
                                      "quality", "average_duration", "last_tested"))}


@router.get("/projects/{project_id}/activity")
async def activity(project: Read, db: Db, page: Page = 1, limit: Limit = 20, q: Search = None):
    return await list_activity(db, project.workspace_id, page, limit, q=q, resource_id=project.id)


async def save_configuration(model, data, request, project, db, user, event_type):
    row = await db.scalar(select(model).where(model.project_id == project.id))
    changes = data.model_dump(exclude_unset=True)
    merged = {**row.configuration, **changes}
    if merged != row.configuration:
        row.configuration = merged
        await event(db, project, UUID(user.id), request, event_type, changed=changes)
    return merged


@router.get("/projects/{project_id}/testing-preferences")
async def preferences(project: Read, db: Db):
    return await configuration(db, ProjectTestingPreferences, project.id)


@router.patch("/projects/{project_id}/testing-preferences")
async def update_preferences(data: TestingPreferences, request: Request, project: Write, db: Db, user: User):
    return await save_configuration(ProjectTestingPreferences, data, request, project, db, user, "testing_preferences.updated")


@router.get("/projects/{project_id}/scope")
async def scope(project: Read, db: Db):
    return await configuration(db, ProjectScope, project.id)


@router.patch("/projects/{project_id}/scope")
async def update_scope(data: Scope, request: Request, project: Write, db: Db, user: User):
    return await save_configuration(ProjectScope, data, request, project, db, user, "testing_scope.updated")


@router.get("/projects/{project_id}/notification-preferences")
async def notifications(project: Read, db: Db):
    return await configuration(db, ProjectNotificationPreferences, project.id)


@router.patch("/projects/{project_id}/notification-preferences")
async def update_notifications(data: ProjectNotifications, request: Request, project: Write, db: Db, user: User):
    return await save_configuration(ProjectNotificationPreferences, data, request, project, db, user, "project_notifications.updated")


@router.get("/projects/{project_id}/tags")
async def tags(project: Read, db: Db):
    return [fields(row) for row in await db.scalars(select(ProjectTag).where(ProjectTag.project_id == project.id)
                                                    .order_by(ProjectTag.normalized_name))]


@router.post("/projects/{project_id}/tags", status_code=201)
async def add_tag(data: TagCreate, request: Request, project: Write, db: Db, user: User):
    rows = (await db.scalars(select(ProjectTag).where(ProjectTag.project_id == project.id))).all()
    if any(row.normalized_name == data.name.casefold() for row in rows):
        raise HTTPException(409, "That tag already exists")
    if len(rows) >= 20:
        raise HTTPException(422, "Use at most 20 tags")
    tag = ProjectTag(project_id=project.id, name=data.name, normalized_name=data.name.casefold())
    db.add(tag)
    await db.flush()
    await event(db, project, UUID(user.id), request, "tag.added")
    return fields(tag)


@router.delete("/projects/{project_id}/tags/{tag_id}", status_code=204)
async def remove_tag(tag_id: UUID, request: Request, project: Write, db: Db, user: User):
    tag = await db.scalar(select(ProjectTag).where(ProjectTag.project_id == project.id, ProjectTag.id == tag_id))
    if not tag:
        raise HTTPException(404, "Tag not found")
    await db.delete(tag)
    await event(db, project, UUID(user.id), request, "tag.removed")
    return Response(status_code=204)


async def draft_record(db, user, *, lock=False):
    query = select(OnboardingProgress).where(OnboardingProgress.user_id == UUID(user.id))
    return await db.scalar(query.with_for_update() if lock else query)


@router.get("/onboarding/website-draft")
async def draft(db: Db, user: User):
    row = await draft_record(db, user)
    return {"draft": row.website if row and not row.website_project_id and not row.website_discarded_at and row.website else None}


@router.delete("/onboarding/website-draft", status_code=204)
async def discard(db: Db, user: User):
    row = await draft_record(db, user, lock=True)
    if row and not row.website_project_id:
        row.website_discarded_at = datetime.now(timezone.utc)
    return Response(status_code=204)


@router.post("/onboarding/website-draft/convert", status_code=201)
async def convert(data: DraftConversion, request: Request, db: Db, user: User):
    authorize = require_workspace_permission("project:write")
    await authorize(data.workspace_id, db, user)
    row = await draft_record(db, user, lock=True)
    if not row or not row.website or row.website_discarded_at:
        raise HTTPException(404, "Website draft not found")
    if row.website_project_id:
        project = await require_project_access(row.website_project_id, db, user)
        if project.workspace_id != data.workspace_id:
            raise HTTPException(409, "This draft was converted in another workspace")
        return await project_response(db, project.id)
    data = data.model_copy(update={"creation_key": uuid5(UUID(user.id), "website-draft:" + str(row.id))})
    project = await create_project(db, data.workspace_id, UUID(user.id), data, request)
    row.website_project_id = project.id
    await event(db, project, UUID(user.id), request, "onboarding.draft_converted")
    return await project_response(db, project.id)
