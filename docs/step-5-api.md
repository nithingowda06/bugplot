# Step 5 project API

All routes use the `/api/v1` prefix and require a Supabase bearer token. Workspace owners, admins, and members can create and edit projects in active workspaces. Owners and admins can archive and restore projects. Viewers have read access. Archived projects retain their data and accept only the lifecycle restore operation. An archived workspace blocks project writes.

| Method and path | Purpose |
|---|---|
| `GET /workspaces/{workspace_id}/projects` | List projects and workspace totals. Supports `q`, `status`, `verification`, `application_type`, `environment_type`, `tag`, inclusive UTC `start` and `end`, `sort`, `page`, and `limit`. |
| `POST /workspaces/{workspace_id}/projects` | Create the project, its initial default environment, testing and scope settings, tags, and audit records in one transaction. |
| `GET /projects/{project_id}` | Read project metadata and derived verification status. |
| `PATCH /projects/{project_id}` | Update name, description, application type, avatar URL, or replace tags. |
| `POST /projects/{project_id}/archive`, `/restore` | Archive or restore the project. |
| `GET /projects/{project_id}/overview` | Read active environments, configuration, activity, and nullable test metrics. |
| `GET /projects/{project_id}/activity` | Read paginated project activity. Accepts `q`, `page`, and `limit`. |
| `GET /projects/{project_id}/environments` | List environments. Accepts `q`, `environment_type`, `status`, `page`, and `limit`. |
| `POST /projects/{project_id}/environments` | Add an unverified environment. |
| `GET/PATCH /projects/{project_id}/environments/{environment_id}` | Read or edit an environment. Changing the normalized base URL clears verification. |
| `POST /projects/{project_id}/environments/{environment_id}/set-default`, `/archive`, `/restore` | Manage environment lifecycle and the active default. Archiving the default promotes the oldest remaining active environment. |
| `GET/PATCH /projects/{project_id}/testing-preferences`, `/scope`, `/notification-preferences` | Read or partially update validated configuration. |
| `GET/POST /projects/{project_id}/tags` | List tags or add one. |
| `DELETE /projects/{project_id}/tags/{tag_id}` | Remove a project tag. |
| `GET/DELETE /onboarding/website-draft` | Read or discard the authenticated user’s pending draft. |
| `POST /onboarding/website-draft/convert` | Create a project from the onboarding flow and consume the draft. Takes the same body as create plus `workspace_id`. |
| `GET /dashboard/overview`, `/dashboard/getting-started`, `/search` | Include projects scoped to authorized workspaces. |

Project creation requires `name`, `website_url`, an `environment` object containing `name` and `base_url`, `authorization_confirmed: true`, and a UUID `creation_key`. Reuse the key when retrying the same submission. Draft conversion also serializes access to the onboarding row and returns the same authorized project on retry.

Lists use one-based pagination with at most 50 items per page. Project sorts are `updated`, `created`, `name_asc`, and `name_desc`. API errors use the existing response envelope. Inaccessible project or environment identifiers return 404, insufficient role returns 403, and conflicts such as attempting to archive the last environment return 409.

## Verification boundary

URL validation runs offline. It checks URL syntax, HTTP(S) scheme, credential and authority syntax, and obvious private or reserved IP literals. It does not resolve DNS. This validation alone cannot prevent SSRF in a future network client. Step 6 should update each environment’s existing `verification_status` and `verified_at` from trusted server-side verification. Future network operations must independently enforce DNS and redirect checks, rebinding protection, and egress restrictions. Proposed scope origins are configuration only. Project verification requires every active environment to be verified, and authorizations do not carry across origins.

Configuration is stored as validated JSONB in one-to-one rows for testing preferences, testing scope, and notifications. Each environment has its own verification state. Migration `0004` enables RLS and indexes the workspace directory and project activity. The authenticated API enforces tenant isolation even for database connections with RLS bypass.
