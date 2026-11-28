from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, HttpUrl, StringConstraints

ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


def timezone(value: str) -> str:
    try:
        ZoneInfo(value)
    except (ZoneInfoNotFoundError, ValueError) as exc:
        raise ValueError("Use an IANA timezone such as Asia/Kolkata") from exc
    return value


Timezone = Annotated[str, StringConstraints(max_length=64), AfterValidator(timezone)]


class Inputs(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class TestingDefaults(Inputs):
    test_types: list[ShortText] = Field(default_factory=list, max_length=20)
    browsers: list[ShortText] = Field(default_factory=list, max_length=20)
    viewports: list[ShortText] = Field(default_factory=list, max_length=20)


class WorkspaceUpdate(Inputs):
    name: Annotated[str, StringConstraints(min_length=2, max_length=120)] = "Workspace"
    description: str | None = Field(None, max_length=2000)
    avatar_url: HttpUrl | None = None
    timezone: Timezone = "UTC"
    workspace_type: Literal["personal", "company", "agency", "team"] = "personal"
    company_name: ShortText | None = None
    industry: ShortText | None = None
    team_size: ShortText | None = None
    default_testing_preferences: TestingDefaults = Field(default_factory=TestingDefaults)


class WorkspaceCreate(WorkspaceUpdate):
    name: Annotated[str, StringConstraints(min_length=2, max_length=120)]
    creation_key: UUID


class ArchiveInput(Inputs):
    replacement_workspace_id: UUID | None = None


class NotificationPreferences(Inputs):
    workspace_updates: bool = True
    onboarding_updates: bool = True


class PreferencesUpdate(Inputs):
    default_workspace_id: UUID | None = None
    theme: Literal["system", "light", "dark"] = "system"
    timezone: Timezone = "UTC"
    sidebar_collapsed: bool = False
    getting_started_dismissed: bool = False
    notification_preferences: NotificationPreferences = Field(default_factory=NotificationPreferences)


class WorkspaceResponse(BaseModel):
    id: UUID
    name: str
    slug: str
    description: str | None
    avatar_url: str | None
    timezone: str
    status: Literal["active", "archived"]
    archived_at: datetime | None
    created_at: datetime
    updated_at: datetime
    owner_id: UUID
    workspace_type: str | None
    company_name: str | None
    industry: str | None
    team_size: str | None
    default_testing_preferences: dict
    role: Literal["owner", "admin", "member", "viewer"]
    permissions: list[str]


class WorkspaceMemberResponse(BaseModel):
    id: UUID
    name: str | None
    email: str | None
    avatar_url: str | None
    role: Literal["owner", "admin", "member", "viewer"]
    status: Literal["active", "pending"]
    joined_at: datetime | None
