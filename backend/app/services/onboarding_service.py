from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.profile import Profile
from app.models.onboarding import (
    Workspace,
    OnboardingProgress,
    UserTestingPreferences,
)
from app.schemas.onboarding import (
    WorkspaceCreate,
    OnboardingProgressUpdate,
    UserTestingPreferencesCreate,
    UserTestingPreferencesUpdate,
    ProfileOnboardingUpdate,
    Step1PersonalInformationRequest,
    Step2OrganizationRequest,
    Step3TestingPreferencesRequest,
    Step4WebsiteRequest,
)
from app.core.logging import get_logger


logger = get_logger(__name__)


class OnboardingService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # =========================================================================
    # Workspace Operations
    # =========================================================================

    async def create_workspace(
        self,
        owner_id: UUID,
        workspace_data: WorkspaceCreate,
        team_size: str | None = None,
    ) -> Workspace:
        from uuid import uuid5
        from app.schemas.workspace import WorkspaceCreate as WorkspaceInput
        from app.services.workspace_service import create_workspace

        return await create_workspace(self.db, owner_id, WorkspaceInput(
            name=workspace_data.name, description=workspace_data.description, team_size=team_size,
            creation_key=uuid5(owner_id, "onboarding-workspace"),
        ), getattr(self, "request_id", None))

    async def get_workspace(self, workspace_id: UUID) -> Optional[Workspace]:
        result = await self.db.execute(
            select(Workspace)
            .options(selectinload(Workspace.members))
            .where(Workspace.id == workspace_id)
        )
        return result.scalar_one_or_none()

    async def get_workspace_by_slug(self, slug: str) -> Optional[Workspace]:
        result = await self.db.execute(
            select(Workspace).where(Workspace.slug == slug)
        )
        return result.scalar_one_or_none()

    # =========================================================================
    # Onboarding Progress Operations
    # =========================================================================

    async def get_onboarding_progress(self, user_id: UUID) -> Optional[OnboardingProgress]:
        result = await self.db.execute(
            select(OnboardingProgress).where(OnboardingProgress.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def create_onboarding_progress(self, user_id: UUID) -> OnboardingProgress:
        progress = OnboardingProgress(
            user_id=user_id,
            current_step=1,
            completed_steps=[],
            personal_information={},
            organization={},
            testing_preferences={},
            website={},
        )
        self.db.add(progress)
        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_progress_created", user_id=str(user_id))
        return progress

    async def get_or_create_onboarding_progress(self, user_id: UUID) -> OnboardingProgress:
        from app.services.workspace_service import lock_onboarding

        await lock_onboarding(self.db, user_id)
        progress = await self.get_onboarding_progress(user_id)
        if not progress:
            progress = await self.create_onboarding_progress(user_id)
        return progress

    async def update_onboarding_progress(
        self,
        user_id: UUID,
        update_data: OnboardingProgressUpdate,
    ) -> Optional[OnboardingProgress]:
        progress = await self.get_or_create_onboarding_progress(user_id)

        data = update_data.model_dump(exclude_unset=True)
        for field, value in data.items():
            setattr(progress, field, value)

        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_progress_updated", user_id=str(user_id))
        return progress

    async def complete_onboarding(self, user_id: UUID) -> Optional[OnboardingProgress]:
        from app.services.workspace_service import lock_onboarding, active_workspace
        from app.services.activity_service import record_activity
        from app.services.notification_service import notify

        await lock_onboarding(self.db, user_id)
        progress = await self.get_onboarding_progress(user_id)
        if not progress or progress.completed_at:
            return progress
        from fastapi import HTTPException
        if not {1, 2, 3}.issubset(progress.completed_steps):
            raise HTTPException(409, "Complete the personal, workspace and preferences steps first")
        selected = await active_workspace(self.db, user_id)
        if selected is None:
            raise HTTPException(409, "Create a workspace before completing onboarding")
        record_activity(self.db, user_id, "onboarding.completed", "profile", user_id,
                        workspace_id=selected[0].id, request_id=getattr(self, "request_id", None))
        await notify(self.db, user_id, "onboarding.completed", "Onboarding complete",
                     "Your dashboard is ready.", action_url="/dashboard", preference="onboarding_updates")

        from datetime import datetime, timezone
        progress.current_step = 5
        progress.completed_steps = [1, 2, 3, 4, 5]
        progress.completed_at = datetime.now(timezone.utc)

        # Also update profile
        profile_result = await self.db.execute(select(Profile).where(Profile.id == user_id))
        profile = profile_result.scalar_one_or_none()
        if profile:
            profile.onboarding_completed = True

        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_completed", user_id=str(user_id))
        return progress

    # =========================================================================
    # Step-specific Operations
    # =========================================================================

    async def complete_step_1(
        self,
        user_id: UUID,
        data: Step1PersonalInformationRequest,
    ) -> OnboardingProgress:
        progress = await self.get_or_create_onboarding_progress(user_id)

        progress.current_step = max(progress.current_step, 2)
        if 1 not in progress.completed_steps:
            progress.completed_steps = sorted([*progress.completed_steps, 1])

        progress.personal_information = data.model_dump()

        # Also update profile with onboarding fields
        profile_result = await self.db.execute(select(Profile).where(Profile.id == user_id))
        profile = profile_result.scalar_one_or_none()
        if profile:
            profile.full_name = data.full_name
            profile.professional_role = data.professional_role
            profile.custom_role = data.custom_role
            profile.experience_level = data.experience_level

        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_step1_completed", user_id=str(user_id))
        return progress

    async def complete_step_2(
        self,
        user_id: UUID,
        data: Step2OrganizationRequest,
    ) -> OnboardingProgress:
        progress = await self.get_or_create_onboarding_progress(user_id)

        progress.current_step = max(progress.current_step, 3)
        if 2 not in progress.completed_steps:
            progress.completed_steps = sorted([*progress.completed_steps, 2])

        previous = progress.organization
        workspace_id = previous.get("workspace_id")
        workspace = await self.get_workspace(UUID(workspace_id)) if workspace_id else None
        if workspace and workspace.owner_id != user_id:
            workspace = None
        # Reuse an existing workspace from earlier onboarding revisions only for its owner.
        if workspace is None and previous.get("workspace_slug"):
            candidate = await self.get_workspace_by_slug(previous["workspace_slug"])
            if candidate and candidate.owner_id == user_id:
                workspace = candidate
        if workspace is None:
            workspace = await self.create_workspace(user_id, WorkspaceCreate(
                name=data.workspace_name, slug=data.workspace_slug,
                description=data.workspace_description,
            ), team_size=data.team_size)
        progress.organization = {**data.model_dump(), "workspace_id": str(workspace.id)}

        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_step2_completed", user_id=str(user_id), workspace_id=str(workspace.id))
        return progress

    async def complete_step_3(
        self,
        user_id: UUID,
        data: Step3TestingPreferencesRequest,
    ) -> OnboardingProgress:
        progress = await self.get_or_create_onboarding_progress(user_id)

        progress.current_step = max(progress.current_step, 4)
        if 3 not in progress.completed_steps:
            progress.completed_steps = sorted([*progress.completed_steps, 3])

        progress.testing_preferences = data.model_dump()

        # Create or update user testing preferences
        prefs_result = await self.db.execute(
            select(UserTestingPreferences).where(UserTestingPreferences.user_id == user_id)
        )
        prefs = prefs_result.scalar_one_or_none()

        if prefs:
            prefs.test_types = data.test_types
            prefs.browsers = data.browsers
            prefs.viewports = data.viewports
            prefs.test_frequency = data.test_frequency
            prefs.notifications_enabled = data.notifications_enabled
            prefs.ai_suggestions_enabled = data.ai_suggestions_enabled
            prefs.auto_retry_failed = data.auto_retry_failed
            prefs.max_concurrent_tests = data.max_concurrent_tests
        else:
            prefs = UserTestingPreferences(
                user_id=user_id,
                test_types=data.test_types,
                browsers=data.browsers,
                viewports=data.viewports,
                test_frequency=data.test_frequency,
                notifications_enabled=data.notifications_enabled,
                ai_suggestions_enabled=data.ai_suggestions_enabled,
                auto_retry_failed=data.auto_retry_failed,
                max_concurrent_tests=data.max_concurrent_tests,
            )
            self.db.add(prefs)

        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_step3_completed", user_id=str(user_id))
        return progress

    async def complete_step_4(
        self,
        user_id: UUID,
        data: Step4WebsiteRequest,
    ) -> OnboardingProgress:
        progress = await self.get_or_create_onboarding_progress(user_id)

        progress.current_step = max(progress.current_step, 5)
        if 4 not in progress.completed_steps:
            progress.completed_steps = sorted([*progress.completed_steps, 4])

        progress.website = data.model_dump()

        await self.db.flush()
        await self.db.refresh(progress)
        logger.info("onboarding_step4_completed", user_id=str(user_id))
        return progress

    # =========================================================================
    # User Testing Preferences Operations
    # =========================================================================

    async def get_testing_preferences(self, user_id: UUID) -> Optional[UserTestingPreferences]:
        result = await self.db.execute(
            select(UserTestingPreferences).where(UserTestingPreferences.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def create_testing_preferences(
        self,
        user_id: UUID,
        prefs_data: UserTestingPreferencesCreate,
    ) -> UserTestingPreferences:
        from sqlalchemy.dialects.postgresql import insert

        await self.db.execute(insert(UserTestingPreferences)
                              .values(user_id=user_id, **prefs_data.model_dump())
                              .on_conflict_do_nothing(index_elements=["user_id"]))
        prefs = await self.get_testing_preferences(user_id)
        logger.info("testing_preferences_created", user_id=str(user_id))
        return prefs

    async def update_testing_preferences(
        self,
        user_id: UUID,
        prefs_data: UserTestingPreferencesUpdate,
    ) -> Optional[UserTestingPreferences]:
        prefs = await self.get_or_create_testing_preferences(user_id)

        update_data = prefs_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(prefs, field, value)

        await self.db.flush()
        await self.db.refresh(prefs)
        logger.info("testing_preferences_updated", user_id=str(user_id))
        return prefs

    async def get_or_create_testing_preferences(
        self,
        user_id: UUID,
    ) -> UserTestingPreferences:
        prefs = await self.get_testing_preferences(user_id)
        if not prefs:
            prefs = await self.create_testing_preferences(user_id, UserTestingPreferencesCreate())
        return prefs

    # =========================================================================
    # Profile Onboarding Update
    # =========================================================================

    async def update_profile_onboarding(
        self,
        user_id: UUID,
        data: ProfileOnboardingUpdate,
    ) -> Optional[Profile]:
        profile_result = await self.db.execute(select(Profile).where(Profile.id == user_id))
        profile = profile_result.scalar_one_or_none()
        if not profile:
            return None

        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(profile, field, value)

        await self.db.flush()
        await self.db.refresh(profile)
        logger.info("profile_onboarding_updated", user_id=str(user_id))
        return profile