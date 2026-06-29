# Memory - Feature 32 Email Notifications

Last updated: 2026-06-29 12:55 +03:00

## What was built

Feature 32 Email Notifications is complete.

Added `lib/email/order-notifications.tsx` as the server-side orchestration layer for order lifecycle emails. It builds order email payloads from Prisma, formats totals and dates, uses Store Settings branding, and logs non-blocking send failures with Pino.

Added React Email templates:

- `lib/email/templates/order-confirm.tsx`
- `lib/email/templates/order-shipped.tsx`
- `lib/email/templates/return-update.tsx`

Refined `lib/email/templates/password-reset.tsx` with explicit title, `lang`, `dir`, preview text, and accessible structure.

Updated `lib/email/index.ts` so Resend API errors include both name and message while still requiring all sends to go through `sendEmail()`.

Wired order confirmation sends into both paid-confirmation paths: `app/api/webhooks/stripe/route.ts` and `lib/db/actions/checkout.action.ts`. Wired shipped and return update sends into `lib/db/actions/order.action.ts`.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 32.

## Decisions made

Order confirmation emails are sent only when an order transitions from `PENDING` to `CONFIRMED` after Stripe reports paid payment. They are not sent when `createCheckoutOrder()` creates the initial pending order.

Order lifecycle emails are post-commit side effects. If Resend fails, the error is logged and the successful checkout sync or dashboard order status transition is not rolled back.

Password reset and staff invite flows remain fail-closed because email delivery is the purpose of those actions.

Feature 32 does not add a queue, delivery log table, Resend webhook, or marketing-email system. It uses deterministic Resend idempotency keys for transactional sends.

Local email sending uses a Resend test sender through `RESEND_FROM_EMAIL` in `.env.local`; do not persist API keys or webhook secrets in memory.

## Problems solved

Avoided false order confirmation emails by sending only after paid confirmation, not at pending order creation.

Avoided duplicate order lifecycle emails by using deterministic idempotency keys:

- `order-confirmation/{orderId}`
- `order-shipped/{orderId}`
- `return-update/{orderId}/{status}`

Kept order mutations resilient by logging email failures rather than turning a successful paid/order-state transition into a user-visible failure.

## Current state

Feature 32 is implemented and verified.

Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`. The diff check reports only expected CRLF warnings.

The user asked to save memory and commit all workspace changes with "yes to all." Memory has been saved; commit is the next step.

## Next session starts with

Start Feature 33 Audit Logging.

Restore memory, read `AGENTS.md` order, then architect Feature 33 before building. Feature 33 should implement the cross-feature audit logging utility and wire admin/staff mutations without changing order history semantics.

## Open questions

None.
