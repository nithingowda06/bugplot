from datetime import datetime, timezone
import re
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy import delete, exists, func, or_, select, update
from sqlalchemy.dialects.postgresql import insert

from app.models.project import (
    Project, ProjectEnvironment as Environment, ProjectNotificationPreferences,
    ProjectScope, ProjectTag, ProjectTestingPreferences,
)
from app.schemas.project import ProjectNotifications, Scope, TERMS_VERSION
from app.services.activity_service import record_activity
from app.services.notification_service import notify
from app.services.url_validation_service import origin


def fields(row, *, omit=()):
    return {column.key: getattr(row, column.key) for column in row.__table__.columns if column.key not in omit}


def verification_summary():
    active = Environment.project_id == Project.id, Environment.status == "active"
    from app.services.verification_service import effective_status_expression
    effective = effective_status_expression(Environment)
    statuses = {status: exists().where(*active, effective == status)
                for status in ("pending", "failed", "expired", "verified", "revoked")}
    from sqlalchemy import case
    return case(
        (statuses["verified"] & ~exists().where(*active, effective != "verified"), "verified"),
        (statuses["pending"], "pending"), (statuses["failed"], "failed"), (statuses["expired"], "expired"),
        (statuses["revoked"], "revoked"), else_="unverified",
    )


async def project_rows(db, query):
    environment_count = select(func.count()).where(Environment.project_id == Project.id,
                                                   Environment.status == "active").scalar_subquery()
    tags = select(func.array_agg(ProjectTag.name)).where(ProjectTag.project_id == Project.id).scalar_subquery()
    rows = await db.execute(query.add_columns(verification_summary(), environment_count, tags).execution_options(populate_existing=True))
    return [{**fields(project, omit={"creation_key"}), "verification_status": status,
             "environment_count": count, "tags": sorted(names or [], key=str.casefold)}
            for project, status, count, names in rows]


async def summary(db, workspace_id):
    query = select(Project.status.label("status"), verification_summary().label("verification")).where(
        Project.workspace_id == workspace_id).subquery()
    active = query.c.status == "active"
    row = (await db.execute(select(
        func.count().label("total"), func.count().filter(active).label("active"),
        func.count().filter(~active).label("archived"),
        func.count().filter(active, query.c.verification == "verified").label("verified"),
        func.count().filter(active, query.c.verification != "verified").label("pending"),
    ).select_from(query))).mappings().one()
    return dict(row)


async def event(db, project, actor, request, name, *, changed=(), notification=False):
    record_activity(db, actor, name, "project", project.id, workspace_id=project.workspace_id,
                    request_id=request.state.request_id, changed_fields=changed)
    if name != "project.created":
        await db.execute(update(Project).where(Project.id == project.id).values(updated_at=func.now()).execution_options(synchronize_session=False))
    if notification:
        prefs = await configuration(db, ProjectNotificationPreferences, project.id)
        if prefs.get("activity", True):
            await notify(db, actor, name, name.replace(".", " ").capitalize(), project.name,
                         workspace_id=project.workspace_id, action_url=f"/dashboard/projects/{project.id}",
                         preference="workspace_updates")


async def configuration(db, model, project_id):
    return await db.scalar(select(model.configuration).where(model.project_id == project_id))


async def replace_tags(db, project_id, names):
    existing = await db.scalars(select(ProjectTag).where(ProjectTag.project_id == project_id))
    current = {tag.normalized_name: tag for tag in existing}
    targets = {name.casefold(): name for name in names}
    removed = current.keys() - targets.keys()
    added = targets.keys() - current.keys()
    if removed:
        await db.execute(delete(ProjectTag).where(ProjectTag.project_id == project_id,
                                                   ProjectTag.normalized_name.in_(removed)))
    db.add_all(ProjectTag(project_id=project_id, name=targets[key], normalized_name=key) for key in added)
    return added, removed


async def create_project(db, workspace_id, actor, data, request):
    identifier = uuid4()
    prefix = re.sub(r"[^a-z0-9]+", "-", data.name.lower()).strip("-")[:60] or "project"
    result = await db.execute(insert(Project).values(
        id=identifier, workspace_id=workspace_id, created_by=actor, creation_key=data.creation_key,
        name=data.name, slug=f"{prefix}-{identifier.hex}", description=data.description,
        website_url=data.website_url, normalized_url=data.website_url, application_type=data.application_type,
        avatar_url=data.avatar_url, authorization_terms_version=TERMS_VERSION,
    ).on_conflict_do_nothing(index_elements=["workspace_id", "created_by", "creation_key"]).returning(Project))
    project = result.scalar_one_or_none()
    if project is None:
        return await db.scalar(select(Project).where(Project.workspace_id == workspace_id, Project.created_by == actor,
                                                        Project.creation_key == data.creation_key))
    db.add_all([
        Environment(project_id=project.id, **environment_values(data.environment), is_default=True),
        ProjectTestingPreferences(project_id=project.id, configuration=data.testing_preferences.model_dump()),
        ProjectScope(project_id=project.id, configuration=Scope(
            allowed_origins=list(dict.fromkeys((origin(data.website_url), origin(data.environment.base_url)))),
            max_pages=data.testing_preferences.max_pages,
            max_duration_seconds=data.testing_preferences.max_duration_seconds,
            capture_screenshots=data.testing_preferences.capture_screenshots,
            capture_network_logs=data.testing_preferences.capture_network_logs,
        ).model_dump()),
        ProjectNotificationPreferences(project_id=project.id, configuration=ProjectNotifications().model_dump()),
    ])
    await replace_tags(db, project.id, data.tags)
    await db.flush()
    await event(db, project, actor, request, "project.created", notification=True)
    await event(db, project, actor, request, "environment.created")
    return project


def environment_values(data):
    from app.schemas.project import EnvironmentCreate

    values = data.model_dump(exclude_unset=not isinstance(data, EnvironmentCreate))
    if "base_url" in values:
        values.update(normalized_base_url=values["base_url"], normalized_origin=origin(values["base_url"]))
    return values


async def ensure_environment_name(db, project_id, name, except_id=None):
    duplicate = await db.scalar(select(Environment.id).where(
        Environment.project_id == project_id, func.lower(Environment.name) == func.lower(name),
        Environment.id != except_id if except_id else True,
    ))
    if duplicate:
        raise HTTPException(409, "An environment already uses this name")


async def archive_environment(db, environment):
    replacement = await db.scalar(select(Environment).where(
        Environment.project_id == environment.project_id, Environment.status == "active",
        Environment.id != environment.id,
    ).order_by(Environment.created_at, Environment.id).limit(1))
    if not replacement:
        raise HTTPException(409, "Keep at least one active environment")
    was_default = environment.is_default
    environment.status = "archived"
    environment.is_default = False
    environment.archived_at = datetime.now(timezone.utc)
    await db.flush()
    if was_default:
        replacement.is_default = True
    return was_default
