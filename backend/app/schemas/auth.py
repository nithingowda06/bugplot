from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class SessionResponse(BaseModel):
    user_id: str
    email: str
    role: str
    account_status: str
    onboarding_completed: bool
    profile_exists: bool


class HealthResponse(BaseModel):
    status: str
    version: str
    environment: str


class ReadyResponse(BaseModel):
    status: str
    database: str
    supabase: str