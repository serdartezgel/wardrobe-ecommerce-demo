# Memory — Feature 15 Collections Management

Last updated: 2026-06-22 00:25 +03:00

## What was built

Feature 15 Collections Management is complete. Added `/dashboard/collections` for admin/staff collection CRUD and curated product assignment.

Created collection dashboard queries, validation, and server actions in `lib/db/queries/collection.queries.ts`, `lib/validations/collection.validation.ts`, and `lib/db/actions/collection.action.ts`.

Added collection dashboard components under `components/dashboard/collections/`: `CollectionsManager`, `CollectionsTable`, `CollectionRowActions`, `CollectionFormDialog`, `DeleteCollectionDialog`, and `CollectionStatusBadge`.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 15, including the collection KPI row and searchable product assignment patterns.

## Decisions made

Collection KPIs are lightweight catalog indicators, not analytics charts: Total Collections, Active Collections, Assigned Products, and Empty Collections. They appear before the collections action row and reuse `KpiCard`.

Collection product assignment is limited to active published products from `getPublishedProductsForSelect()` and syncs through `CollectionProduct` rows. Update replaces assignment rows inside a transaction so metadata and product links stay consistent.

Staff can create and edit collections. Delete remains admin-only, matching the broader dashboard permission model.

The collections table follows the established dashboard table pattern: server-fetched rows with client-side TanStack search, active-status filtering, sort, column visibility, and pagination. `CollectionsTable` uses `"use no memo"` for the React Compiler and TanStack Table interaction.

Collection cover upload uses the existing R2 helper pattern. Missing R2 env values produce the existing friendly storage configuration error during upload.

## Problems solved

The initial TypeScript check caught a React Hook Form/Zod resolver mismatch because `productIds` used a Zod default. The schema now requires an explicit array, and the form supplies `[]`, keeping input/output types aligned.

## Current state

Feature 15 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings on edited context markdown files.

The working tree contains Feature 15 changes plus this memory update, ready to commit.

## Next session starts with

Start Feature 16 Discounts and Coupons from `context/build-plan.md` and `context/progress-tracker.md`. Restore memory, read the AGENTS context order, and load the relevant Tailwind/shadcn/Prisma skills before implementation.

Review the existing `Coupon`, `Promotion`, `CollectionCoupon`, and promotion scope junction tables first. Reuse the dashboard table/dialog patterns from Brands, Products, and Collections.

## Open questions

No Feature 15 decisions are open.
