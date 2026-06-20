# Memory - Feature 07 Shop Layout

Last updated: 2026-06-20 20:38 +03:00

## What was built

Feature 07 is complete. Added the public storefront shell under `app/(shop)` with `layout.tsx` and moved the home placeholder from root `app/page.tsx` to `app/(shop)/page.tsx`.

Created `components/shop/layout/shop-shell.tsx`, `navbar.tsx`, `category-menu.tsx`, `mobile-sidebar.tsx`, `search-drawer.tsx`, `cart-panel.tsx`, `footer.tsx`, and `types.ts`. Added the category tree query in `lib/db/queries/category.queries.ts` and the guest cart Zustand store in `lib/stores/cart-store.ts`.

Added shadcn primitives needed by the layout: `accordion`, `avatar`, `badge`, `navigation-menu`, `scroll-area`, and `sheet`. Updated `context/build-plan.md`, `context/progress-tracker.md`, `context/project-overview.md`, `context/ui-rules.md`, and `context/ui-registry.md`.

## Decisions made

The cart uses a custom non-modal panel instead of shadcn `Sheet` or `Drawer`, so the shop remains usable while the cart is open. It lives in the content layer below the sticky navbar, opens from the right on desktop, opens downward from under the navbar on mobile, does not push layout, and keeps the top bar visible.

Global search uses a modal shadcn `Sheet`, where blocking the page is acceptable. Mobile category navigation uses shadcn `Sheet` plus accordion-style category links.

The navbar keeps the logo absolutely centered, uppercase, and primary-colored. Right-side icon buttons use tooltips. Guest account clicks go directly to `/sign-in`; authenticated customers get a dropdown with Profile, Orders, Addresses, Wishlist, and destructive Sign Out. Account dropdown hover/focus colors match the primary-tint category menu language.

The footer includes Help, About, Policies, and newsletter sections with placeholder links. Keep the footer store name as currently edited by the user in `components/shop/layout/footer.tsx`.

## Problems solved

shadcn `Sheet` and `Drawer` would both make the main layout unusable while open, so cart behavior was separated from search and sidebar behavior.

The account dropdown no longer appears for signed-out users, which avoids showing unavailable account links before authentication.

`next dev` can still hit the known Windows `spawn EPERM` issue in this environment. Build verification remains the reliable check.

## Current state

Feature 07 is ready to continue from. TypeScript, lint, production build, and diff hygiene passed during the feature work. A later polish pass also passed `npx tsc --noEmit`, `npm run lint`, and `git diff --check`; the only diff-check output was LF-to-CRLF warnings on markdown files.

HTTP smoke testing was intentionally stopped at the user's request. No live smoke result is saved for Feature 07.

## Next session starts with

Start the next planned feature after Feature 07 from `context/build-plan.md` and `context/progress-tracker.md`. Before implementing, restore memory, read the required AGENTS context order, and load any relevant installed library skills.

## Open questions

No Feature 07 product decisions are open.
