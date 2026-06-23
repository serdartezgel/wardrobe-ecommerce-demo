# Memory - Feature 26 Search Page

Last updated: 2026-06-23

## What was built

Feature 26 Search Page is complete. Added `/search` storefront search results with Store Settings-backed noindex metadata, empty-query redirect to `/`, global active/published product search, global brand/size/color/price/sort refinement filters, Feature 24 `FilterBar`/`ProductGrid` reuse, search-specific empty states, and search pagination.

Added `app/(shop)/search/page.tsx`.
Added `components/shop/search/global-search-input.tsx` and `components/shop/search/search-pagination.tsx`.
Added `lib/search-params/search.search-params.ts`.
Added `lib/db/queries/search.queries.ts`, `lib/db/actions/search.action.ts`, and `lib/validations/search.validation.ts`.
Updated `components/shop/layout/search-drawer.tsx` to use the reusable global search input and close after a valid submit.
Updated `components/shop/category/filter-bar.tsx` so `/search` can hide the local search input and avoid syncing the `q` param.
Updated `components/shop/category/product-grid.tsx` with optional empty-state copy.
Removed `components/shop/home/mobile-home-search.tsx` and removed it from the homepage.
Updated `context/progress-tracker.md` and `context/ui-registry.md`.
Preserved the user fix in `app/layout.tsx` that prevents root metadata branding from being appended twice.

## Decisions made

The navbar search drawer is the single global search entry point. The old mobile-only homepage search is removed.

`GlobalSearchInput` requires a non-empty query before submit, submits to `/search?q=...`, shows up to 5 active/published product suggestions beneath the input, and closes the drawer after a valid submit.

Search results use the clean Feature 24 storefront filter/grid language, but the data source is global active/published products rather than category-scoped descendants. The `/search` filter bar hides local search controls; the global query appears in the page heading.

Empty `/search` redirects home instead of showing all products.

## Problems solved

Fixed a bug where the search drawer stayed open after clicking Search.

Fixed a bug where the hidden search-page `FilterBar` local `q` sync could overwrite a newly submitted global search with the older query.

Kept the search page aligned with Feature 24's minimal UI approach: no heavy wrapper, token-based controls, text-only empty states, and the same product grid language.

## Current state

Feature 26 was verified with `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.

The working tree is ready to commit Feature 26, the memory update, and the user's `app/layout.tsx` metadata title fix.

## Next session starts with

Continue with Feature 27 Collections Landing Page from `context/build-plan.md` and `context/progress-tracker.md`.

## Open questions

No Feature 26 build decisions are open.
