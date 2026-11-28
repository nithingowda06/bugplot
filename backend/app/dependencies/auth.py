from typing import Optional
from uuid import UUID

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    AuthenticatedUser,
    get_current_user_from_token,
    InvalidTokenException,
    ExpiredTokenException,
    AuthenticationRequiredException,
)
from app.db.session import get_db
from app.models.profile import Profile
from app.schemas.user import ProfileResponse
from app.services.user_service import UserService
from app.core.logging import get_logger


logger = get_logger(__name__)


async def get_current_user(
    authorization: Optional[str] = Header(None, alias="Authorization"),
) -> AuthenticatedUser:
    return await get_current_user_from_token(authorization)


async def get_current_active_user(
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    user_service = UserService(db)
    profile = await user_service.get_profile(UUID(current_user.id))

    if not profile:
        logger.warning("user_profile_not_found", user_id=current_user.id)
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found",
        )

    if profile.account_status != "active":
        logger.warning("account_not_active", user_id=current_user.id, status=profile.account_status)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Account is {profile.account_status}",
        )

    return current_user


async def require_admin(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    user_service = UserService(db)
    profile = await user_service.get_profile(UUID(current_user.id))

    if not profile or profile.role != "admin":
        logger.warning("admin_access_denied", user_id=current_user.id, role=profile.role if profile else None)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    return current_user


async def get_current_profile(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> ProfileResponse:
    user_service = UserService(db)
    profile = await user_service.get_profile(UUID(current_user.id))

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    return ProfileResponse.model_validate(profile)