from fastapi import APIRouter, Depends, HTTPException, status, Header, Request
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


def get_onboarding_service(db: AsyncSession = Depends(get_db)) -> OnboardingService:
    return OnboardingService(db)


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
    progress = await onboarding_service.create_onboarding_progress(user_id)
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


# =============================================================================
# Workspace Endpoints
# =============================================================================

@router.post("/workspaces", response_model=WorkspaceResponse, status_code=status.HTTP_201_CREATED)
async def create_workspace(
    data: WorkspaceCreate,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Create a new workspace."""
    user_id = UUID(current_user.id)
    workspace = await onboarding_service.create_workspace(user_id, data)
    return WorkspaceResponse.model_validate(workspace)


@router.get("/workspaces", response_model=list[WorkspaceResponse])
async def list_user_workspaces(
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """List workspaces for the current user."""
    user_id = UUID(current_user.id)
    workspaces = await onboarding_service.get_user_workspaces(user_id)
    return [WorkspaceResponse.model_validate(w) for w in workspaces]


@router.get("/workspaces/{workspace_id}", response_model=WorkspaceResponse)
async def get_workspace(
    workspace_id: UUID,
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Get a specific workspace."""
    user_id = UUID(current_user.id)
    workspace = await onboarding_service.get_workspace(workspace_id)

    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found",
        )

    # Check if user is a member
    is_member = any(m.user_id == user_id for m in workspace.members)
    if not is_member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this workspace",
        )

    return WorkspaceResponse.model_validate(workspace)


@router.patch("/workspaces/{workspace_id}", response_model=WorkspaceResponse)
async def update_workspace(
    workspace_id: UUID,
    data: WorkspaceCreate,  # Reusing WorkspaceCreate for update (all fields optional in update)
    current_user: AuthenticatedUser = Depends(get_current_active_user),
    onboarding_service: OnboardingService = Depends(get_onboarding_service),
):
    """Update a workspace."""
    user_id = UUID(current_user.id)
    workspace = await onboarding_service.get_workspace(workspace_id)

    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found",
        )

    # Check if user is owner or admin
    member = next((m for m in workspace.members if m.user_id == user_id), None)
    if not member or member.role not in ["owner", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to update workspace",
        )

    # Convert to WorkspaceUpdate
    from app.schemas.onboarding import WorkspaceUpdate
    update_data = WorkspaceUpdate(
        name=data.name,
        description=data.description,
    )
    updated_workspace = await onboarding_service.update_workspace(workspace_id, update_data)
    return WorkspaceResponse.model_validate(updated_workspace)