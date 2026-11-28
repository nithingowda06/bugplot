from fastapi import APIRouter, Depends, Header, HTTPException, status
from typing import Optional

from app.core.security import (
    AuthenticatedUser,
    get_current_user_from_token,
    AuthenticationRequiredException,
)
from app.schemas.auth import SessionResponse
from app.services.user_service import UserService
from app.db.session import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.core.logging import get_logger


router = APIRouter()
logger = get_logger(__name__)


@router.get("/session", response_model=SessionResponse)
async def get_session(
    authorization: Optional[str] = Header(None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
):
    if not authorization:
        raise AuthenticationRequiredException()

    user = await get_current_user_from_token(authorization)

    user_service = UserService(db)
    profile = await user_service.get_profile(UUID(user.id))

    return SessionResponse(
        user_id=user.id,
        email=user.email,
        role=user.role,
        account_status=profile.account_status if profile else "unknown",
        onboarding_completed=profile.onboarding_completed if profile else False,
        profile_exists=profile is not None,
    )