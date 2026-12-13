# F-11 Account administration

## Engineering contract

This post-Sprint 3 change implements [FR-16](srs.md) on `feature/admincontrol`.
It depends on F-01 sessions and F-10 production configuration. The reference project's
temporary-password and status workflows use TechTent roles here. Directory access is
ADMIN-only. Existing orders, account identities and roles remain intact during suspension.
Deletion, email delivery and editing existing roles are outside this change.

## Workflow and API

After signing in and completing any required password change, an administrator opens
**Accounts** at `/admin/users`. Search by name, role or email and narrow results with the
role selector. Choose **All roles** to clear the role filter. Each badge includes the role
name and uses purple for ADMIN, blue for OPERATOR and teal for CUSTOMER.
The administrator confirms a disable action or supplies a temporary password for creation
or reset. The administrator must deliver the password privately. Resetting your own password
also ends your current session.

| Request | Input | Result |
|---|---|---|
| GET `/api/users` | None | 200, all accounts sorted by email |
| POST `/api/users` | name, email, role, initialPassword | 201, active account requiring password change |
| PATCH `/api/users/:id` | Boolean isActive | 200, updated status |
| POST `/api/users/:id/reset-password` | initialPassword | 200, reset with current status preserved |

Responses wrap an array or one record in `data`. Only id, name, email, role, isActive and
mustChangePassword are returned. Responses use `Cache-Control: no-store`. The directory
loads all users into the admin browser. Revisit server pagination for larger deployments.

Names are nonblank and limited to 100 characters. Email is trimmed, lowercased and limited
to 254 characters. Roles are CUSTOMER, OPERATOR and ADMIN. Passwords require 8 or more
characters, uppercase, lowercase and a digit, within bcrypt's 72-byte limit. Hash cost is 10.
The user must replace the temporary password with a different one via the F-01 modal.

Errors use `error.code` and `error.message`. Invalid input returns 400, missing or revoked
authentication 401, forbidden role, pending rotation or self-disable 403, absent target 404,
duplicate email 409 and unexpected failures 500.

## Acceptance criteria and software test specification

| ID | Exercise | Expected result | Automated coverage |
|---|---|---|---|
| AC1 | Anonymous, operator, customer and admin requests | Only ADMIN can manage accounts. Self-disable fails. Hashes stay private. | STS-11-1 |
| AC2 | Invalid fields, password, ID, status or missing target | Reject without changing a record | STS-11-2 |
| AC3 | Create with mixed-case email, repeat, sign in | Normalize, reject duplicate and enforce a different password | STS-11-3 |
| AC4 | Reset during an active session | Reject old session and previous password. Require rotation again. | STS-11-3 |
| AC5 | Disable then enable | Block login while disabled. Never revive an earlier session. | STS-11-3 |
| AC6 | Create operator, reset, disable, reload and enable in Chromium | Status persists across page loads and actions target the selected row | STS-11-4 |

STS-11-1 through STS-11-3 run in `server/tests/users.test.ts`. STS-11-4 runs in
`e2e/admin-control.spec.ts` against the built SPA and Express with PostgreSQL sessions.
Use the approved disposable database and its seed password for these tests.
See the [traceability matrix](traceability.md) and [system design](system-sds.md).

## Release verification

1. Regenerate Prisma and build both packages. The unified Dockerfile builds the SPA and
   copies Prisma migrations into the server image. Keep VITE_API_URL unset for same-origin requests.
2. Run the existing Cloud Run migration job before traffic shifts. Migration
   `20261213000000_account_session_version` adds a non-null integer defaulting to zero.
   Keep the same Cloud SQL database and production SESSION_SECRET across instances.
3. On staging HTTPS, sign in as ADMIN. Reload the deep link, create a disposable customer,
   rotate the password in a second browser, then disable and restore access. Verify the old
   browser receives 401 on a protected request even after restoration. Reset and verify
   mandatory rotation. Check existing orders remain accessible after fresh sign-in.
4. If reverting, leave the additive column in place. Older revisions ignore session versions.
   Drain old revisions before relying on revocation. Invalidate outstanding sessions before
   rollback to prevent previously revoked sessions from being accepted.
