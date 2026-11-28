from functools import lru_cache
from typing import List, Optional
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = "BugPilot AI"
    app_env: str = "development"
    app_debug: bool = False
    api_v1_prefix: str = "/api/v1"

    # Database
    database_url: str = Field(..., description="PostgreSQL connection URL")

    # Supabase
    supabase_url: str = Field(..., description="Supabase project URL")
    supabase_jwt_issuer: str = Field(..., description="Supabase JWT issuer")
    supabase_jwt_audience: str = "authenticated"
    supabase_jwks_url: str = Field(..., description="Supabase JWKS endpoint URL")

    # Frontend
    frontend_url: str = "http://localhost:3000"

    # CORS
    cors_allowed_origins: List[str] = Field(
        default_factory=lambda: ["http://localhost:3000"],
        description="Allowed CORS origins",
    )

    @field_validator("cors_allowed_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            import json
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return [origin.strip() for origin in v.split(",")]
        return v

    verification_challenge_hours: int = Field(48, ge=1, le=168)
    verification_validity_days: int = Field(90, ge=1, le=365)
    verification_challenges_per_hour: int = Field(10, ge=1, le=100)
    verification_attempts_per_hour: int = Field(12, ge=1, le=120)
    verification_dns_attempts_per_hour: int = Field(12, ge=1, le=120)
    verification_http_attempts_per_hour: int = Field(6, ge=1, le=120)
    verification_dns_resolver: str | None = None
    verification_http_enabled: bool = False

    # Logging
    log_level: str = "INFO"

    # Security
    jwt_algorithm: str = "RS256"
    jwt_access_token_expire_minutes: int = 30


@lru_cache
def get_settings() -> Settings:
    return Settings()