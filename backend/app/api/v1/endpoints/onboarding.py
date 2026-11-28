from fastapi import APIRouter, Depends, HTTPException, Request, status
from uuid import UUID
from typing import Optional

from app.dependencies.auth import get_current_active_user, get_current_profile
from app.schemas.onboarding import (
    OnboardingStatusResponse,
    OnboardingProgressResponse,
    OnboardingProgressUpdate,
    UserTestingPreferencesResponse,
    UserTestingPreferencesUpdate,
    ProfileResponseExtended,
    ProfileOnboardingUpdate,
    Step1PersonalInformationRequest,
    Step2OrganizationRequest,
    Step3TestingPreferencesRequest,
    Step4WebsiteRequest,
    Step5CompleteRequest,
    StandardResponse,
    WorkspaceResponse,
    WorkspaceCreate,
)
from app.services.onboarding_service import OnboardingService
from app.services.user_service import UserService
from app.db.session import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import AuthenticatedUser
from app.core.logging import get_logger


router = APIRouter()
logger = get_logger(__name__)


def get_onboarding_service(request: Request, db: AsyncSession = Depends(get_db)) -> OnboardingService:
    service = OnboardingService(db)
    service.request_id = request.state.request_id
    return service


def get_user_service(db: AsyncSession = Depends(get_db)) -> UserService:
    return UserService(db)


@router.get("/onboarding/status", response_model=OnboardingStatusResponse)
async def get_onboarding_status(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
    user_service: UserService = Depends(get_user_service),
):
    """Get complete onboarding status for the current user."""
    user_id = UUID(current_user.id)

    # Get onboarding progress
    progress = await onboarding_service.get_or_create_onboarding_progress(user_id)

    # Get profile
    profile = await user_service.get_profile(user_id)
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    return OnboardingStatusResponse(
        onboarding_completed=profile.onboarding_completed,
        current_step=progress.current_step,
        completed_steps=progress.completed_steps,
        progress=OnboardingProgressResponse.model_validate(progress),
        profile=ProfileResponseExtended.model_validate(profile),
    )


@router.post("/onboarding/start", response_model=OnboardingProgressResponse)
async def start_onboarding(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Initialize onboarding progress for the current user."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.get_or_create_onboarding_progress(user_id)
    return OnboardingProgressResponse.model_validate(progress)


@router.patch("/onboarding/personal-information", response_model=OnboardingProgressResponse)
async def update_personal_information(
    data: Step1PersonalInformationRequest,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Step 1: Update personal information (name, role, experience)."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.complete_step_1(user_id, data)
    return OnboardingProgressResponse.model_validate(progress)


@router.patch("/onboarding/organization", response_model=OnboardingProgressResponse)
async def update_organization(
    data: Step2OrganizationRequest,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Step 2: Update organization/workspace information."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.complete_step_2(user_id, data)
    return OnboardingProgressResponse.model_validate(progress)


@router.patch("/onboarding/testing-preferences", response_model=OnboardingProgressResponse)
async def update_testing_preferences_onboarding(
    data: Step3TestingPreferencesRequest,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Step 3: Update testing preferences."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.complete_step_3(user_id, data)
    return OnboardingProgressResponse.model_validate(progress)


@router.patch("/onboarding/website", response_model=OnboardingProgressResponse)
async def update_website(
    data: Step4WebsiteRequest,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Step 4: Update website/project information."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.complete_step_4(user_id, data)
    return OnboardingProgressResponse.model_validate(progress)


@router.post("/onboarding/complete", response_model=StandardResponse)
async def complete_onboarding(
    data: Step5CompleteRequest,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Step 5: Complete onboarding."""
    if not data.confirm:
        raise HTTPException(status_code=422, detail="Confirm onboarding completion")
    user_id = UUID(current_user.id)
    progress = await onboarding_service.complete_onboarding(user_id)

    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Onboarding progress not found",
        )

    return StandardResponse(
        success=True,
        message="Onboarding completed successfully",
        data={"completed_at": progress.completed_at.isoformat() if progress.completed_at else None},
    )


@router.get("/onboarding/progress", response_model=OnboardingProgressResponse)
async def get_onboarding_progress(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Get current onboarding progress."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.get_or_create_onboarding_progress(user_id)
    return OnboardingProgressResponse.model_validate(progress)


@router.patch("/onboarding/progress", response_model=OnboardingProgressResponse)
async def update_onboarding_progress(
    data: OnboardingProgressUpdate,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Update onboarding progress (for manual step updates)."""
    user_id = UUID(current_user.id)
    progress = await onboarding_service.update_onboarding_progress(user_id, data)
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Onboarding progress not found",
        )
    return OnboardingProgressResponse.model_validate(progress)


# =============================================================================
# User Preferences Endpoints
# =============================================================================

@router.get("/users/me/preferences", response_model=UserTestingPreferencesResponse)
async def get_user_preferences(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Get user testing preferences."""
    user_id = UUID(current_user.id)
    prefs = await onboarding_service.get_or_create_testing_preferences(user_id)
    return UserTestingPreferencesResponse.model_validate(prefs)


@router.patch("/users/me/preferences", response_model=UserTestingPreferencesResponse)
async def update_user_preferences(
    data: UserTestingPreferencesUpdate,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Update user testing preferences."""
    user_id = UUID(current_user.id)
    prefs = await onboarding_service.update_testing_preferences(user_id, data)
    if not prefs:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Preferences not found",
        )
    return UserTestingPreferencesResponse.model_validate(prefs)
