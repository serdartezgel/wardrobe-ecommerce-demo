# Memory — Feature 18 Customers Management

Last updated: 2026-06-22 02:20 +03:00

## What was built

Feature 18 Customers Management is complete. Added `/dashboard/customers` and `/dashboard/customers/[id]` for admin/staff customer operations.

Created customer queries, validations, and server actions in `lib/db/queries/customer.queries.ts`, `lib/validations/customer.validation.ts`, and `lib/db/actions/customer.action.ts`.

Added customer dashboard components under `components/dashboard/customers/`: `CustomersManager`, `CustomersTable`, `CustomerRowActions`, `CustomerActionDialog`, `CustomerStatusBadge`, `CustomerOrdersTable`, `CustomerAddressList`, and `CustomerDetailActions`.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 18 and its new UI patterns.

## Decisions made

Customer KPIs stay lightweight and operational before the action row: Total Customers, Active Customers, Suspended Customers, and Customer Revenue.

Customer suspension uses the existing `User.isSuspended` field. No Prisma schema change or migration was needed.

Customer deletion is admin-only and preserves order history by blocking delete when the customer has any orders. Admins should suspend those accounts instead.

Dashboard customer filtering remains local TanStack state with `"use no memo"` for React Compiler compatibility. No nuqs or manual TanStack flags are used.

## Problems solved

The build plan mentioned a shared `ConfirmDialog`, but the current repo pattern uses feature-specific shadcn `Dialog` confirmations. Feature 18 followed the existing pattern instead of introducing a new shared component.

The actual `Address` schema has no recipient `name` field. Customer address cards render the optional label or `Saved Address`, plus address lines.

## Current state

Feature 18 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings on touched markdown files.

The working tree is ready to commit with Feature 18 changes, documentation updates, and this memory update.

## Next session starts with

Restore memory and continue with Feature 19 Reviews Moderation from `context/build-plan.md` and `context/progress-tracker.md`.

Before future builds, use network approval for `npm run build`. Do not run local HTTP smoke tests unless the user explicitly asks.

## Open questions

No Feature 18 decisions are open.
