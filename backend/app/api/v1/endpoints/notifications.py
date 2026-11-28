from uuid import UUID

from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select, update

from app.api.v1.endpoints.workspaces import Limit, Page
from app.dependencies.workspace import Db, User
from app.models.dashboard import Notification
from app.schemas.dashboard import NotificationResponse, PageResponse
from app.services.notification_service import visible_notifications

router = APIRouter(prefix="/notifications")


@router.get("", response_model=PageResponse[NotificationResponse])
async def list_notifications(db: Db, user: User, page: Page = 1, limit: Limit = 20):
    query = select(Notification).where(*visible_notifications(UUID(user.id))).order_by(
        Notification.created_at.desc(), Notification.id,
    )
    rows = (await db.scalars(query.offset((page - 1) * limit).limit(limit + 1))).all()
    return {"items": rows[:limit], "page": page, "has_more": len(rows) > limit}


@router.get("/unread-count")
async def unread_count(db: Db, user: User):
    return {"count": await db.scalar(select(func.count()).select_from(Notification).where(
        *visible_notifications(UUID(user.id)), Notification.read_at.is_(None),
    ))}


@router.patch("/{notification_id}/read")
async def mark_read(notification_id: UUID, db: Db, user: User):
    result = await db.execute(update(Notification).where(
        Notification.id == notification_id, *visible_notifications(UUID(user.id)),
    ).values(read_at=func.coalesce(Notification.read_at, func.now())).returning(Notification.id))
    if result.scalar_one_or_none() is None:
        raise HTTPException(404, "Notification not found")
    return {"success": True}


@router.post("/read-all")
async def mark_all_read(db: Db, user: User):
    await db.execute(update(Notification).where(
        *visible_notifications(UUID(user.id)), Notification.read_at.is_(None),
    ).values(read_at=func.now()))
    return {"success": True}
