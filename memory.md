# Memory - Feature 29 Checkout

Last updated: 2026-06-23

## What was built

Feature 29 Checkout is complete.

Added customer-only `/checkout` as a single-page multi-step flow with Address, Shipping, and Review & Pay steps. Added `/checkout/success` for post-payment confirmation.

Added checkout UI components under `components/shop/checkout/`: `CheckoutForm`, `AddressStep`, `ShippingStep`, `PaymentStep`, `OrderSummary`, and `CheckoutSuccessCartSync`.

Added `lib/db/queries/checkout.queries.ts`, `lib/db/actions/checkout.action.ts`, and `lib/validations/checkout.validation.ts`.

Added Stripe integration using Checkout Sessions with `ui_mode: "elements"` and the Payment Element. Added `lib/stripe/index.ts` and `app/api/webhooks/stripe/route.ts`.

Added `components/ui/radio-group.tsx` and Stripe browser packages `@stripe/stripe-js` and `@stripe/react-stripe-js`.

Updated `proxy.ts` to protect `/checkout` and `/checkout/success` for customers only.

Updated dashboard order detail wording from PaymentIntent to Stripe session while keeping the existing `Order.paymentIntentId` schema field as the storage column for the Checkout Session ID.

Updated context docs: `project-overview.md`, `architecture.md`, `build-plan.md`, `code-standards.md`, `library-docs.md`, `progress-tracker.md`, and `ui-registry.md`.

## Decisions made

Checkout is one multi-step form on `/checkout`, not separate pages per step. `/checkout/success` is the only separate checkout page.

Stripe uses Checkout Sessions plus the Payment Element, not raw Payment Intents. The server creates a Checkout Session and the client confirms with `checkout.confirm({ redirect: "if_required" })`.

The pending order is created before payment confirmation so stock can be validated and decremented before the Payment Element mounts. The customer cart is not cleared at that pre-payment step.

Cart clearing happens after paid confirmation. The webhook remains the production confirmation path, and the success page also reconciles the stored Checkout Session with Stripe so local testing does not depend solely on `stripe listen`.

The existing `paymentIntentId` database field was reused to store the Checkout Session ID to avoid a schema migration for a naming-only change.

## Problems solved

Fixed checkout validation so saved-address checkout does not require hidden new-address fields.

Fixed React Compiler/RHF issues by using `useWatch` and `"use no memo"` in the checkout form.

Fixed the Payment Element not appearing after `Place Order` by keeping the authenticated cart intact until payment confirmation instead of clearing it before the checkout page could mount Stripe Elements.

Fixed Stripe `confirm()` integration by removing the duplicate client-side `returnUrl`; the Checkout Session already owns `return_url`.

Fixed the cart not clearing immediately after checkout by adding success-page reconciliation plus `CheckoutSuccessCartSync`, which dispatches the cleared cart state repeatedly across the first few ticks so the persistent shop shell cannot miss the update.

Fixed the Confirm Payment button so it disables, shows a spinner, and displays `Confirming...` while the Stripe confirmation call is in progress.

## Current state

Feature 29 is implemented and verified.

Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`. The diff check reports only CRLF warnings.

Known local note: for webhook-driven confirmation during local development, run Stripe CLI forwarding to `/api/webhooks/stripe`; the success page fallback still reconciles paid sessions for browser testing.

## Next session starts with

Start Feature 30 Customer Account Pages.

Read `AGENTS.md` order, restore this memory, then architect Feature 30 before building. Account pages should cover profile, orders, order detail, addresses, wishlist, and customer reviews.

## Open questions

None.
