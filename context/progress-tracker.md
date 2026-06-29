# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 10 — Polish
**Last completed:** Deals page
**In progress:** None
**Next:** Complete

---

## Progress

### Phase 1 — Foundation

- [x] 01 Project Setup
- [x] 02 Better Auth Setup
- [x] 03 Database Schema
- [x] 04 Seed Script

### Phase 2 — Layout & Shell

- [x] 05 Root Layout and Providers
- [x] 06 Auth Pages
- [x] 07 Shop Layout
- [x] 08 Dashboard Layout

### Phase 3 — Settings & Config

- [x] 09 Settings Page

### Phase 4 — Dashboard Overview

- [x] 10 Dashboard Overview

### Phase 5 — Catalog Management

- [x] 11 Categories Management
- [x] 12 Brands Management
- [x] 13 Products Management
- [x] 14 Inventory Management
- [x] 15 Collections Management

### Phase 6 — Transactions & Moderation

- [x] 16 Discounts and Coupons
- [x] 17 Orders Management
- [x] 18 Customers Management
- [x] 19 Reviews Moderation

### Phase 7 — Analytics & Admin

- [x] 20 Analytics Page
- [x] 21 Management Page
- [x] 22 Dashboard Profile

### Phase 8 — Storefront Pages

- [x] 23 Homepage
- [x] 24 Category Browse Pages
- [x] 25 Product Detail Page
- [x] 26 Search Page
- [x] 27 Collections Landing Page

### Phase 9 — Commerce

- [x] 28 Cart (Full Implementation)
- [x] 29 Checkout
- [x] 30 Customer Account Pages

### Phase 10 — Polish

- [x] 31 SEO Implementation
- [x] 32 Email Notifications
- [x] 33 Audit Logging
- [x] 34 Responsive and Error Audit

---

## Decisions Made During Build

*(Agent appends decisions made here that are not already captured in context files — schema changes, component API choices, library gotchas discovered during implementation, etc.)*

