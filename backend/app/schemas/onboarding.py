from datetime import datetime
from typing import Optional, List, Dict, Any
from uuid import UUID

from pydantic import BaseModel, Field, ConfigDict, EmailStr


# =============================================================================
# Profile Extended Schemas
# =============================================================================

class ProfileOnboardingUpdate(BaseModel):
    """Schema for updating profile during onboarding."""
    professional_role: Optional[str] = Field(None, max_length=100)
    custom_role: Optional[str] = Field(None, max_length=100)
    experience_level: Optional[str] = Field(None, max_length=50)


class ProfileResponseExtended(BaseModel):
    """Extended profile response with onboarding fields."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    role: str
    onboarding_completed: bool
    account_status: str
    professional_role: Optional[str] = None
    custom_role: Optional[str] = None
    experience_level: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    last_login_at: Optional[datetime] = None


# =============================================================================
# Workspace Schemas
# =============================================================================

class WorkspaceBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=100, pattern="^[a-z0-9-]+$")
    description: Optional[str] = None


class WorkspaceCreate(WorkspaceBase):
    pass


class WorkspaceUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    settings: Optional[Dict[str, Any]] = None


class WorkspaceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str
    description: Optional[str] = None
    owner_id: UUID
    settings: Dict[str, Any]
    created_at: datetime
    updated_at: datetime


class WorkspaceMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    workspace_id: UUID
    user_id: UUID
    role: str
    invited_by: Optional[UUID] = None
    invited_at: datetime
    joined_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class WorkspaceWithMembersResponse(WorkspaceResponse):
    members: List[WorkspaceMemberResponse] = []


# =============================================================================
# Onboarding Progress Schemas
# =============================================================================

class PersonalInformationData(BaseModel):
    full_name: Optional[str] = Field(None, max_length=255)
    professional_role: Optional[str] = Field(None, max_length=100)
    custom_role: Optional[str] = Field(None, max_length=100)
    experience_level: Optional[str] = Field(None, max_length=50)


class OrganizationData(BaseModel):
    workspace_name: Optional[str] = Field(None, max_length=255)
    workspace_slug: Optional[str] = Field(None, max_length=100, pattern="^[a-z0-9-]+$")
    workspace_description: Optional[str] = None
    role_in_organization: Optional[str] = Field(None, max_length=100)
    team_size: Optional[str] = Field(None, max_length=50)


class TestingPreferencesData(BaseModel):
    test_types: List[str] = Field(default_factory=list)
    browsers: List[str] = Field(default_factory=list)
    viewports: List[str] = Field(default_factory=list)
    test_frequency: Optional[str] = None
    notifications_enabled: bool = True
    ai_suggestions_enabled: bool = True
    auto_retry_failed: bool = False
    max_concurrent_tests: int = Field(default=3, ge=1, le=10)


class WebsiteData(BaseModel):
    url: Optional[str] = Field(None, max_length=500)
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None


class OnboardingProgressBase(BaseModel):
    current_step: int = Field(default=1, ge=1, le=5)
    completed_steps: List[int] = Field(default_factory=list)
    personal_information: Dict[str, Any] = Field(default_factory=dict)
    organization: Dict[str, Any] = Field(default_factory=dict)
    testing_preferences: Dict[str, Any] = Field(default_factory=dict)
    website: Dict[str, Any] = Field(default_factory=dict)


class OnboardingProgressCreate(OnboardingProgressBase):
    pass


class OnboardingProgressUpdate(BaseModel):
    current_step: Optional[int] = Field(None, ge=1, le=5)
    completed_steps: Optional[List[int]] = None
    personal_information: Optional[Dict[str, Any]] = None
    organization: Optional[Dict[str, Any]] = None
    testing_preferences: Optional[Dict[str, Any]] = None
    website: Optional[Dict[str, Any]] = None


class OnboardingProgressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    current_step: int
    completed_steps: List[int]
    personal_information: Dict[str, Any]
    organization: Dict[str, Any]
    testing_preferences: Dict[str, Any]
    website: Dict[str, Any]
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class OnboardingStatusResponse(BaseModel):
    """Complete onboarding status response for frontend."""
    onboarding_completed: bool
    current_step: int
    completed_steps: List[int]
    progress: OnboardingProgressResponse
    profile: ProfileResponseExtended


# =============================================================================
# User Testing Preferences Schemas
# =============================================================================

class UserTestingPreferencesBase(BaseModel):
    test_types: List[str] = Field(default_factory=list)
    browsers: List[str] = Field(default_factory=list)
    viewports: List[str] = Field(default_factory=list)
    test_frequency: Optional[str] = None
    notifications_enabled: bool = True
    ai_suggestions_enabled: bool = True
    auto_retry_failed: bool = False
    max_concurrent_tests: int = Field(default=3, ge=1, le=10)


class UserTestingPreferencesCreate(UserTestingPreferencesBase):
    pass


class UserTestingPreferencesUpdate(BaseModel):
    test_types: Optional[List[str]] = None
    browsers: Optional[List[str]] = None
    viewports: Optional[List[str]] = None
    test_frequency: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    ai_suggestions_enabled: Optional[bool] = None
    auto_retry_failed: Optional[bool] = None
    max_concurrent_tests: Optional[int] = Field(None, ge=1, le=10)


class UserTestingPreferencesResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    test_types: List[str]
    browsers: List[str]
    viewports: List[str]
    test_frequency: Optional[str] = None
    notifications_enabled: bool
    ai_suggestions_enabled: bool
    auto_retry_failed: bool
    max_concurrent_tests: int
    created_at: datetime
    updated_at: datetime


# =============================================================================
# Onboarding Step Schemas
# =============================================================================

class Step1PersonalInformationRequest(BaseModel):
    """Step 1: Personal Information"""
    full_name: str = Field(..., min_length=1, max_length=255)
    professional_role: str = Field(..., min_length=1, max_length=100)
    custom_role: Optional[str] = Field(None, max_length=100)
    experience_level: str = Field(..., min_length=1, max_length=50)


class Step2OrganizationRequest(BaseModel):
    """Step 2: Organization / Workspace"""
    workspace_name: str = Field(..., min_length=1, max_length=255)
    workspace_slug: str = Field(..., min_length=1, max_length=100, pattern="^[a-z0-9-]+$")
    workspace_description: Optional[str] = None
    role_in_organization: str = Field(..., min_length=1, max_length=100)
    team_size: str = Field(..., min_length=1, max_length=50)


class Step3TestingPreferencesRequest(BaseModel):
    """Step 3: Testing Preferences"""
    test_types: List[str] = Field(..., min_length=1)
    browsers: List[str] = Field(..., min_length=1)
    viewports: List[str] = Field(..., min_length=1)
    test_frequency: str = Field(..., min_length=1)
    notifications_enabled: bool = True
    ai_suggestions_enabled: bool = True
    auto_retry_failed: bool = False
    max_concurrent_tests: int = Field(default=3, ge=1, le=10)


class Step4WebsiteRequest(BaseModel):
    """Step 4: Website / Project"""
    url: str = Field(..., min_length=1, max_length=500)
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None


class Step5CompleteRequest(BaseModel):
    """Step 5: Complete Onboarding"""
    confirm: bool = True


# =============================================================================
# Standard Response Schemas
# =============================================================================

class StandardResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[Dict[str, Any]] = None
    request_id: Optional[str] = None


class ErrorResponse(BaseModel):
    success: bool = False
    error: Dict[str, Any]
    request_id: Optional[str] = None