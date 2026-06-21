# Memory — Feature 14 Inventory Management

Last updated: 2026-06-22 00:00 +03:00

## What was built

Feature 14 Inventory Management is complete. Added `/dashboard/inventory` for admin/staff SKU-level stock management.

Created inventory dashboard queries, validation, and server action in `lib/db/queries/inventory.queries.ts`, `lib/validations/inventory.validation.ts`, and `lib/db/actions/inventory.action.ts`.

Added inventory dashboard components under `components/dashboard/inventory/`: `InventoryManager`, `InventoryTable`, `InventoryStockCell`, and `InventoryStockStatusBadge`.

Added shared pure stock-status utility `lib/utils/inventory.ts` so client components can derive stock status without importing server query modules.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 14, including the inventory KPI and inline stock-editing patterns.

## Decisions made

Inventory remains variant-backed: the page edits `ProductVariant.stock` directly and does not add a separate inventory table or stock-adjustment history model.

Inventory KPIs are lightweight operational indicators, not analytics charts: Total SKUs, Units In Stock, Low Stock SKUs, and Out Of Stock SKUs. They appear before the inventory action row and reuse `KpiCard`.

Stock status is derived from `stock` and `lowStockThreshold`: `stock === 0` is out of stock, `stock <= lowStockThreshold` is low stock, otherwise in stock.

The inventory table follows the established dashboard table pattern: server-fetched rows with client-side TanStack search, filter, sort, column visibility, and pagination. `InventoryTable` uses `"use no memo"` for the React Compiler and TanStack Table interaction.

Inline stock editing saves on blur, Enter, or check button; Escape or cancel restores the current value. Admin and staff can both adjust stock.

## Problems solved

The first build attempt caught a server/client boundary bug: `InventoryTable` imported `getInventoryStockStatus` from the server query module, pulling Prisma and `pg` into the browser bundle. The helper was moved to `lib/utils/inventory.ts`, and the build passed.

The production build still needs network access for `next/font` Google Fonts resources in this environment; rerunning with network approval succeeded.

## Current state

Feature 14 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings on edited context markdown files.

The working tree contains Feature 14 changes ready to commit.

## Next session starts with

Start Feature 15 Collections Management from `context/build-plan.md` and `context/progress-tracker.md`. Restore memory, read the AGENTS context order, and load Tailwind/shadcn/Prisma skills before implementation.

Review the existing product and collection schema relations first, especially `Collection`, `CollectionProduct`, product assignment ordering, and the established dashboard table/dialog patterns from Brands and Products.

## Open questions

No Feature 14 decisions are open.
