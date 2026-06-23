# Memory - Feature 28 Cart Full Implementation

Last updated: 2026-06-23

## What was built

Feature 28 Cart Full Implementation is complete.

Added `lib/db/queries/cart.queries.ts` with normalized authenticated cart reads.
Added `lib/db/actions/cart.action.ts` with customer-only `addToCart()`, `updateCartQuantity()`, `removeFromCart()`, and `mergeGuestCart()`.
Added `lib/validations/cart.validation.ts`.
Added `components/shop/cart/cart-initializer.tsx` to merge guest Zustand cart items into the authenticated DB cart after a customer session exists.

Updated `app/(shop)/layout.tsx`, `components/shop/layout/shop-shell.tsx`, `components/shop/layout/navbar.tsx`, and `components/shop/layout/cart-panel.tsx` so the shop shell loads customer DB carts server-side, keeps customer cart state in the client shell after mutations, updates the navbar badge reactively, and renders separate guest, customer, and store-team cart modes.

Updated `components/shop/product/product-purchase-panel.tsx` so guests can add products to the Zustand cart, customers add to the DB cart through the server action, and admin/staff remain view-only. Also polished the wishlist heart so active wishlisted products render a primary-filled heart and removing the wishlist returns it to the unfilled outline.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 28.

## Decisions made

Guest add-to-cart is allowed on PDPs again; wishlist, reviews, account pages, and checkout remain customer-only.

Authenticated customer cart state is loaded in the shop layout and held in `ShopShell` after mutations so the custom non-modal cart panel and navbar badge stay in sync without replacing the existing shell pattern.

Guest-cart merge happens in a client bridge after a customer session exists because localStorage is only available in the browser. Admin/staff sessions do not merge or display guest cart data.

Cart server actions validate customer role and active/published product availability. Merge skips invalid, inactive, unpublished, or out-of-stock guest items and caps merged quantities by stock and the cart quantity limit.

## Problems solved

Avoided a React Compiler lint issue by keying `ShopShell` by session identity and using cart override state instead of synchronously syncing props into state inside an effect.

Kept store-team storefront sessions from seeing stale local guest cart contents after sign-in by rendering a dedicated view-only cart panel mode.

Restored the project-overview behavior that guests can build a cart before sign-in while preserving admin/staff view-only storefront rules.

## Current state

Feature 28 was verified with `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

All Feature 28 changes, the wishlist-heart polish, this memory update, progress tracker update, and UI registry update are ready to commit together.

## Next session starts with

Continue with Feature 29 Checkout from `context/build-plan.md` and `context/progress-tracker.md`.

Feature 29 should build the customer-only checkout flow using the authenticated DB cart as the source of truth, saved addresses, Store Settings shipping/tax rules, Stripe test-mode payment intent creation, stock validation/decrement, order creation, and cart clearing.

## Open questions

No Feature 28 decisions are open.