- 2026-06-20 - Feature 01 added temporary `lib/auth/auth.ts` and `lib/db/index.ts` placeholders so foundational handlers can type-check before Features 02 and 03 replace them with real auth and Prisma implementations.
- 2026-06-20 - Feature 02 kept Better Auth scoped to infrastructure only: auth pages and password reset UI remain Feature 06, while the real Prisma schema/client remain Feature 03. Added `nextCookies()` to the Better Auth config per installed Better Auth Next.js guidance.
- 2026-06-20 - Better Auth v1.6.19 exposes the guest session endpoint at `/api/auth/get-session` and the health endpoint at `/api/auth/ok`; `/api/auth/session` is not a valid endpoint in this installed version.
- 2026-06-20 - Features 03 and 04 model Deals as static navigation only, not as a `Category`; active coupons and promotions provide deal data for `/deals`.
- 2026-06-20 - Feature 03 added `@prisma/client` as a runtime dependency for the generated Prisma v7 client, while preserving the project rule that app code imports Prisma types/client only from `@/generated/prisma/client`.
- 2026-06-20 - Feature 03 added `ReviewStatus` alongside `Review.isApproved` so later review moderation can represent pending, approved, and rejected states without a schema rework.
- 2026-06-20 - Prisma CLI and seed scripts explicitly load `.env.local` before `.env` so local database values work with the project's ignored environment file.
- 2026-06-20 - Feature 05 confirmed this project uses shadcn `radix-luma` with `base: "radix"`; custom shadcn trigger composition uses `asChild`, not Base UI `render`.
- 2026-06-20 - Feature 06 uses Better Auth v1.6.19 `requestPasswordReset` for forgot-password requests; the build plan's older `authClient.forgetPassword()` wording is stale.
- 2026-06-20 - Feature 06 added `/auth/callback` as an internal OAuth landing route so Google sign-in can still apply the customer callbackUrl rule while admin/staff users redirect to `/dashboard`.
- 2026-06-20 - Feature 07 keeps the cart panel custom and non-modal instead of shadcn `Sheet`/`Drawer`: the sticky navbar remains visible, desktop cart overlays the right side of the content layer without shifting layout, mobile cart opens beneath the navbar, and the storefront remains usable while the cart is open.
- 2026-06-20 - Feature 07 deliberately defers authenticated database cart reads and guest-cart merge to Feature 28; the shell cart uses the persisted guest Zustand store only.
- 2026-06-20 - Feature 07 uses shadcn `Sheet` for the mobile category menu and top search drawer, while the mobile storefront nav stays a lightweight `Sheet` + `Accordion` instead of the dashboard-style Sidebar component.
- 2026-06-20 - Feature 08 installs and uses the shadcn Sidebar primitive for the dashboard shell; admin-only nav items are filtered out before render for staff, and all icon-only dashboard controls are wrapped with Tooltip.
- 2026-06-21 - Feature 09 settings tabs are URL-backed with `?tab=general|tax-shipping|audit-log`, and the page only fetches the active tab's data so tab content loads when opened.
- 2026-06-21 - Feature 09 initializes the R2 storage wrapper but treats missing R2 env values as a friendly configuration error during logo upload; text-only General settings can still save without configured storage.
- 2026-06-21 - Feature 09 adds settings-specific audit entries for General and Tax/Shipping updates while leaving the broader cross-feature audit logging rollout to Feature 33.
- 2026-06-21 - Feature 09 store name changes now drive visible storefront, dashboard sidebar, auth page, homepage placeholder, search drawer, footer, and password reset email branding; auth branding pages are forced dynamic so Store Settings changes render at request time. Feature 25 later moved root and homepage metadata to Store Settings branding too.
- 2026-06-21 - Feature 09 logo replacement deletes the previous R2 object after the new logo and settings transaction succeed when the previous URL belongs to the configured R2 public URL.
- 2026-06-21 - Feature 10 Dashboard Overview counts current-month revenue only from confirmed sales states: `CONFIRMED`, `PROCESSING`, `SHIPPED`, and `DELIVERED`; pending, cancelled, return-flow, and refunded orders are excluded from the revenue KPI.
- 2026-06-21 - Feature 10 overview widgets are compact read-only snapshot tables inside cards, not full management DataTable surfaces with search, filters, column visibility, or pagination.
- 2026-06-21 - Feature 11 Categories Management uses a collapsible tree instead of a TanStack table because category hierarchy and ordering are the primary management surface. Level 1 and Level 2 branches default open, and drag reorder is sibling-only; parent changes happen through the edit dialog.
- 2026-06-21 - Feature 11 category KPIs stay informational and lightweight: Total Categories, Leaf Categories, Assigned Products, and Empty Categories. They reuse the existing `KpiCard` component rather than introducing analytics charts.
- 2026-06-21 - Feature 12 brand KPIs stay catalog-focused and lightweight: Total Brands, Brands With Products, Assigned Products, and Unused Brands. They appear before the action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-21 - Feature 12 `BrandsTable` uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the same compiler opt-out pattern as the shared table and audit log table.
- 2026-06-21 - Feature 13 product KPIs stay catalog-focused and lightweight: Total Products, Published Products, Draft Products, and Stock Alerts. They appear before the products action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-21 - Feature 13 product publish state is controlled by bottom form actions (`Publish` and `Save as Draft`) instead of an `isPublished` toggle. The form still keeps `isActive` as the storefront visibility control.
- 2026-06-21 - Feature 13 product forms use a dirty-form cancel confirmation before leaving create/edit pages so unsaved product details, variants, and image changes are not lost accidentally.
- 2026-06-21 - Feature 14 inventory KPIs stay operational and lightweight: Total SKUs, Units In Stock, Low Stock SKUs, and Out Of Stock SKUs. They appear before the inventory action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-21 - Feature 14 keeps inventory as inline `ProductVariant.stock` edits only; stock status is derived from `stock` and `lowStockThreshold`, with no separate inventory table or stock-adjustment history model.
- 2026-06-22 - Feature 15 collection KPIs stay catalog-focused and lightweight: Total Collections, Active Collections, Assigned Products, and Empty Collections. They appear before the collections action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-22 - Feature 15 product assignment is limited to active published products from `getPublishedProductsForSelect()` and syncs by replacing `CollectionProduct` rows inside the collection update transaction.
- 2026-06-22 - Feature 16 discounts tabs follow the Feature 09 Settings pattern: `?tab=promotions|coupons` is parsed in the page, tab triggers are Link-backed, promotions appear before coupons, and only the active tab's rows/options/KPIs are fetched before rendering.
- 2026-06-22 - Feature 16 discount KPIs stay lightweight and tab-specific: Promotions show Total Promotions, Active Promotions, Upcoming Promotions, and Scoped Promotions; Coupons show Total Coupons, Active Coupons, Redeemed Uses, and Scoped Coupons.
- 2026-06-22 - Feature 16 dashboard table filters remain local TanStack state even though the top-level tab is URL-backed; dashboard discount tables continue to use `"use no memo"` for React Compiler compatibility.
- 2026-06-22 - Feature 17 order KPIs stay operational and lightweight: Total Orders, Open Orders, Return Requests, and Confirmed Revenue. They appear before the orders action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-22 - Feature 17 keeps order status history schema-free. The detail page renders a derived status timeline from `createdAt`, `updatedAt`, and current `status`, while true mutation audit history remains Feature 33's `AuditLog` responsibility.
- 2026-06-22 - Project verification workflow update: do not run local HTTP smoke tests in this repo because the user verifies routes manually; always run `npm run build` with network approval because `next/font` fetches Google Fonts during production builds.
- 2026-06-22 - Feature 18 customer KPIs stay operational and lightweight: Total Customers, Active Customers, Suspended Customers, and Customer Revenue. They appear before the customers action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-22 - Feature 18 uses the existing `User.isSuspended` field for account suspension and does not require a schema change.
- 2026-06-22 - Feature 18 customer delete is admin-only and blocks customers with order history so existing order records remain intact; admins should suspend those accounts instead.
- 2026-06-22 - Feature 19 review KPIs stay moderation-focused and lightweight: Total Reviews, Pending Reviews, Approved Reviews, and Rejected Reviews. They appear before the reviews action row and reuse `KpiCard` rather than introducing analytics charts.
- 2026-06-22 - Feature 19 keeps review text short in the TanStack table with an 80-character excerpt; the full review body opens in a dialog. Moderation actions are available from both the table actions column and the dialog.
- 2026-06-22 - Feature 19 updates both `Review.status` and `Review.isApproved` during moderation so pending/approved/rejected state stays explicit while approved reviews remain compatible with storefront reads.
- 2026-06-22 - Feature 20 analytics intentionally replaces the original single-page six-chart plan with a detailed workspace: URL-backed `tab` and `timeframe` params, active-tab-only data fetching, tabs for Overview, Products, Categories, Customers, Inventory, Financial, and Custom, and timeframe options from Last 24 Hours through All Time.
- 2026-06-22 - Feature 20 Custom analytics is an unsaved client-side builder over the current timeframe's prepared analytics data. It lets admin/staff choose a metric focus and report filter without adding persisted custom report schema.
- 2026-06-22 - Feature 20 exports are per active tab and timeframe. The export button opens a dropdown for CSV or XLSX; CSV is generated locally and XLSX uses the added `xlsx` dependency via dynamic client import.
- 2026-06-22 - Feature 20 added the shadcn `chart` primitive plus `recharts`, and all analytics charts use `ChartContainer`/`ChartConfig` token colors rather than raw chart colors.
- 2026-06-22 - Feature 21 staff invites use an email-link password setup flow rather than admin-created passwords. The invite action creates an admin/staff user only when Resend is configured, then sends a Better Auth reset-password link; `/reset-password` now has the real password form used by invites and forgot-password.
- 2026-06-22 - Feature 21 uses existing `User.isSuspended` for staff deactivation, and both `proxy.ts` and the dashboard layout block suspended admin/staff from dashboard access. Server actions also prevent self-demotion, self-deactivation, and leaving the system without an active admin.
- 2026-06-22 - Future Management polish: add a proper staff invite ledger so pending invites can be viewed, resent, and rescinded. Rescind should invalidate the invite token if Better Auth exposes a supported mechanism; otherwise it should delete the invited user account so the setup token can no longer resolve to a valid user.
- 2026-06-22 - Feature 22 dashboard profile updates call Better Auth `updateUser` instead of mutating `User` directly so refreshed name/avatar values are written back into the session cookie. Password changes call Better Auth `changePassword` with current request headers and revoke other sessions.
- 2026-06-22 - Feature 22 keeps dashboard email changes out of scope because Better Auth email changes require a separate verified email-change flow.
- 2026-06-22 - Feature 23 homepage uses a dedicated public `home.queries.ts` layer rather than stretching dashboard query DTOs. Homepage product data is always filtered to `isActive: true` and `isPublished: true`, and trending products are derived through `OrderItem.variant -> ProductVariant.product` because order item snapshots do not store product IDs directly.
- 2026-06-22 - Feature 23 chooses the homepage deal automatically: current active promotion first, then current active coupon fallback. Missing product/category/collection images render token-based muted media fallbacks rather than requiring new public assets or image-domain config.
- 2026-06-22 - Feature 24 category browse uses one shared `product.search-params.ts` parser/serializer for shop product grids. Filter updates use nuqs with `shallow: false`, price URL params remain cents, and the UI displays dollar inputs before converting values back to cents.
- 2026-06-22 - Feature 24 keeps the horizontal filter bar minimal per user direction: no bordered wrapper, search/brand/size/color/price controls use transparent backgrounds with transparent borders, the sort select keeps a subtle token background, and active filter pills are the only visible bordered filter elements.
- 2026-06-22 - Feature 24 category metadata must use the Store Settings name via `getStoreBranding()` instead of hardcoding `Wardrobe`; future storefront metadata helpers should accept branding or fetch settings-backed branding before composing titles/descriptions.
- 2026-06-22 - Feature 25 product detail pages keep cart persistence on the existing guest Zustand store until Feature 28 implements the authenticated database cart and merge flow.
- 2026-06-22 - Feature 25 customer review submission is one review per customer/product in application behavior: submitting again edits the existing review and resets it to `PENDING` with `isApproved: false` for moderation.
- 2026-06-22 - Feature 25 root metadata, homepage metadata, and analytics export filenames now use Store Settings branding instead of hardcoded store names; the cart localStorage key was renamed to a generic store key.
- 2026-06-23 - Feature 26 global search uses the navbar search drawer as the single search entry point. The old mobile-only homepage search was removed, while `GlobalSearchInput` now requires a non-empty query, submits to `/search?q=...`, and shows up to 5 active/published product suggestions beneath the input.
- 2026-06-23 - Feature 26 search results use the same clean Feature 24 filter/grid language and URL param names, but the data source is global active/published products rather than category-scoped descendants. `/search` metadata is `noindex`, empty `/search` redirects home, and the search results filter bar hides the local search input without syncing the `q` param.
- 2026-06-23 - Feature 27 collection landing pages are public only for active collections, use Store Settings-backed collection metadata, and show assigned active/published products in the existing storefront product grid without collection-local filters or pagination.
- 2026-06-23 - Feature 28 restores guest add-to-cart on the PDP while keeping wishlist, reviews, account pages, and checkout customer-only. Admin/staff storefront sessions remain view-only and do not read or mutate stale guest cart data.
- 2026-06-23 - Feature 28 keeps the cart panel custom and non-modal. Customer cart state is loaded in the shop layout, held in `ShopShell`, and updated from cart server action return values so the panel and navbar badge stay in sync.
- 2026-06-23 - Feature 28 guest-cart merge runs from a client bridge only after a customer session exists. Invalid, inactive, unpublished, or out-of-stock guest items are skipped during merge, and merged quantities are capped by stock and the cart quantity limit.
- 2026-06-23 - Feature 29 checkout is one customer-only multi-step form at `/checkout`, not separate pages per step. `/checkout/success` is the only additional page after payment submission.
- 2026-06-23 - Feature 29 uses Stripe Checkout Sessions with `ui_mode: "elements"` plus the Payment Element for the custom checkout UI, adding `@stripe/stripe-js` and `@stripe/react-stripe-js`. The order is created as `PENDING`, stock is decremented, and the Stripe webhook confirms the order to `CONFIRMED` before clearing the cart.
- 2026-06-23 - Feature 29 adds shadcn `radio-group` for checkout address and shipping selection instead of hand-rolled radio controls.
- 2026-06-29 - Feature 30 customer account navigation uses shadcn Tabs for both desktop and mobile instead of the originally planned account sidebar, keeping the storefront account area lighter and less noisy.
- 2026-06-29 - Feature 30 keeps wishlist actions product-level because `WishlistItem` stores `Product`, not `ProductVariant`; wishlist cards link to the PDP for size/color selection rather than adding an arbitrary variant to cart.
- 2026-06-29 - Feature 30 customer return requests are limited to delivered orders and move the order to `RETURN_REQUESTED`; dashboard staff/admin remain responsible for return approval or rejection.
- 2026-06-29 - Feature 31 makes the root metadata template own the dynamic Store Settings name suffix, while page metadata helpers return page-specific titles only. This prevents duplicate store names when page and layout metadata merge.
- 2026-06-29 - Feature 31 sitemap generation is backed by a focused SEO query layer that includes existing indexable public routes only: home, categories, active/published product canonical URLs, and active collections. The planned `/deals` route is not listed because no route exists yet.
- 2026-06-29 - Feature 32 sends order confirmation only when an order transitions from `PENDING` to `CONFIRMED` after paid Stripe confirmation, either through the webhook or checkout success sync. This avoids confirming unpaid pending orders.
- 2026-06-29 - Feature 32 treats order lifecycle emails as post-commit side effects: Resend failures are logged with Pino and do not roll back paid checkout sync or dashboard order status changes. Password reset and staff invite flows remain fail-closed because email delivery is the purpose of those actions.
- 2026-06-29 - Feature 32 uses deterministic Resend idempotency keys for transactional sends: `order-confirmation/{orderId}`, `order-shipped/{orderId}`, `return-update/{orderId}/{status}`, and the existing password reset hook key.
- 2026-06-29 - Feature 33 centralizes admin/staff audit writes in `lib/utils/audit.ts`. Audit coverage includes the planned catalog/order/customer/discount/settings/management mutations plus inventory stock adjustments and review moderation; dashboard profile/password self-service stays out of scope.
- 2026-06-29 - Feature 33 preserves the Feature 17 order-history boundary: order detail timelines remain derived from order status and timestamps, while `AuditLog` records capture staff/admin status changes for the Settings audit tab.

