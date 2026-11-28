from typing import Annotated, Literal
from urllib.parse import urlsplit
from uuid import UUID

from pydantic import AfterValidator, Field, StringConstraints

from app.schemas.workspace import Inputs
from app.services.url_validation_service import normalize_url, origin

Name = Annotated[str, StringConstraints(min_length=2, max_length=120)]
Tag = Annotated[str, StringConstraints(min_length=1, max_length=40, pattern=r"^[\p{L}\p{N}][\p{L}\p{N} _-]*$")]
PublicUrl = Annotated[str, AfterValidator(normalize_url)]
ApplicationType = Literal["saas", "ecommerce", "business", "portfolio", "web", "admin", "api", "education", "other"]
EnvironmentType = Literal["development", "staging", "production", "preview", "qa", "other"]
Status = Literal["active", "archived"]
Verification = Literal["unverified", "pending", "verified", "failed", "expired", "revoked"]
TERMS_VERSION = "2026-11-step-5"


class EnvironmentUpdate(Inputs):
    name: Name = "Environment"
    environment_type: EnvironmentType = "other"
    base_url: PublicUrl = "https://example.com/"
    description: str | None = Field(None, max_length=2000)


class EnvironmentCreate(EnvironmentUpdate):
    name: Name
    base_url: PublicUrl


class TestingPreferences(Inputs):
    test_types: list[Literal["functional", "authentication", "ui", "responsive", "accessibility",
                            "performance", "api", "security_configuration", "regression"]] = Field(
                                default_factory=lambda: ["functional"], max_length=9)
    browsers: list[Literal["chromium", "firefox", "webkit"]] = Field(default_factory=lambda: ["chromium"], max_length=3)
    devices: list[Literal["desktop", "tablet", "mobile"]] = Field(default_factory=lambda: ["desktop"], max_length=3)
    max_pages: int = Field(25, ge=1, le=100)
    max_duration_seconds: int = Field(300, ge=30, le=1800)
    navigation_timeout_seconds: int = Field(30, ge=1, le=90)
    max_concurrency: int = Field(1, ge=1, le=4)
    capture_screenshots: bool = True
    capture_console_logs: bool = False
    capture_network_logs: bool = False
    record_video: bool = False


def proposed_origin(value: str) -> str:
    normalized = normalize_url(value)
    parts = urlsplit(normalized)
    if parts.path != "/" or parts.query or "#" in value:
        raise ValueError("Enter an origin without a path, query, or fragment")
    return origin(normalized)


PathPrefix = Annotated[str, StringConstraints(max_length=500, pattern=r"^/[^?#\\\s]*$"),
                       AfterValidator(lambda value: validate_prefix(value))]


def validate_prefix(value):
    if value.startswith("//") or "%" in value or any(part in (".", "..") for part in value.split("/")):
        raise ValueError("Use an unambiguous path prefix")
    return value


class Scope(Inputs):
    allowed_origins: list[Annotated[str, AfterValidator(proposed_origin)]] = Field(default_factory=list, max_length=20)
    included_paths: list[PathPrefix] = Field(default_factory=lambda: ["/"], max_length=50)
    excluded_paths: list[PathPrefix] = Field(default_factory=lambda: [
        "/logout", "/signout", "/account/delete", "/payments/submit", "/checkout/complete", "/admin/delete",
    ], max_length=50)
    allowed_http_methods: list[Literal["GET", "HEAD", "OPTIONS"]] = Field(default_factory=lambda: ["GET", "HEAD"], max_length=3)
    max_navigation_depth: int = Field(3, ge=0, le=8)
    requests_per_minute: int = Field(20, ge=1, le=120)
    max_pages: int = Field(25, ge=1, le=100)
    max_duration_seconds: int = Field(300, ge=30, le=1800)
    capture_screenshots: bool = True
    capture_network_logs: bool = False


class ProjectNotifications(Inputs):
    activity: bool = True
    test_completion: bool = False
    critical_bug: bool = False
    regression: bool = False


class ProjectUpdate(Inputs):
    name: Name = "Project"
    description: str | None = Field(None, max_length=2000)
    application_type: ApplicationType = "other"
    avatar_url: PublicUrl | None = None
    tags: list[Tag] = Field(default_factory=list, max_length=20)


class ProjectCreate(ProjectUpdate):
    name: Name
    website_url: PublicUrl
    environment: EnvironmentCreate
    testing_preferences: TestingPreferences = Field(default_factory=TestingPreferences)
    authorization_confirmed: Literal[True]
    creation_key: UUID


class DraftConversion(ProjectCreate):
    workspace_id: UUID


class TagCreate(Inputs):
    name: Tag
