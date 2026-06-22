# Memory — Feature 21 Management Page

Last updated: 2026-06-22 14:55 +03:00

## What was built

Feature 21 Management Page is complete. Added admin-only `/dashboard/management` with management KPI cards, invite staff dialog, role edit dialog, staff deactivate/reactivate confirmation, and a client-side TanStack staff table with local search, role filter, status filter, sorting, column visibility, and pagination.

Added management components under `components/dashboard/management/`: `ManagementManager`, `StaffTable`, `InviteStaffDialog`, `StaffRoleDialog`, `StaffActionDialog`, `StaffRowActions`, `StaffRoleBadge`, and `StaffStatusBadge`.

Added `lib/db/queries/management.queries.ts`, `lib/db/actions/management.action.ts`, `lib/db/actions/password.action.ts`, and `lib/validations/management.validation.ts`.

Completed the previously placeholder `/reset-password` page by adding `components/shop/auth/reset-password-form.tsx` and wiring it to Better Auth `resetPassword`, so password reset and staff invite links can set a real password.

Updated `lib/auth/auth.ts`, `proxy.ts`, and `app/(dashboard)/layout.tsx` so `User.isSuspended` is present in session data and suspended admin/staff users are blocked from dashboard access.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 21.

## Decisions made

Staff invites use an email-link password setup flow. Admins never set, see, or store temporary/default passwords for staff.

The invite action creates an admin/staff `User` only if email delivery is configured with `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `NEXT_PUBLIC_APP_URL`. If Better Auth password-reset email sending fails after user creation, the action deletes the provisional user to avoid an unreachable account.

Staff deactivation uses existing `User.isSuspended`; no schema change was added for Feature 21.

Management actions prevent self-demotion, self-deactivation, and any change that would leave the app without at least one active admin.

## Problems solved

Feature 06 only handed off reset tokens to `/reset-password`; Feature 21 made that page functional so invite links and forgot-password links are usable end to end.

Suspended admin/staff accounts are now blocked at both proxy and dashboard layout levels, not just hidden in UI.

## Current state

Feature 21 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings on touched files.

The working tree is ready to commit with Feature 21 changes, documentation updates, and this memory update.

## Next session starts with

Continue with Feature 22 Dashboard Profile from `context/build-plan.md` and `context/progress-tracker.md`.

Keep the staff-invite polish item in mind for a later pass: add a dedicated invite ledger/status model so admins can view pending invites, resend them, and rescind them. Rescind should invalidate the invite token if Better Auth supports it; otherwise deleting the provisional invited user account should prevent the token from completing password setup.

## Open questions

No Feature 21 build decisions are open.
