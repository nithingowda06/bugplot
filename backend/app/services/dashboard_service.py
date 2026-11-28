from uuid import UUID

from sqlalchemy import select, text

from app.dependencies.workspace import accessible_workspaces
from app.models.onboarding import Workspace
from app.models.profile import Profile
from app.models.project import Project
from app.services.project_service import verification_summary

METRICS = (
    "total_websites", "active_websites", "total_test_runs", "passed_tests",
    "failed_tests", "open_bugs", "critical_bugs", "average_quality",
)


async def getting_started(db, user):
    user_id = UUID(user.id)
    profile = await db.get(Profile, user_id)
    workspace = (await db.execute(accessible_workspaces(user_id).where(Workspace.status == "active")
                                  .limit(1))).first()
    # Supabase owns the email verification record. JWT user metadata is editable by the user.
    email_verified = await db.scalar(text(
        "SELECT email_confirmed_at IS NOT NULL FROM auth.users WHERE id = :id"
    ), {"id": user_id})
    statuses = (await db.scalars(select(verification_summary()).select_from(Project).where(
        Project.workspace_id.in_(accessible_workspaces(user_id).with_only_columns(Workspace.id)
                                 .where(Workspace.status == "active")), Project.status == "active",
    ).distinct())).all()
    return {
        "account_created": profile is not None,
        "email_verified": bool(email_verified),
        "onboarding_completed": bool(profile and profile.onboarding_completed),
        "workspace_created": bool(workspace),
        "website_added": bool(statuses),
        "website_verified": "verified" in statuses,
        "suite_configured": False,
        "test_run": False,
        "report_reviewed": False,
    }
