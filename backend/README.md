# BugPilot AI API

The FastAPI backend verifies Supabase JWTs and manages account onboarding, workspaces, activity, notifications, dashboard data, and user preferences.

See the [root README](../README.md) for connection settings, migration setup, and verification commands. Run Alembic before starting the API. The server does not create application tables at startup.

Development serves Swagger at `/docs` and ReDoc at `/redoc`. See the [Step 4 API reference](../docs/step-4-api.md) for routes and request contracts. `/api/v1/health` provides a liveness check, and `/api/v1/ready` reports dependency status.

Use the direct database connection or session pooler when applying migrations. Keep PostgreSQL credentials and the runtime database role server-side. The workspace permission checks live in `app/dependencies/workspace.py` and `app/core/permissions.py`. New workspace-scoped routes should use those checks, including an active status requirement for writes.

Run `APP_ENV=test ./.venv/bin/python -m pytest -q` against a disposable migrated PostgreSQL database. The API tests generate signed access tokens locally and replace the remote JWKS fetch.
