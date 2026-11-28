# BugPilot AI

BugPilot AI is a website QA workspace. The current implementation includes the Next.js marketing site and dashboard, Supabase authentication, onboarding, and workspace management backed by FastAPI and PostgreSQL.

Step 4 adds workspace creation and switching, four workspace roles, member directories, archive and restore, workspace activity, an in-app inbox, global search, and account settings. Step 5 adds PostgreSQL-backed website projects, environments, scope, testing defaults, onboarding draft conversion, and project activity. The dashboard reports real project counts and activity. Testing metrics remain unavailable until their underlying modules exist.

## Local setup

Use Python 3.12, Node.js 22 with pnpm, and a Supabase project. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`.

- Set `DATABASE_URL` to a server-side PostgreSQL connection string using `postgresql+asyncpg://`. Use a direct connection or session pooler for migrations. Keep credentials in the backend environment.
- Set the Supabase project URL, JWT issuer, JWKS endpoint, and asymmetric algorithm. The backend uses the issuer and audience to verify signed access tokens. Set `JWT_ALGORITHM` to the algorithm selected for the Supabase project, such as `RS256` or `ES256`.
- Set the frontend Supabase publishable key, `NEXT_PUBLIC_API_BASE_URL` including `/api/v1`, and the backend’s `CORS_ALLOWED_ORIGINS`.
- Configure allowed Supabase redirect URLs for your environment and enable the desired OAuth provider. Apply the existing templates in `supabase/email_templates` for OTP and account emails.

For a fresh Supabase database, run Alembic as the migration owner. Migration 0003 installs the profile signup trigger and profile read policy when the Supabase Auth schema exists. For an existing unversioned installation that applied only the legacy Supabase profile SQL, verify the profile schema and trigger, then stamp revision `0001` before upgrading. If the Step 3 tables already exist without an Alembic revision, compare them with revisions `0001` and `0002` before stamping. Databases already tracked by Alembic can upgrade directly.

```sh
cd backend
python3.12 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
./.venv/bin/python -m alembic upgrade head
./.venv/bin/python -m uvicorn app.main:app --reload --port 8000
```

```sh
cd frontend
pnpm install
pnpm dev
```

The dashboard runs at `http://localhost:3000/dashboard`. The API uses port 8000. Workspace routes authorize each request in FastAPI, and RLS blocks direct browser access to the workspace-domain tables. Use a dedicated server-side database role with workspace-table grants and RLS bypass, or use the managed database owner for local development. Grant the runtime role read and insert access to activity logs and read access to the required fields of `auth.users`. The in-process API rate limiter is per instance. Apply shared rate limits at ingress when deploying multiple instances.

Workspace and profile avatars accept HTTP(S) image URLs. Project settings store an optional avatar URL and use initials in the current UI. Project creation and configuration do not resolve DNS or fetch user-specified websites. Run `alembic upgrade head` to apply the Step 5 migration. If you use a dedicated API database role, extend its table grants to the new project and environment tables, tag records, and project configuration tables.

Use the explicit virtual environment interpreter for backend commands. On macOS, shell commands such as `alembic` and `uvicorn` can resolve to an older Python installation.

## Verification

Run the backend suite against a **disposable local PostgreSQL database** migrated through head. It uses a local test signing key and seeded account records. Set `APP_ENV=test` before running it.

```sh
cd backend
python -m pytest -q
```

The Chromium suite drives the built Next.js app with intercepted Supabase and API requests. Build with fixture configuration for this suite. Build with your own project settings for a deployed application.

```sh
cd frontend
pnpm lint
pnpm type-check
NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=local-build-placeholder pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

See [Step 4 API documentation](docs/step-4-api.md) and [backend setup](backend/README.md).

See [Step 5 project API](docs/step-5-api.md) and the [Step 5 file inventory](docs/step-5-files.md).

## Website authorization and verification

Step 6 adds per-environment authorization, DNS TXT challenges, optional bounded HTTP proof methods, verification history, revocation, expiration, and testing eligibility checks. Apply migration `0005` and follow the [verification setup, API, and egress documentation](docs/step-6-verification.md). The HTTP methods remain disabled until deployment network controls are configured and verified. The [Step 6 file inventory](docs/step-6-files.md) lists the changed files.
