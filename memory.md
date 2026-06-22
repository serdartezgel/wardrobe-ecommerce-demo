# Memory — Feature 22 Dashboard Profile

Last updated: 2026-06-22 18:46 +03:00

## What was built

Feature 22 Dashboard Profile is complete. Added admin/staff `/dashboard/profile` with profile details, read-only email, account summary, R2 avatar upload with local preview, and password change form.

Added `app/(dashboard)/dashboard/profile/page.tsx`, `components/dashboard/profile/profile-form.tsx`, `components/dashboard/profile/password-form.tsx`, `lib/db/queries/profile.queries.ts`, `lib/db/actions/profile.action.ts`, and `lib/validations/profile.validation.ts`.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 22.

## Decisions made

Profile updates call Better Auth `auth.api.updateUser` instead of directly updating `User` so the session cookie receives the refreshed name/avatar values.

Password changes call Better Auth `auth.api.changePassword` with the current request headers and revoke other sessions. The feature does not directly read or mutate credential rows.

Email changes are intentionally out of scope for Feature 22 because Better Auth email changes require a separate verified email-change flow.

Avatar replacement uploads the new image to R2, stores the public URL on `User.image`, and deletes the previous R2 object only after the profile update succeeds.

## Problems solved

The dashboard header profile link now resolves to a real admin/staff profile page.

The avatar/name update path refreshes Better Auth session user data, so dashboard chrome can reflect changed profile details after refresh.

## Current state

Feature 22 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings on touched context files.

The working tree is ready to commit with Feature 22 changes, documentation updates, and this memory update.

## Next session starts with

Continue with Feature 23 Homepage from `context/build-plan.md` and `context/progress-tracker.md`.

## Open questions

No Feature 22 build decisions are open.
