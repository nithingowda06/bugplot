from fastapi import APIRouter, Depends, HTTPException, status
from uuid import UUID

from app.dependencies.auth import get_current_active_user, get_current_profile
from app.schemas.user import ProfileResponse, ProfileUpdate, UserProfileResponse, StandardResponse
from app.services.user_service import UserService
from app.db.session import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import AuthenticatedUser
from app.core.logging import get_logger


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

    logger.info("profile_updated_via_api", user_id=current_user.id)
    return UserProfileResponse.model_validate(updated_profile)


@router.get("/me/preferences", response_model=UserProfileResponse)
async def get_current_user_preferences(
    profile: ProfileResponse = Depends(get_current_profile),
):
    """Get current user profile with onboarding fields (alias for /me)."""
    return UserProfileResponse.model_validate(profile)