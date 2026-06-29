# Memory - Deals Page

Last updated: 2026-06-29 14:00 +03:00

## What was built

Added the public `/deals` storefront page.

- `app/(shop)/deals/page.tsx` renders Store Settings-backed metadata, a Home > Deals breadcrumb, and a simple vertical stack of current deal banners.
- `lib/db/queries/deal.queries.ts` fetches active promotions and coupons that are enabled, date-valid, and still under usage limits when a usage limit exists.
- `components/shop/home/deal-banner.tsx` now exposes a reusable `DealBannerContent` shape plus optional `actionLabel` and `headingLevel` props so homepage and `/deals` can share the banner safely.
- `app/sitemap.ts` now includes `/deals`.
- `context/ui-registry.md` and `context/progress-tracker.md` were updated for the page and DealBanner reuse.

## Decisions made

The `/deals` page intentionally does not include a product grid, product filters, or URL-param filtering. The user explicitly asked to map active deals and reuse the shop homepage deal banner component.

Deal CTAs point to `/search` with the label "Browse products" because the deals page is a promotional index, not a scoped product listing.

Active deal eligibility is based on `isActive`, `validFrom <= now`, `validUntil >= now`, and `usageCount < usageLimit` when `usageLimit` is present.

## Problems solved

The route had previously been excluded from the sitemap because it did not exist. It now exists as a real public route and is included in sitemap generation.

Reusing `DealBanner` required avoiding multiple `h1` elements on `/deals`; the component now supports `headingLevel="h2"` for repeated page sections.

## Current state

Deals page implementation is complete and verified.

Verification passed:

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build` with network approval
- `git diff --check`

`git diff --check` reported only expected CRLF warnings.

## Next session starts with

Restore memory and inspect the latest committed state. The next likely step is any final demo/manual browser review or project wrap-up request.

## Open questions

None.
