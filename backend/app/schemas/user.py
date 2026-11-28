from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class ProfileBase(BaseModel):
    full_name: Optional[str] = Field(None, max_length=255)
    avatar_url: Optional[str] = None


class ProfileCreate(ProfileBase):
    email: EmailStr


class ProfileUpdate(ProfileBase):
    pass


class ProfileResponse(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    role: str
    onboarding_completed: bool
    account_status: str
    created_at: datetime
    updated_at: datetime
    last_login_at: Optional[datetime] = None


class UserProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    role: str
    onboarding_completed: bool
    account_status: str
    created_at: datetime
    updated_at: datetime
    last_login_at: Optional[datetime] = None


class StandardResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[dict] = None
    request_id: Optional[str] = None


class ErrorResponse(BaseModel):
    success: bool = False
    error: dict
    request_id: Optional[str] = None