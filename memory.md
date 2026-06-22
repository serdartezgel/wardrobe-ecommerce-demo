# Memory — Feature 23 Homepage

Last updated: 2026-06-22 19:30 +03:00

## What was built

Feature 23 Homepage is complete. Replaced the placeholder `/` storefront page with a real-data homepage including mobile search, latest deal banner, trending products, popular categories, featured collections, featured products, editorial video placeholder, new arrivals, and guest-only member CTA.

Added `lib/db/queries/home.queries.ts` with `getHomepageData()` and public homepage DTOs.

Added `components/shop/home/media-frame.tsx`, `home-product-card.tsx`, `home-section-header.tsx`, `mobile-home-search.tsx`, `deal-banner.tsx`, `product-row-section.tsx`, `popular-categories.tsx`, `featured-collections-carousel.tsx`, `new-arrivals.tsx`, `video-section.tsx`, and `become-member-cta.tsx`.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 23.

## Decisions made

Homepage reads use a dedicated public `home.queries.ts` layer instead of reusing dashboard query DTOs. All homepage product data is filtered to `isActive: true` and `isPublished: true`.

Trending products are derived through `OrderItem.variant -> ProductVariant.product` because order item snapshots do not store product IDs directly.

Homepage deal selection is automatic: current active promotion first, then current active coupon fallback. The CTA links to `/deals`.

Missing product/category/collection imagery renders token-based muted media fallbacks through `MediaFrame` rather than requiring new public assets or image-domain config.

The member CTA is hidden for any authenticated user, including staff/admin, so unavailable account actions are not shown.

## Problems solved

The root storefront page now renders real seed-backed sections instead of the Feature 07 placeholder.

The homepage has a reusable storefront product card/media pattern ready for upcoming shop pages without leaking inactive or draft products.

## Current state

Feature 23 is verified. Checks passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

`git diff --check` reports only the usual Windows CRLF warnings.

The working tree is ready to commit with Feature 23 changes, documentation updates, and this memory update.

## Next session starts with

Continue with Feature 24 Category Browse Pages from `context/build-plan.md` and `context/progress-tracker.md`.

## Open questions

No Feature 23 build decisions are open.
