# Memory - Feature 24 Category Browse Pages

Last updated: 2026-06-22

## What was built

Feature 24 Category Browse Pages is complete. Added `/[categorySlug]` storefront category browsing for all category levels with breadcrumb metadata, URL-backed filters, active filter pills, responsive product grid, stock badges, and pagination.

Added `app/(shop)/[categorySlug]/page.tsx`.
Added `lib/search-params/product.search-params.ts`.
Extended `lib/db/queries/category.queries.ts` with public category lookup, breadcrumbs, and descendant ids.
Extended `lib/db/queries/product.queries.ts` with public active/published product grid queries, category-scoped filter options, server-side filtering, pagination, and price sorting.
Added `components/shop/category/filter-bar.tsx`, `filter-pill.tsx`, `product-card.tsx`, `product-grid.tsx`, and `category-pagination.tsx`.
Updated `lib/seo/metadata.ts`, `context/progress-tracker.md`, and `context/ui-registry.md`.

## Decisions made

Shop product grids use the shared `product.search-params` parser/serializer with nuqs `shallow: false`. Price params remain cents in the URL, while filter inputs display dollars and convert back to cents.

Category filtering includes the current category and descendants in the query layer.

Public product results are always scoped to `isActive: true` and `isPublished: true`.

The filter bar is intentionally minimal: no bordered wrapper, transparent search/filter/price controls, only the sort select keeps `bg-input/50`, and active filter pills are bordered with `bg-transparent`.

Category metadata uses Store Settings branding via `getStoreBranding` and `buildCategoryMetadata(category, branding)`. Do not hardcode `Wardrobe` in storefront metadata helpers.

## Problems solved

Fixed invalid breadcrumb HTML by rendering `BreadcrumbSeparator` as a sibling `li` instead of inside `BreadcrumbItem`.

Avoided React Compiler `set-state-in-effect` lint errors in filter inputs by using explicit local reset handlers instead of synchronous effect syncing.

Price sorting is handled in the query helper because product prices live on variants rather than `Product`.

## Current state

Feature 24 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings.

Working tree is ready to commit Feature 24 changes and this memory update.

## Next session starts with

Continue with Feature 25 Product Detail Page from `context/build-plan.md` and `context/progress-tracker.md`.

## Open questions

No Feature 24 build decisions are open.
