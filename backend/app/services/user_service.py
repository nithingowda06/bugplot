from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.profile import Profile
from app.schemas.user import ProfileCreate, ProfileUpdate, ProfileResponse
from app.core.logging import get_logger


logger = get_logger(__name__)


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_profile(self, user_id: UUID) -> Optional[Profile]:
        result = await self.db.execute(select(Profile).where(Profile.id == user_id))
        return result.scalar_one_or_none()

    async def get_profile_by_email(self, email: str) -> Optional[Profile]:
        result = await self.db.execute(select(Profile).where(Profile.email == email))
        return result.scalar_one_or_none()

    async def create_profile(self, profile_data: ProfileCreate) -> Profile:
        profile = Profile(
            id=profile_data.id if hasattr(profile_data, 'id') else None,
            email=profile_data.email,
            full_name=profile_data.full_name,
            avatar_url=profile_data.avatar_url,
        )
        self.db.add(profile)
        await self.db.flush()
        await self.db.refresh(profile)
        logger.info("profile_created", user_id=str(profile.id), email=profile.email)
        return profile

    async def update_profile(self, user_id: UUID, profile_data: ProfileUpdate) -> Optional[Profile]:
        profile = await self.get_profile(user_id)
        if not profile:
            return None

        update_data = profile_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(profile, field, value)

        await self.db.flush()
        await self.db.refresh(profile)
        logger.info("profile_updated", user_id=str(user_id))
        return profile

    async def update_last_login(self, user_id: UUID) -> None:
        from datetime import datetime, timezone
        profile = await self.get_profile(user_id)
        if profile:
            profile.last_login_at = datetime.now(timezone.utc)
            await self.db.flush()

    async def ensure_profile_exists(
        self,
        user_id: UUID,
        email: str,
        full_name: Optional[str] = None,
        avatar_url: Optional[str] = None,
    ) -> Profile:
        profile = await self.get_profile(user_id)
        if profile:
            return profile

        profile = Profile(
            id=user_id,
            email=email,
            full_name=full_name,
            avatar_url=avatar_url,
        )
        self.db.add(profile)
        await self.db.flush()
        await self.db.refresh(profile)
        logger.info("profile_auto_created", user_id=str(user_id), email=email)
        return profile