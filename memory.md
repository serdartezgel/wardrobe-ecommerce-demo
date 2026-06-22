# Memory — Feature 17 Orders Management

Last updated: 2026-06-22 01:36 +03:00

## What was built

Feature 17 Orders Management is complete. Added `/dashboard/orders` and `/dashboard/orders/[id]` for admin/staff order operations.

Created order queries, validations, and server actions in `lib/db/queries/order.queries.ts`, `lib/validations/order.validation.ts`, and `lib/db/actions/order.action.ts`.

Added order dashboard components under `components/dashboard/orders/`: `OrdersManager`, `OrdersTable`, `OrderRowActions`, `OrderStatusBadge`, `OrderLineItemsTable`, `OrderTimeline`, and `OrderStatusActions`.

Added `lib/utils/order-status.ts` so order UI and client action components can use typed status strings and semantic token mappings without importing the generated Prisma client into client bundles.

Updated `context/progress-tracker.md`, `context/ui-registry.md`, and `context/code-standards.md` for Feature 17 and the project verification workflow.

## Decisions made

Order KPIs stay lightweight and operational before the action row: Total Orders, Open Orders, Return Requests, and Confirmed Revenue.

No order status-history schema was added. The order detail timeline is derived from `createdAt`, `updatedAt`, and current `status`; true mutation audit history remains Feature 33's `AuditLog` responsibility.

Dashboard order filtering remains local TanStack state with `"use no memo"` for React Compiler compatibility. No nuqs or manual TanStack flags are used.

Project workflow update: do not run local HTTP smoke tests in this repo. The user verifies routes manually in the browser.

Project workflow update: always run `npm run build` with network approval because `next/font` fetches Google Fonts during production builds.

## Problems solved

The first production build exposed a client bundle leak from importing `OrderStatus` from `@/generated/prisma/client` in order client components. This was fixed by moving order status labels/classes/types to `lib/utils/order-status.ts`, leaving generated Prisma client imports out of the client order surface.

`npm run build` without network approval failed only on Google Fonts fetches. Running the build with network approval passed.

## Current state

Feature 17 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings on touched markdown files.

The working tree is ready to commit with Feature 17 changes, documentation updates, and this memory update.

## Next session starts with

Restore memory and continue with Feature 18 Customers Management from `context/build-plan.md` and `context/progress-tracker.md`.

Before future builds, use network approval for `npm run build`. Do not run local HTTP smoke tests unless the user explicitly asks.

## Open questions

No Feature 17 decisions are open.
