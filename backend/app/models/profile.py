import uuid
from datetime import datetime, timezone
from typing import Optional, List

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    Boolean,
    func,
    event,
    DDL,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

# Forward references for relationships
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.onboarding import Workspace, WorkspaceMember, OnboardingProgress, UserTestingPreferences


class Base(DeclarativeBase):
    pass


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        comment="References auth.users(id)",
    )
    full_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    avatar_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    role: Mapped[str] = mapped_column(
        String(50),
        default="user",
        nullable=False,
        comment="User role: user, admin, etc.",
    )
    onboarding_completed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    account_status: Mapped[str] = mapped_column(
        String(50),
        default="active",
        nullable=False,
        comment="Account status: active, suspended, banned",
    )
    # Onboarding fields
    professional_role: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    custom_role: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    experience_level: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
    last_login_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    owned_workspaces: Mapped[List["Workspace"]] = relationship(
        "Workspace",
        foreign_keys="Workspace.owner_id",
        back_populates="owner",
    )
    workspace_memberships: Mapped[List["WorkspaceMember"]] = relationship(
        "WorkspaceMember",
        foreign_keys="WorkspaceMember.user_id",
        back_populates="user",
    )
    onboarding_progress: Mapped[Optional["OnboardingProgress"]] = relationship(
        "OnboardingProgress",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    testing_preferences: Mapped[Optional["UserTestingPreferences"]] = relationship(
        "UserTestingPreferences",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        Index("ix_profiles_email", "email"),
        Index("ix_profiles_account_status", "account_status"),
        Index("ix_profiles_role", "role"),
    )

    def __repr__(self) -> str:
        return f"<Profile(id={self.id}, email={self.email}, role={self.role})>"


# Trigger function for updated_at
update_timestamp_trigger = DDL("""
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
""")

create_trigger = DDL("""
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
""")

event.listen(Profile.__table__, "after_create", update_timestamp_trigger.execute_if(dialect="postgresql"))
event.listen(Profile.__table__, "after_create", create_trigger.execute_if(dialect="postgresql"))