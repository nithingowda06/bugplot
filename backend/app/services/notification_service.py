from sqlalchemy import exists, or_, select

from app.models.dashboard import Notification, UserPreferences
from app.models.onboarding import WorkspaceMember


def visible_notifications(user_id):
    return (
        Notification.user_id == user_id,
        or_(Notification.workspace_id.is_(None), exists().where(
            WorkspaceMember.workspace_id == Notification.workspace_id,
            WorkspaceMember.user_id == user_id,
            WorkspaceMember.joined_at.is_not(None),
        )),
    )


async def notify(db, user_id, kind, title, message, *, workspace_id=None, action_url=None,
                 preference=None):
    if preference:
        prefs = await db.scalar(select(UserPreferences).where(UserPreferences.user_id == user_id))
        if prefs and not prefs.notification_preferences.get(preference, True):
            return
    db.add(Notification(user_id=user_id, workspace_id=workspace_id, type=kind, title=title,
                        message=message, action_url=action_url))
