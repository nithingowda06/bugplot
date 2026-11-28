from fastapi import APIRouter, Depends, HTTPException, Request, status
from uuid import UUID

from app.dependencies.auth import get_current_active_user, get_current_profile
from app.schemas.user import ProfileResponse, ProfileUpdate, UserProfileResponse, StandardResponse
from app.services.user_service import UserService
from app.db.session import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import AuthenticatedUser
from app.core.logging import get_logger
from app.services.activity_service import record_activity
from app.dependencies.workspace import Db, User, workspace_access
from app.schemas.workspace import PreferencesUpdate
from app.services.workspace_service import active_workspace, lock_workspace_lifecycle, preferences


router = APIRouter()
logger = get_logger(__name__)


@router.get("/me", response_model=UserProfileResponse)
async def get_current_user_profile(
    profile: ProfileResponse = Depends(get_current_profile),
):
    return UserProfileResponse.model_validate(profile)


@router.patch("/me", response_model=UserProfileResponse)
async def update_current_user_profile(
    profile_update: ProfileUpdate,
    request: Request,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    user_service = UserService(db)
    updated_profile = await user_service.update_profile(UUID(current_user.id), profile_update)

    if not updated_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    user_id = UUID(current_user.id)
    selected = await active_workspace(db, user_id)
    record_activity(db, user_id, "profile.updated", "profile", user_id,
                    workspace_id=selected[0].id if selected else None,
                    request_id=request.state.request_id,
                    changed_fields=profile_update.model_fields_set)
    logger.info("profile_updated_via_api", user_id=current_user.id)
    return UserProfileResponse.model_validate(updated_profile)





async def preference_response(db, user_id, prefs):
    active = await active_workspace(db, user_id)
    default_id = prefs.default_workspace_id if prefs else None
    if default_id:
        try:
            workspace, _ = await workspace_access(db, user_id, default_id)
            if workspace.status != "active":
                default_id = None
        except HTTPException as exc:
            if exc.status_code != 404:
                raise
            default_id = None
    return {
        **(PreferencesUpdate.model_validate({
            name: getattr(prefs, name) for name in PreferencesUpdate.model_fields
        }).model_dump() if prefs else PreferencesUpdate().model_dump()),
        "default_workspace_id": default_id,
        "active_workspace_id": active[0].id if active else None,
    }


@router.get("/me/ui-preferences")
async def get_ui_preferences(db: Db, user: User):
    user_id = UUID(user.id)
    return await preference_response(db, user_id, await preferences(db, user_id))


@router.patch("/me/ui-preferences")
async def update_ui_preferences(data: PreferencesUpdate, db: Db, user: User):
    user_id = UUID(user.id)
    await lock_workspace_lifecycle(db)
    if data.default_workspace_id:
        workspace, _ = await workspace_access(db, user_id, data.default_workspace_id)
        if workspace.status != "active":
            raise HTTPException(409, "Workspace is archived")
    prefs = await preferences(db, user_id, create=True)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(prefs, key, value)
    await db.flush()
    return await preference_response(db, user_id, prefs)
