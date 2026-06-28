# Memory - Feature 30 Customer Account Pages

Last updated: 2026-06-29 02:20 +03:00

## What was built

Feature 30 Customer Account Pages is complete.

Added customer-only `/account` routes with tabs-only navigation instead of an account sidebar: `/account/profile`, `/account/orders`, `/account/orders/[orderId]`, `/account/addresses`, `/account/wishlist`, and `/account/reviews`.

Added account UI components under `components/shop/account/`: `AccountTabs`, `AccountProfileForm`, `AccountAddressesManager`, `AccountOrdersList`, `AccountOrderItemsTable`, `AccountOrderTimeline`, `RequestReturnButton`, `AccountWishlistGrid`, `AccountReviewsList`, `AccountOrderStatusBadge`, and `AccountReviewStatusBadge`.

Added `lib/db/queries/account.queries.ts`, `lib/db/actions/account.action.ts`, and `lib/validations/account.validation.ts`.

Updated storefront account navigation in `components/shop/layout/navbar.tsx` and `components/shop/layout/mobile-sidebar.tsx` so Addresses and Reviews are discoverable.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 30.

Included the existing local edit in `components/shop/product/product-tabs.tsx`: the review form now renders before the approved review list, and the SKU detail item was reformatted.

## Decisions made

Account navigation uses shadcn Tabs on both desktop and mobile. The originally planned account sidebar was not built.

Wishlist remains product-level because `WishlistItem` references `Product`, not `ProductVariant`. Wishlist cards remove inline, but their cart CTA links to the PDP so customers choose size and color before adding to cart.

Customer return requests are allowed only from delivered orders. The customer action moves the order to `RETURN_REQUESTED`; dashboard staff/admin still approve or reject returns.

Customer profile updates use Better Auth `updateUser` so the session-backed name/avatar stays consistent with the shop shell.

No schema migration was needed.

## Problems solved

After adding the nested `/account` layout, `npx tsc --noEmit` initially failed on stale `.next/dev/types` route helpers. Running `npx next typegen` regenerated the route types and TypeScript passed.

## Current state

Feature 30 is implemented and verified.

Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`. The diff check reports only CRLF warnings.

The user asked to commit all workspace changes including their local edits. Commit is the next step after this memory save.

## Next session starts with

Start Feature 31 SEO Implementation.

Read `AGENTS.md` order, restore this memory, then architect Feature 31 before building. Feature 31 should implement remaining storefront/account SEO rules, sitemap, robots, metadata, and JSON-LD polish according to `context/build-plan.md`.

## Open questions

None.
