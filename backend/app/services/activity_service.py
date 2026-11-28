from datetime import date, datetime, time, timezone
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import or_, select

from app.models.dashboard import ActivityLog
from app.models.profile import Profile


def record_activity(db, actor_id: UUID, event: str, resource_type: str, resource_id: UUID,
                    *, workspace_id=None, request_id=None, changed_fields=(), environment_id: UUID | None = None):
    details = {"changed_fields": sorted(changed_fields)} if changed_fields else {}
    if environment_id:
        details["environment_id"] = str(environment_id)
    db.add(ActivityLog(
        actor_user_id=actor_id, workspace_id=workspace_id, event_type=event,
        resource_type=resource_type, resource_id=resource_id,
        request_id=request_id, details=details,
    ))


async def list_activity(db, workspace_id, page, limit, q=None, event=None, start: date | None = None,
                        end: date | None = None, *, resource_id=None):
    if start and end and start > end:
        raise HTTPException(422, "Start date must precede the end date")
    query = select(ActivityLog, Profile.full_name).outerjoin(
        Profile, Profile.id == ActivityLog.actor_user_id
    ).where(ActivityLog.workspace_id == workspace_id)
    if resource_id is not None:
        query = query.where(ActivityLog.resource_type == "project", ActivityLog.resource_id == resource_id)
    if q:
        query = query.where(or_(ActivityLog.event_type.icontains(q, autoescape=True),
                                Profile.full_name.icontains(q, autoescape=True)))
    if event:
        query = query.where(ActivityLog.event_type == event)
    if start:
        query = query.where(ActivityLog.created_at >= datetime.combine(start, time.min, timezone.utc))
    if end:
        query = query.where(ActivityLog.created_at <= datetime.combine(end, time.max, timezone.utc))
    rows = (await db.execute(query.order_by(ActivityLog.created_at.desc(), ActivityLog.id)
                             .offset((page - 1) * limit).limit(limit + 1))).all()
    return {"items": [
        {"id": log.id, "event_type": log.event_type, "resource_type": log.resource_type,
         "resource_id": log.resource_id, "actor": name, "actor_user_id": log.actor_user_id,
         "created_at": log.created_at, "metadata": log.details}
        for log, name in rows[:limit]
    ], "page": page, "has_more": len(rows) > limit}
