# Memory - Feature 27 Collections Landing Page

Last updated: 2026-06-23

## What was built

Feature 27 Collections Landing Page is complete.

Added `app/(shop)/collections/[slug]/page.tsx` for public collection landing pages.
Updated `lib/db/queries/collection.queries.ts` with `getPublicCollectionBySlug()`.
Updated `lib/seo/metadata.ts` with a Store Settings-aware `buildCollectionMetadata()`.
Updated `context/progress-tracker.md` and `context/ui-registry.md`.

The collection page renders active collections only, shows a cover image banner with the collection name overlaid, renders description and product count copy, and reuses the existing Feature 24 storefront `ProductGrid`/`ProductCard` pattern for assigned products.

## Decisions made

Collection landing pages are public only when `Collection.isActive` is true; inactive or missing collections 404.

Collection products are limited to assigned products that are both active and published. No inactive, unpublished, or draft products are exposed on the storefront.

Feature 27 intentionally has no collection-local filters or pagination. It is a curated grid, not another searchable browse surface.

Collection metadata uses `getStoreBranding()` / Store Settings branding instead of hardcoded store names.

No new custom component was added; the page reuses existing storefront breadcrumb, media, and product grid styling.

## Problems solved

Implemented the previously empty `buildCollectionMetadata()` stub so collection pages now get useful titles, descriptions, Open Graph metadata, optional cover image OG data, and canonical `/collections/[slug]` URLs.

Kept the collection route aligned with Next.js 16 promise-based `params` typing for both the page and `generateMetadata`.

## Current state

Feature 27 was verified with `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.

The working tree is ready to commit Feature 27 and this memory update.

## Next session starts with

Continue with Feature 28 Cart (Full Implementation) from `context/build-plan.md` and `context/progress-tracker.md`.

Feature 28 should replace the shell-only/guest-only cart behavior with authenticated database cart reads, server actions for cart mutations, and guest cart merge on sign-in.

## Open questions

No Feature 27 build decisions are open.
