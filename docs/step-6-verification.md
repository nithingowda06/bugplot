# Step 6 website verification

## Setup

Run `alembic upgrade head` to install revision `0005`. A dedicated API database role needs access to the new challenge and attempt tables. They use Row Level Security with application-side membership and role enforcement for privileged database connections.

Select a project and environment, then declare authorization for the exact displayed origin. A Step 5 project declaration is retained for history. Step 6 requires a separate environment declaration for each origin, including existing environments. Only workspace owners and admins can manage declarations and challenges.

- **DNS TXT record.** Add the exact record name and value shown, then select **Verify now**. The record name uses the environment hostname. TXT fragments within a single record are joined. The verifier checks complete records individually.
- **HTML meta tag.** Publish the exact tag within the homepage’s HTML head at the displayed origin. The URL must return HTTP 200 and `text/html`.
- **HTML verification file.** Upload the generated plain-text file to `/.well-known/bugpilot-verification.txt` on the displayed origin. The URL must return HTTP 200 and `text/plain`. The exact value is accepted with or without a single trailing LF.

Proof values are displayed once and stored as SHA-256 hashes. If the value is lost, create a replacement challenge and update the published proof. Starting reverification replaces the active proof and clears existing eligibility immediately. Validity defaults to 90 days and challenges expire after 48 hours. Settings in `backend/.env.example` control validity and workspace-wide hourly limits. An additional ten-second cooldown applies per environment.

## Outbound controls

DNS uses the deployment resolver or a specific trusted recursive resolver IP configured with `VERIFICATION_DNS_RESOLVER`. HTTP methods are disabled by default. Enable `VERIFICATION_HTTP_ENABLED=true` only after the deployment has enforced and validated an outbound firewall or network policy.

The HTTP verifier accepts standard HTTP and HTTPS ports and fetches only the origin root or the fixed file path. It checks A and AAAA answers, rejects the whole result if any destination is blocked, and connects to a validated numeric IP without another name lookup. HTTPS still validates the origin hostname and certificate. The client uses direct sockets, excludes proxy settings, rejects redirects, and limits time, concurrency, response size, and content types. The parser reads static HTML and recognizes meta tags inside an explicit head. Mismatches and network failures return fixed messages.

The [Kubernetes egress example](../infrastructure/verification/egress.example.yaml) restricts the selected API pods to the cluster DNS resolver and public IPv4 web ports. It leaves IPv6 egress closed. Adapt the pod labels and DNS selector, exclude cluster, service, organization, and platform ranges, and add narrow rules for the API's database and other required infrastructure. Use a CNI and node or perimeter controls that also cover metadata and any destinations routed outside the CNI. Review other policies because Kubernetes allow rules are additive. Verify the policy from the deployed workload against controlled permitted and blocked destinations before enabling HTTP. No deployment egress policy has been applied or validated by this repository change.

A successful proof confirms control of the challenged origin for that specific environment and method. Eligibility also checks the live workspace, project, and environment, an explicit declaration, the active unexpired proof, caller permission, and proposed scope. There is no test runner in Step 6.

## API

Use the existing Supabase bearer token. The paths below are relative to `/api/v1/projects/{project_id}/environments/{environment_id}`.

| Route | Purpose |
|---|---|
| `GET /verification` | Current effective state, redacted active challenge, method availability, and eligibility with reason codes. Detects and records expiration when applicable. |
| `POST /authorization` | Record explicit authorization using `{"confirmed":true}`. |
| `POST /authorization/revoke` | Revoke authorization and its active verification. |
| `POST /verification/challenges` | Create a challenge with `{"method":"dns"}`, `meta`, or `file`. Returns the proof once with `Cache-Control: no-store`. |
| `GET /verification/challenges/{challenge_id}` | Read metadata for a challenge in the specified environment. No proof value or hash is returned. |
| `POST /verification/challenges/{challenge_id}/verify` | Attempt verification. Returns `verified` or `failed` with a safe reason. An inactive or expired challenge returns 409. A cooldown or quota returns 429. |
| `POST /verification/revoke` | Revoke the active proof immediately. |
| `GET /verification/history` | Paginated safe attempt history with `page` and `limit`. Challenge and lifecycle actions also appear in project activity. |

Changing a base URL invalidates the active challenge and proof. An origin change also revokes the origin-specific authorization. Archiving a workspace, project, or environment invalidates affected proofs. Reads and eligibility checks treat expired verification as expired before the next persisted expiration event. Successful, failed, revoked, and detected expiry events are audited and can create in-app notifications under the existing notification preference.
