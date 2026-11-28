from uuid import UUID

from fastapi import APIRouter, HTTPException, Request
from sqlalchemy import select, update

from app.api.v1.endpoints.projects import Read, Write
from app.api.v1.endpoints.workspaces import Limit, Page, Search
from app.dependencies.project import require_environment_access
from app.dependencies.workspace import Db, User
from app.models.project import ProjectEnvironment as Environment
from app.schemas.project import EnvironmentCreate, EnvironmentType, EnvironmentUpdate, Status
from app.services.verification_service import active_challenge, effective_status, effective_status_expression, invalidate
from app.services.project_service import archive_environment, ensure_environment_name, environment_values, event, fields

async def environment_fields(db, row):
    return {**fields(row), "verification_status": effective_status(row, await active_challenge(db, row))}


router = APIRouter(prefix="/projects/{project_id}/environments")


@router.get("")
async def environments(project: Read, db: Db, q: Search = None, environment_type: EnvironmentType | None = None,
                       status: Status | None = None, page: Page = 1, limit: Limit = 20):
    query = select(Environment).where(Environment.project_id == project.id)
    if q:
        query = query.where(Environment.name.icontains(q, autoescape=True))
    if environment_type:
        query = query.where(Environment.environment_type == environment_type)
    if status:
        query = query.where(Environment.status == status)
    rows = (await db.execute(query.add_columns(effective_status_expression(Environment)).order_by(Environment.is_default.desc(), Environment.name, Environment.id)
                            .offset((page-1)*limit).limit(limit+1))).all()
    return {"items": [{**fields(row), "verification_status": status} for row, status in rows[:limit]], "page": page, "has_more": len(rows)>limit}


@router.get("/{environment_id}")
async def detail(environment_id: UUID, project: Read, db: Db):
    return await environment_fields(db, await require_environment_access(db, project, environment_id))


@router.post("", status_code=201)
async def create(data: EnvironmentCreate, request: Request, project: Write, db: Db, user: User):
    await ensure_environment_name(db, project.id, data.name)
    row = Environment(project_id=project.id, **environment_values(data))
    db.add(row)
    await db.flush()
    await event(db, project, UUID(user.id), request, "environment.created")
    return fields(row)


@router.patch("/{environment_id}")
async def edit(environment_id: UUID, data: EnvironmentUpdate, request: Request, project: Write, db: Db, user: User):
    row = await require_environment_access(db, project, environment_id)
    if row.status != "active":
        raise HTTPException(409, "Restore this environment before editing")
    changes = environment_values(data)
    if "name" in changes:
        await ensure_environment_name(db, project.id, changes["name"], row.id)
    if "base_url" in changes and changes["base_url"] != row.normalized_base_url:
        await invalidate(db, row, status="unverified", revoke_authorization=changes["normalized_origin"] != row.normalized_origin)
        await event(db, project, UUID(user.id), request, "verification.invalidated")
    for field, value in changes.items():
        setattr(row, field, value)
    await db.flush()
    await db.refresh(row)
    await event(db, project, UUID(user.id), request, "environment.updated", changed=data.model_fields_set)
    return fields(row)


@router.post("/{environment_id}/set-default")
async def set_default(environment_id: UUID, request: Request, project: Write, db: Db, user: User):
    row = await require_environment_access(db, project, environment_id)
    if row.status != "active":
        raise HTTPException(409, "Only an active environment can be the default")
    if not row.is_default:
        await db.execute(update(Environment).where(Environment.project_id == project.id, Environment.is_default)
                         .values(is_default=False))
        row.is_default = True
        await db.flush()
        await event(db, project, UUID(user.id), request, "environment.default_changed")
    await db.refresh(row)
    return fields(row)


@router.post("/{environment_id}/archive")
async def archive(environment_id: UUID, request: Request, project: Write, db: Db, user: User):
    row = await require_environment_access(db, project, environment_id)
    if row.status == "active":
        changed = await archive_environment(db, row)
        await invalidate(db, row)
        await event(db, project, UUID(user.id), request, "environment.archived")
        if changed:
            await event(db, project, UUID(user.id), request, "environment.default_changed")
    await db.flush()
    await db.refresh(row)
    return fields(row)


@router.post("/{environment_id}/restore")
async def restore(environment_id: UUID, request: Request, project: Write, db: Db, user: User):
    row = await require_environment_access(db, project, environment_id)
    if row.status == "archived":
        row.status = "active"
        row.archived_at = None
        await db.flush()
        await event(db, project, UUID(user.id), request, "environment.restored")
    await db.refresh(row)
    return fields(row)
