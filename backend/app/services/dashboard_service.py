from uuid import UUID

from sqlalchemy import select, text

from app.dependencies.workspace import accessible_workspaces
from app.models.onboarding import Workspace
from app.models.profile import Profile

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
    return {
        "account_created": profile is not None,
        "email_verified": bool(email_verified),
        "onboarding_completed": bool(profile and profile.onboarding_completed),
        "workspace_created": bool(workspace),
        "website_added": False,
        "website_verified": False,
        "suite_configured": False,
        "test_run": False,
        "report_reviewed": False,
    }
