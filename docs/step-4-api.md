# Step 4 API

The base path is `/api/v1`. Send the authenticated Supabase access token as `Authorization: Bearer <token>`. FastAPI serves interactive documentation at `/docs` and the OpenAPI document at `/openapi.json` in development.

The API returns JSON. Errors contain `success: false`, an `error` object with `code` and `message`, and a request ID. Workspace paths return 404 for inaccessible workspace IDs. Writes return 403 if a member lacks the required permission and 409 if the workspace is archived or the lifecycle change cannot be made. Clients may retry a 429 after the `Retry-After` interval.

| Method and path | Behavior |
|---|---|
| `GET /dashboard/overview` | Returns the explicit active `workspace_id`, or resolves the account’s active workspace. Accepts inclusive ISO `start` and `end` dates. Metrics return `{value, previous}`. Unavailable metrics return null. Series and recent resource collections are empty until their modules supply data. |
| `GET /dashboard/activity` | Returns activity for an authorized active workspace. Accepts `workspace_id` and the activity filters below. |
| `GET /dashboard/getting-started` | Returns completion booleans derived from the account, Supabase’s verified-email record, onboarding, and active workspace membership. Website collection during onboarding is a draft. |
| `GET /workspaces` | Returns joined workspaces and each membership’s role and permissions. `include_archived=true` includes archived workspaces. Accepts `page` and `limit`. |
| `POST /workspaces` | Requires `name` and a client-generated UUID `creation_key`. Reuse the key for retries of the same submission. The server creates the slug and inserts the workspace and owner membership in one transaction. Optional fields include `description`, `avatar_url`, `workspace_type`, `company_name`, `industry`, `team_size`, `timezone`, and `default_testing_preferences`. |
| `GET /workspaces/{id}` | Returns the workspace, membership role, and permissions. Joined members can read archived workspaces. |
| `PATCH /workspaces/{id}` | Updates supplied settings fields for an active workspace. Requires owner or admin. Workspace testing defaults accept `test_types`, `browsers`, and `viewports` arrays. |
| `POST /workspaces/{id}/switch` | Validates active membership and persists the selected workspace. |
| `POST /workspaces/{id}/archive` | Owner only. Pass an optional `replacement_workspace_id` or send `{}` to select another accessible active workspace automatically. At least one alternative must exist. |
| `POST /workspaces/{id}/restore` | Owner only. Makes an archived workspace active and preserves its history. |
| `GET /workspaces/{id}/members` | Accepts `q`, `sort=name\|role\|joined`, `page`, and `limit`. Owners and admins can see member email addresses. Each user can see their own email. |
| `GET /workspaces/{id}/activity` | Accepts `q`, `event`, `start`, `end`, `page`, and `limit`. Date boundaries are UTC. User-facing records expose actor, event time, resource, and approved detail fields. |
| `GET /notifications` | Returns the authenticated user’s inbox. Workspace notifications require current membership. |
| `GET /notifications/unread-count` | Returns `{count}` for the user. |
| `PATCH /notifications/{id}/read` | Marks one owned, visible notification read. |
| `POST /notifications/read-all` | Marks all visible notifications read for the authenticated user. |
| `GET /users/me/ui-preferences` | Returns dashboard, theme, notification, timezone, and workspace preferences. |
| `PATCH /users/me/ui-preferences` | Updates supplied UI preferences. Default workspace references require active membership. Use the switch route for the active workspace. |
| `GET /search` | Returns bounded navigation and authorized active workspace matches. Accepts `q` of up to 100 characters and `limit` of up to 20. |

Activity, members, and notifications return `{items, page, has_more}`. Page numbers start at one. Page size is capped at 50. Existing personal testing defaults are available separately at `/users/me/preferences`.