---

## Notes

*(Agent appends one note per completed feature — what was built, what files were created or modified, any deviations from the build plan, and verification outcome.)*

- 2026-06-20 - Feature 01 Project Setup: installed approved dependencies, created foundation folders, added global action response types, HTTP errors, logger, action/error handlers, utility helpers, and SEO/JSON-LD stubs. `lib/utils.ts` was replaced with `lib/utils/index.ts` per build instruction. Verification passed: `npx tsc --noEmit`, `npm run lint`, and `npm run build` (build required network access for `next/font` Google Fonts fetch).
- 2026-06-20 - Feature 02 Better Auth Setup: replaced the temporary `lib/auth/auth.ts` with Better Auth credentials + Google OAuth configuration, added `lib/auth/auth-client.ts`, added `app/api/auth/[...all]/route.ts`, created root `proxy.ts` with Next.js 16 `proxy` export and role redirects, and added local env placeholders in ignored `.env.local`. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network access for Google Fonts, `/api/auth/ok` returned `{"ok":true}`, `/api/auth/get-session` returned guest `null`, and `/dashboard` redirected to `/sign-in`.
- 2026-06-20 - Feature 03 Database Schema: added `prisma.config.ts`, replaced the DB placeholder with a real `PrismaClient` + `PrismaPg` singleton in `lib/db/index.ts`, created the full Prisma v7 schema with Better Auth models and Wardrobe domain models, generated the client at `generated/prisma`, and created/applied migration `20260620002836_init`. Verification passed: `npx prisma validate`, `npx prisma migrate status`, `npx prisma generate`, and `npx tsc --noEmit`.
- 2026-06-20 - Feature 04 Seed Script: added reset-first deterministic `prisma/seed.ts` using `faker.seed(42)`, seeded Better Auth-compatible credential accounts, store settings, 10 brands, 56 categories, 8 collections, 80 products, 245 variants, 50 orders, 40 reviews, 5 coupons, 4 promotions, wishlists, and carts. Smoke check confirmed `admin@wardrobe.test` has a credential account, `deals` is not a category, and active coupons/promotions exist. Verification passed: `npx tsx prisma/seed.ts`, `npm run lint`, `npx tsc --noEmit`, and `npm run build` with network access for Google Fonts.
- 2026-06-20 - Feature 05 Root Layout and Providers: added global font definitions, root Nuqs/Theme/Tooltip/Sonner/TopLoader providers, complete Wardrobe semantic Tailwind tokens, Radix shadcn `ThemeToggle`, global error and not-found pages, and initial robots/sitemap metadata routes. Corrected local docs from Base UI `render` examples to Radix `asChild` for this project. Verification passed: `npx tsc --noEmit`, `npm run lint`, and `npm run build` with network access for Google Fonts.
- 2026-06-20 - Feature 06 Auth Pages: added `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` placeholder, and internal `/auth/callback`; created centered auth UI components and React Hook Form/Zod forms wired to Better Auth credentials, Google OAuth, and password reset email requests. Added the minimal Resend/React Email password reset sender required by Better Auth while leaving broader transactional emails for Feature 32. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network access for Google Fonts, local HTTP 200 smoke checks for all auth pages, unauthenticated `/dashboard` proxy redirect, and Better Auth credential sign-in for seeded admin and customer users.
- 2026-06-20 - Feature 07 Shop Layout: moved the placeholder homepage into the `(shop)` route group, added the storefront shell, sticky navbar, desktop category mega-menu, mobile category/account sheet, top search sheet, custom non-modal cart panel, professional footer, guest cart Zustand store, and `getCategoryTree()` query. Added shadcn primitives for `Sheet`, `NavigationMenu`, `Accordion`, `Badge`, `Avatar`, and `ScrollArea`. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network access for Google Fonts, and `git diff --check`.
- 2026-06-20 - Feature 08 Dashboard Layout: added the authenticated `(dashboard)` layout with shadcn Sidebar, sticky breadcrumb header, tooltip-wrapped theme/notifications/avatar/sidebar controls, role-gated admin-only nav items, dashboard user menu, and `getDashboardNotifications()` for low-stock variants, pending orders, and pending reviews. Added an empty `/dashboard` page so the shell is renderable before Feature 10 fills the overview content. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network access for Google Fonts, and `git diff --check`. HTTP smoke tests were intentionally skipped per user instruction.
- 2026-06-21 - Feature 09 Settings Page: added admin-only `/dashboard/settings` with URL-backed lazy tabs for General, Tax & Shipping, and Audit Log; added R2 storage helpers, settings validations, settings queries/actions, settings-specific audit records, shadcn Tabs/Table/Dialog primitives, and a reusable TanStack `DataTable` wrapper. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-21 - Feature 09 Settings Page polish: connected Store Settings name to visible app branding across the shop shell, dashboard sidebar, auth pages, homepage placeholder, search drawer, footer, and password reset email content; added bottom padding inside settings card content before footers; and added old-logo R2 cleanup when a replacement logo is uploaded. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-21 - Feature 09 Settings Page UI polish: replaced the browser-default logo file input with a fixed-width button-style picker and stable truncated filename display. Verification passed: `npx tsc --noEmit`, `npm run lint`, and `git diff --check`.
- 2026-06-21 - Feature 09 Audit Log table fix: explicitly wired global audit search, added a role filter dropdown, added a reset control for active table filters, and opted TanStack table components out of React Compiler memoization so table state changes render visually. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-21 - Feature 10 Dashboard Overview: replaced the placeholder `/dashboard` page with admin/staff KPI cards, recent orders, and low-stock alert widgets backed by real Prisma queries in `lib/db/queries/overview.queries.ts`. Added `KpiCard`, `RecentOrdersWidget`, and `LowStockWidget` under `components/dashboard/overview/`. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-21 - Feature 11 Categories Management: added `/dashboard/categories` with category KPI cards, a searchable collapsible category tree, Level 1 and Level 2 default-open branches, sibling-only drag reorder, create/edit category dialog with image upload and parent selection, and admin-only delete confirmation. Added dashboard category queries, category validations, and category server actions with three-level enforcement, compound slug generation, delete guards, and sibling reorder validation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-21 - Feature 12 Brands Management: added `/dashboard/brands` with brand KPI cards, action row, client-side TanStack brand table, create/edit brand dialog with logo upload preview, and admin-only delete confirmation. Added brand dashboard queries, validations, and server actions with slug uniqueness, R2 logo upload, product-assignment delete guard, and old-logo cleanup on replacement. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network access for Google Fonts, and `git diff --check`.
- 2026-06-21 - Feature 13 Products Management: added `/dashboard/products`, `/dashboard/products/new`, and `/dashboard/products/[id]` with product KPI cards, action row, client-side TanStack products table, product filters, row actions, admin-only delete confirmation, full-page create/edit form, variant manager, multi-image R2 upload, image ordering/removal, publish/draft footer buttons, and cancel confirmation for unsaved changes. Added product dashboard queries, validations, and server actions with slug/SKU uniqueness, variant ownership checks, R2 image cleanup, protected delete guards, and active-state toggling. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-21 - Feature 14 Inventory Management: added `/dashboard/inventory` with inventory KPI cards, a client-side TanStack SKU table, stock status/brand/category filters, semantic stock badges, and inline stock adjustment that saves on blur or Enter and cancels on Escape. Added inventory dashboard queries, validation, and server action with admin/staff role checks and route revalidation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-22 - Feature 15 Collections Management: added `/dashboard/collections` with collection KPI cards, action row, client-side TanStack collections table, active/inactive filter, create/edit dialog with R2 cover upload and searchable product assignment, status badges, and admin-only delete confirmation. Added collection dashboard queries, validations, and server actions with slug uniqueness, active/published product assignment validation, `CollectionProduct` sync, cover image cleanup, and route revalidation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-22 - Feature 16 Discounts and Coupons: added `/dashboard/discounts` with URL-backed lazy tabs ordered Promotions then Coupons, tab-specific KPI cards before each action row, client-side TanStack tables for promotions and coupons, create/edit/delete dialogs, semantic discount/status badges, collection-scoped coupon assignment, and promotion scope assignment across categories, brands, products, and collections. Added discount dashboard queries, validations, and server actions with code uniqueness checks, value conversion for percentage vs fixed amount discounts, junction-table sync, and route/deals revalidation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- 2026-06-22 - Feature 17 Orders Management: added `/dashboard/orders` with order KPI cards, action row, client-side TanStack order table, status/date filters, semantic order status badges, and row View actions. Added `/dashboard/orders/[id]` with customer, address, fulfillment, line-item, totals, payment, derived timeline, and role-scoped status action sections. Added order dashboard queries, validations, and server actions with server-side transition guards, admin-only force cancel, return approval/rejection, and route revalidation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 18 Customers Management: added `/dashboard/customers` with customer KPI cards, action row, client-side TanStack customer table, active/suspended filter, customer status badges, and row View/admin actions. Added `/dashboard/customers/[id]` with profile, activity, account actions, recent orders, and saved addresses sections. Added customer dashboard queries, validation, and server actions with admin-only suspend/reactivate/delete, delete blocked for customers with order history, and route revalidation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 19 Reviews Moderation: added `/dashboard/reviews` with review KPI cards, action row, client-side TanStack reviews table, status/rating filters, semantic review status badges, row actions, and a full-body review dialog with approve/reject/delete controls. Added review dashboard queries, validation, and server actions with admin/staff role checks, `Review.status` plus `isApproved` sync, delete support, and route revalidation. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 20 Analytics Page: added `/dashboard/analytics` with URL-backed tabs and timeframe filtering, detailed tab-specific analytics for Overview, Products, Categories, Customers, Inventory, Financial, and Custom, shadcn/Recharts chart cards, metric cards, detail tables, an unsaved custom analytics builder, and CSV/XLSX export for the selected tab. Added `lib/utils/analytics.ts`, `lib/db/queries/analytics.queries.ts`, analytics UI components, shadcn `components/ui/chart.tsx`, and dependencies `recharts` and `xlsx`.
- 2026-06-22 - Feature 21 Management Page: added admin-only `/dashboard/management` with management KPI cards, invite staff dialog, role edit dialog, client-side TanStack staff table, role/status filters, semantic role/status badges, and deactivate/reactivate actions. Added `lib/db/queries/management.queries.ts`, `lib/db/actions/management.action.ts`, `lib/db/actions/password.action.ts`, `lib/validations/management.validation.ts`, and a working `/reset-password` form for invite/password-reset completion. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 22 Dashboard Profile: added `/dashboard/profile` for admin/staff users with editable dashboard name/avatar, read-only email, account summary, and password change form. Added `components/dashboard/profile/profile-form.tsx`, `components/dashboard/profile/password-form.tsx`, `lib/db/queries/profile.queries.ts`, `lib/db/actions/profile.action.ts`, and `lib/validations/profile.validation.ts`. Profile updates upload avatars to R2, store the URL on `User.image`, clean up replaced R2 avatars after successful save, and refresh Better Auth session user data through `auth.api.updateUser`; password changes use `auth.api.changePassword`. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 23 Homepage: replaced the placeholder `/` page with a real-data storefront homepage including mobile search, latest deal banner, trending products, popular categories, featured collections, featured products, editorial video placeholder, new arrivals, and guest-only member CTA. Added `lib/db/queries/home.queries.ts` plus `components/shop/home/` components for the section stack. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 24 Category Browse Pages: added `/[categorySlug]` storefront category browsing for all category levels with breadcrumb metadata, URL-backed nuqs filters, category-scoped filter options, active filter pills, server-side active/published product querying, responsive product grid cards, stock badges, and pagination links. Added `lib/search-params/product.search-params.ts`, public category/product query helpers, and `components/shop/category/` components. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-22 - Feature 25 Product Detail Page: added `/[categorySlug]/[productSlug]` with Store Settings-backed product metadata, JSON-LD, breadcrumbs, image gallery, variant picker, stock-aware add-to-cart, wishlist toggle, description/details/reviews tabs, approved reviews, and customer review submit/edit flow. Added product detail query/customer state, approved review query, wishlist action, review submit action, and `components/shop/product/` components. Also removed hardcoded store branding from root/home metadata, analytics export filenames, and the cart persistence key.
- 2026-06-23 - Feature 26 Search Page: added `/search` with Store Settings-backed noindex metadata, empty-query redirect to `/`, global active/published product search, global refinement filters without a local search input, Feature 24 `FilterBar`/`ProductGrid` reuse, search-specific empty states, and pagination. Added reusable `GlobalSearchInput` for the search drawer with 5 product suggestions beneath the input, disabled empty search submission, closes the drawer after valid submit, removed the mobile homepage search, and preserved the root metadata title fix that prevents duplicated branding.
- 2026-06-23 - Feature 27 Collections Landing Page: added `/collections/[slug]` with Store Settings-backed metadata, active-collection 404 behavior, a cover image banner with collection name overlay, description and product count copy, and the existing storefront product grid for assigned active/published products. Added `getPublicCollectionBySlug()` and implemented `buildCollectionMetadata()`. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-23 - Feature 28 Cart Full Implementation: added `lib/db/queries/cart.queries.ts`, `lib/db/actions/cart.action.ts`, and `lib/validations/cart.validation.ts` for authenticated customer cart reads/mutations and guest-cart merge. Added `components/shop/cart/cart-initializer.tsx`, wired the shop layout/shell/navbar/cart panel to guest vs customer cart sources, restored guest add-to-cart on PDP, and kept admin/staff storefront cart access view-only. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.
- 2026-06-23 - Feature 29 Checkout: added customer-only `/checkout` as a single multi-step form for address, shipping, and review/payment, plus `/checkout/success`; added checkout query/action/validation layers, Stripe helper, Stripe webhook handler, Payment Element UI, shadcn radio-group, and Stripe browser dependencies. The checkout action validates stock, snapshots address/items, creates a pending order, decrements stock, and returns a Checkout Session client secret for confirmation; the webhook clears the authenticated cart after paid confirmation.
- 2026-06-29 - Feature 30 Customer Account Pages: added customer-only `/account` tabs layout and pages for profile, orders, order detail, addresses, wishlist, and reviews. Added `lib/db/queries/account.queries.ts`, `lib/db/actions/account.action.ts`, `lib/validations/account.validation.ts`, and `components/shop/account/` components. Profile updates use Better Auth `updateUser`, addresses support CRUD/defaulting, delivered order detail supports return requests, wishlist removal stays inline while add-to-cart hands off to the PDP, and review history links back to products for edits.
- 2026-06-29 - Feature 31 SEO Implementation: refactored root metadata to use dynamic Store Settings branding with a title template, removed page-level store-name suffixes from SEO helpers, added noindex metadata to account and checkout surfaces, escaped JSON-LD serialization, added `lib/db/queries/seo.queries.ts`, and replaced the placeholder sitemap with category/product/collection entries plus shared base URL handling for sitemap and robots.
- 2026-06-29 - Feature 32 Email Notifications: added `lib/email/order-notifications.tsx`, order confirmation/shipped/return-update React Email templates, and accessibility refinements to the password reset template. Checkout payment confirmation now sends order confirmations after the order becomes `CONFIRMED`; dashboard status changes send shipped and return update emails after successful transitions. Resend sends use `sendEmail()` with idempotency keys, order lifecycle email failures are logged without blocking the completed order mutation, and local email config now includes the Resend test sender.
- 2026-06-29 - Feature 33 Audit Logging: added `lib/utils/audit.ts` and wired append-only `AuditLog` records into admin/staff mutations for products, categories, brands, collections, orders, customers, discounts, settings, management, inventory stock adjustments, and review moderation. Existing Settings audit tab now receives cross-feature entries with compact changed-field before/after JSON snapshots. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check` with expected CRLF warnings only.
- 2026-06-29 - Feature 34 Responsive and Error Audit: fixed the shop desktop navbar collision by using a compact menu between `lg` and 1349px that shows only the first 3 dynamic categories and omits Deals, while 1350px+ keeps the full Deals + categories menu and mobile/tablet keeps the hamburger sidebar. Tightened shared dashboard table toolbar/pagination wrapping, mobile dialog scroll constraints, shop mobile sidebar signed-in staff/admin links, checkout pending navigation, generic unexpected server-action error copy, and missing pointer cursor states. Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check` with expected CRLF warnings only.
- 2026-06-29 - Deals page: added public `/deals` with Store Settings-backed metadata and a simple stack of active promotion/coupon banners, reusing the homepage `DealBanner` component instead of adding a product grid or filter surface. Active deals are enabled, date-valid, and under usage limits where a limit exists.
