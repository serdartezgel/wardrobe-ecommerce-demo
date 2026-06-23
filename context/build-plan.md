# Build Plan

## Core Principle

UI and logic built together against seed data — no mock data phase. Every feature is fully wired before moving to the next. Each feature must be visible and testable immediately after implementation. No invisible backend phases.

---

## Phase 1 — Foundation

### 01 — Project Setup

Install all dependencies and create the full project infrastructure.

**Logic:**

- Install all approved dependencies not already present from `code-standards.md`:
  - `prisma @prisma/adapter-pg pg` — ORM and PostgreSQL driver
  - `better-auth` — authentication
  - `react-hook-form @hookform/resolvers zod` — forms and validation
  - `@tanstack/react-table` — dashboard tables
  - `nuqs` — URL search params (shop pages only)
  - `next-themes` — dark/light/system theming
  - `zustand` — guest cart state
  - `@aws-sdk/client-s3 @aws-sdk/s3-request-presigner` — Cloudflare R2 storage
  - `resend @react-email/components` — transactional email
  - `stripe` — test-mode payments
  - `pino pino-pretty` — server-side logging
  - `nextjs-toploader` — page transition bar
  - `dotenv` — env loading for `prisma.config.ts`
  - `@faker-js/faker tsx` — seed script
- Create full folder structure from `architecture.md`:
  - `app/` `components/ui/` `components/shared/` `components/dashboard/` `components/shop/`
  - `lib/auth/` `lib/db/queries/` `lib/db/actions/` `lib/validations/`
  - `lib/handlers/` `lib/config/` `lib/stores/` `lib/storage/` `lib/email/templates/` `lib/stripe/` `lib/seo/` `lib/utils/` `lib/search-params/`
  - `types/` `prisma/`
- Create `types/index.d.ts` — `ActionResponse<T>` and `ErrorResponse` global types from `code-standards.md`
- Create `lib/config/http-errors.ts` — all HTTP error classes from `code-standards.md`
- Create `lib/config/logger.ts` — Pino logger with pino-pretty in dev from `code-standards.md`
- Create `lib/handlers/action.ts` — `action()` handler exact code from `code-standards.md`
- Create `lib/handlers/error.ts` — `handleError()` exact code from `code-standards.md`
- Create `lib/utils/index.ts` — `cn()` re-export
- Create `lib/utils/format.ts` — `formatCents()`, date formatter, string truncation
- Create `lib/utils/url.ts` — slug builder, compound category slug helpers
- Create `lib/seo/metadata.ts` — empty stubs: `buildProductMetadata`, `buildCategoryMetadata`, `buildCollectionMetadata`
- Create `lib/seo/jsonld.ts` — empty stub: `buildProductJsonLd`
- Verify dev server runs without TypeScript errors

---

### 02 — Better Auth Setup

Authentication server and client with role-based proxy protection.

**Logic:**

- Create `lib/auth/auth.ts` — Better Auth server instance: credentials + Google OAuth, `role` additional field (default `"customer"`, `input: false`), 7-day session, cookie cache. Export `auth`, `Session`, `User`, `Role`, `getSession`, `requireAuth`, `requireRole` — exact code from `library-docs.md`
- Create `lib/auth/auth-client.ts` — `createAuthClient` browser instance with `NEXT_PUBLIC_APP_URL`
- Create `app/api/auth/[...all]/route.ts` — `toNextJsHandler(auth)` catch-all
- Create `proxy.ts` at project root — exact code from `architecture.md`:
  - Unauthenticated + `/account/*` → redirect `/sign-in?callbackUrl=<path+search>`
  - Unauthenticated + `/dashboard/*` → redirect `/sign-in`
  - Customer role + `/dashboard/*` → redirect `/`
  - Non-admin + `/dashboard/settings` or `/dashboard/management` → redirect `/dashboard`
  - Authenticated + auth pages → redirect `/dashboard` (admin/staff) or `/` (customer)
- Add `.env.local` with `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- Verify `GET /api/auth/session` returns valid JSON
- Verify navigating to `/dashboard` without session redirects to `/sign-in`

---

### 03 — Database Schema

Complete Prisma schema for all entities built on top of Better Auth tables.

**Logic:**

- Create `prisma.config.ts` at project root — `DATABASE_URL` from env, schema path
- Create `lib/db/index.ts` — Prisma client singleton with `PrismaPg` adapter — exact code from `library-docs.md`
- Create `prisma/schema.prisma` with all models in dependency order:
  - Better Auth tables — `User` (with `role: String` default `"customer"`), `Session`, `Account`, `Verification`
  - `StoreSettings` — singleton: `name`, `logoUrl`, `contactEmail`, `taxRateBps Int`, `shippingTiersJson String @db.Text`
  - `Category` — self-referential `parentId`, `slug` unique, `level Int` (1/2/3), `imageUrl`, `displayOrder Int`
  - `Brand` — `name`, `slug` unique, `logoUrl`
  - `Collection` — `name`, `slug` unique, `description`, `coverImageUrl`, `isActive Boolean @default(true)`
  - `Product` — `categoryId`, `brandId`, `slug` unique, `isActive Boolean @default(true)`, `isPublished Boolean @default(false)`, `isFeatured Boolean @default(false)`
  - `ProductVariant` — `productId`, `sku` unique, `size`, `color`, `stock Int @default(0)`, `lowStockThreshold Int @default(5)`, `priceCents Int`
  - `ProductImage` — `productId`, `url`, `displayOrder Int`
  - `CollectionProduct` — junction: `collectionId`, `productId`, `@@unique([collectionId, productId])`
  - `Cart` + `CartItem` — authenticated users only; guest cart is Zustand + localStorage
  - `Wishlist` + `WishlistItem`
  - `Address` — `userId`, `isDefault Boolean @default(false)`, line1, line2, city, state, postalCode, country
  - `Order` — `userId`, `status OrderStatus`, `addressSnapshot String @db.Text` (JSON), `paymentIntentId String?`, `shippingCents Int`, `taxCents Int`, `subtotalCents Int`
  - `OrderStatus` enum — `PENDING CONFIRMED PROCESSING SHIPPED DELIVERED CANCELLED RETURN_REQUESTED RETURN_APPROVED RETURN_REJECTED REFUNDED`
  - `OrderItem` — snapshot: `productName`, `variantLabel`, `priceCents`, `quantity`, `imageUrl`
  - `Review` — `productId`, `userId`, `rating Int`, `body String`, `isApproved Boolean @default(false)`
  - `Coupon` — `code` unique, `type DiscountType`, `valueCents Int`, `minPurchaseCents Int?`, `maxDiscountCents Int?`, `usageLimit Int?`, `usageCount Int @default(0)`, `validFrom DateTime`, `validUntil DateTime`, `isActive Boolean @default(true)`
  - `DiscountType` enum — `PERCENTAGE FIXED_AMOUNT`
  - `CollectionCoupon` — junction: `collectionId`, `couponId`
  - `Promotion` — `name`, `code String? @unique`, `type PromotionType`, `discountType DiscountType?`, `discountValueCents Int?`, `minPurchaseCents Int?`, `maxDiscountCents Int?`, `usageLimit Int?`, `usageCount Int @default(0)`, `validFrom DateTime`, `validUntil DateTime`, `isActive Boolean @default(true)`, `applyToAllProducts Boolean @default(false)`, `excludeSaleItems Boolean @default(false)`
  - `PromotionType` enum — `PRODUCT_DISCOUNT FREE_SHIPPING CART_DISCOUNT`
  - `PromotionCategory` `PromotionBrand` `PromotionProduct` `PromotionCollection` — junction tables
  - `AuditLog` — `actorId`, `actorRole`, `action`, `entityType`, `entityId`, `beforeJson String? @db.Text`, `afterJson String? @db.Text`, `createdAt DateTime @default(now())`
- Run `npx prisma generate`
- Run `npx prisma migrate dev --name init`
- Verify all tables visible in `npx prisma studio`

---

### 04 — Seed Script

Faker.js seed script generating realistic data for all entities.

**Logic:**

- Create `prisma/seed.ts` — always `faker.seed(42)` at top for reproducibility
- Seed in dependency order:
  1. `StoreSettings` — name "Wardrobe", `taxRateBps` 800 (8%), `shippingTiersJson`: Standard $5.99 / free over $75, Express $14.99
  2. 10 `Brand` records
  3. `Category` tree — 5 Level 1 (Men, Women, Kids, Sports, Deals), 3–4 Level 2 per parent, 2–3 Level 3 per Level 2. Compound slugs: `men`, `men-tops`, `men-tops-shirts`
  4. 8 `Collection` records
  5. 1 admin + 2 staff users — `admin@wardrobe.test`, `staff1@wardrobe.test`, `staff2@wardrobe.test`, all password `Password123!`
  6. 30 customer `User` records
  7. `Address` — 1–2 per customer, one marked default
  8. 80 `Product` records across leaf categories and brands. Mix of `isActive`/`isPublished` states. 10 `isFeatured: true`.
  9. 2–4 `ProductVariant` per product — size/color combos, some stock below `lowStockThreshold`
  10. 2–3 `ProductImage` per product — placeholder URLs
  11. `CollectionProduct` — 6–12 products per collection
  12. 50 `Order` records across all `OrderStatus` values with `OrderItem` snapshots and address snapshots
  13. 40 `Review` records — mix of `isApproved: true` and `false`
  14. 5 `Coupon` records (mix of types, some expired)
  15. 4 `Promotion` records (one per `PromotionType`)
  16. `Wishlist` + `WishlistItem` — one per customer, 2–5 items
  17. `Cart` + `CartItem` — 5 authenticated customer carts
- Always `Promise.all` for batch creates — never `await` in a loop
- Run `npx tsx prisma/seed.ts` and verify record counts

---

## Phase 2 — Layout & Shell

### 05 — Root Layout and Providers

Root layout, global styles, fonts, and all app-wide providers.

**UI:**

- Noto Serif (`font-heading`) and Inter (`font-sans`) applied globally
- `NextTopLoader` progress bar visible at top on navigation
- `ThemeToggle` switches light / dark / system correctly
- Sonner toasts render bottom-right with `richColors`
- `/error` shows friendly boundary with retry button
- Unmatched routes show 404 page with link to `/`

**Logic:**

- Update `app/globals.css` — complete token definition from `ui-tokens.md`: shadcn `:root`/`.dark` blocks + all `@theme` semantic tokens
- Create `app/fonts.ts` — `Inter` and `Noto_Serif` via `next/font/google` with CSS variables
- Update `app/layout.tsx` — font variables on `<body>`, `suppressHydrationWarning` on `<html>`, `NuqsAdapter` outermost, `ThemeProvider` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`), `NextTopLoader` (`color="var(--primary)"`, `showSpinner={false}`, `height={2}`), `Toaster` (`richColors`, `position="bottom-right"`)
- Create `components/shared/theme-toggle.tsx` — exact `ThemeToggle` from `library-docs.md` using `useSyncExternalStore`
- Create `app/error.tsx` — global error boundary, friendly message, retry button
- Create `app/not-found.tsx` — 404 page linking to `/`
- Create stub `app/robots.ts` and `app/sitemap.ts` (implemented in Feature 31)

---

### 06 — Auth Pages

Sign-in, sign-up, and forgot-password with credentials and Google OAuth.

**UI:**

- `/sign-in` — email + password fields, Google OAuth button, link to sign-up. Error shown inline.
- `/sign-up` — name, email, password fields, Google OAuth button, link to sign-in
- `/forgot-password` — email field, submit triggers reset email, success message replaces form

**Logic:**

- Create `app/(auth)/sign-in/page.tsx` + `components/shop/auth/sign-in-form.tsx` — `Controller` + `Field`/`FieldLabel`/`FieldError` pattern from `library-docs.md`. On success: admin/staff → `/dashboard`, customer → `callbackUrl` or `/`
- Create `app/(auth)/sign-up/page.tsx` + `components/shop/auth/sign-up-form.tsx` — `authClient.signUp.email()`, role defaults to `"customer"` server-side. On success → `callbackUrl` or `/`
- Create `app/(auth)/forgot-password/page.tsx` + `components/shop/auth/forgot-password-form.tsx` — `authClient.forgetPassword()`
- Verify `admin@wardrobe.test` / `Password123!` redirects to `/dashboard`
- Verify seeded customer redirects to `/`
- Verify unauthenticated `/dashboard` redirects to `/sign-in`

---

### 07 — Shop Layout

Full storefront shell: navbar, mobile sidebar, search drawer, cart drawer, footer, and guest cart store.

**UI:**

- Three-zone top navbar (`h-16`, `sticky top-0 z-50`, `border-b border-border`):
  - Left — desktop: shadcn `NavigationMenu` mega-menu ("Deals" static first, dynamic categories 3 levels); mobile: hamburger icon button
  - Centre — logo, `absolute left-1/2 -translate-x-1/2`, links to `/`
  - Right — search icon (opens top drawer), theme toggle (desktop only), user dropdown (guest: Sign In / Create Account; customer: Profile/Orders/Wishlist/Sign Out), cart icon with count badge
- Hamburger opens left `Sheet` — category accordion, account links, theme toggle
- Search icon opens full-width top-sliding drawer with auto-focus input, submits to `/search?q=...`
- Cart icon opens a custom non-modal cart panel below the sticky navbar — line items with image, name, variant, qty stepper, remove. Subtotal, Checkout CTA. The storefront remains usable while open.
- Footer — brand tagline, Help/About/Policies placeholder nav links, newsletter signup fields, and icon row

**Logic:**

- Create `app/(shop)/layout.tsx`
- Create `components/shop/layout/navbar.tsx` — three-zone layout
- Create `components/shop/layout/category-menu.tsx` — shadcn `NavigationMenu`, categories fetched server-side, "Deals" always first
- Create `components/shop/layout/mobile-sidebar.tsx` — shadcn `Sheet` left, shadcn `Accordion` per top-level category
- Create `components/shop/layout/search-drawer.tsx` — top panel, auto-focus `Input`, submits to `/search?q=...`
- Create `components/shop/layout/cart-panel.tsx` — guest reads `useCartItems()`; authenticated DB cart and guest merge remain Feature 28
- Create `components/shop/layout/footer.tsx`
- Create `lib/stores/cart-store.ts` — exact Zustand v5 `persist` + `useShallow` pattern from `library-docs.md`
- Create `lib/db/queries/category.queries.ts` — `getCategoryTree()` for navbar

---

### 08 — Dashboard Layout

Admin and staff shell: collapsible sidebar, breadcrumb header, notifications.

**UI:**

- Left sidebar: `w-64` expanded / `w-16` icon-only on desktop / `Sheet` drawer on mobile
- Active item: `bg-sidebar-primary text-sidebar-primary-foreground`. Hover: `bg-sidebar-accent text-sidebar-accent-foreground`.
- Management and Settings — conditionally rendered for admin only (never CSS-hidden)
- Header (`h-14`, `sticky top-0 z-40`): shadcn `Breadcrumb` left; right → theme toggle, notifications bell dropdown, user avatar dropdown (View Store, Profile `/dashboard/profile`, Sign Out)
- Notifications dropdown: low-stock count, unconfirmed orders count, pending reviews count. Empty: "No new notifications."

**Logic:**

- Create `app/(dashboard)/layout.tsx` — `requireAuth()`, role passed to sidebar
- Create `components/dashboard/layout/sidebar.tsx` — shadcn collapsible `Sidebar`, role prop drives item rendering
- Create `components/dashboard/layout/sidebar-nav.tsx` — nav items: icon, label, href, optional `adminOnly` flag
- Create `components/dashboard/layout/header.tsx` — shadcn `Breadcrumb`, notification and avatar dropdowns
- Create `lib/db/queries/notifications.queries.ts` — `getDashboardNotifications()`: low-stock variant count, unconfirmed order count, pending review count
- Verify staff: Management and Settings absent. Admin: all items present.

---

## Phase 3 — Settings & Config

### 09 — Settings Page

Admin-only store config: general, tax and shipping, and audit log viewer. Initialises R2 storage used across the rest of the build.

**UI:**

- Three tabs: General, Tax & Shipping, Audit Log
- **General** — store name input, logo upload with image preview (R2), contact email, Save button
- **Tax & Shipping** — tax rate `%` input; shipping tiers table (name, fee, free-over threshold) with add / edit row / delete row; Save button
- **Audit Log** — read-only table: actor name + role badge, action, entity type, entity ID, timestamp. Row expand shows before/after JSON.

**Logic:**

- Create `app/(dashboard)/dashboard/settings/page.tsx` — `requireRole(session, "admin")`
- Create `lib/storage/r2.ts` — `uploadToR2`, `deleteFromR2`, `getPresignedUrl` — exact code from `library-docs.md`
- Add R2 env vars to `.env.local`: `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`
- Create `lib/db/queries/settings.queries.ts` — `getStoreSettings()`, `getAuditLogs(params)`
- Create `lib/db/actions/settings.action.ts` — `updateGeneralSettings()` (uploads logo to R2, stores URL), `updateTaxShipping()` (serialises tiers to JSON string)
- Create `lib/validations/settings.validation.ts`
- Create `components/dashboard/settings/` — `GeneralSettingsForm`, `TaxShippingForm`, `ShippingTierRow`, `AuditLogTable`
- Verify non-admin redirected to `/dashboard`
- Verify logo upload stores URL and preview renders

---

## Phase 4 — Dashboard Overview

### 10 — Dashboard Overview

KPI summary cards, recent orders widget, and low-stock alerts widget.

**UI:**

- 4 KPI cards: Total Revenue (current month, `formatCents`), Total Orders (current month), Active Products, Registered Customers
- Recent Orders widget table: order ID (truncated), customer name, date, status badge (`--color-order-*` tokens), total
- Low-Stock Alerts widget table: product name, SKU, size, color, current stock, threshold

**Logic:**

- Create `app/(dashboard)/dashboard/page.tsx`
- Create `lib/db/queries/overview.queries.ts` — `getDashboardKpis()`, `getRecentOrders()`, `getLowStockVariants()`
- Create `components/dashboard/overview/` — `KpiCard`, `RecentOrdersWidget`, `LowStockWidget`
- All queries in `Promise.all` — single server round trip

---

## Phase 5 — Catalog Management

### 11 — Categories Management

Category tree CRUD with 3-level enforcement and compound slug generation.

**UI:**

- KPI row before actions: Total Categories, Leaf Categories, Assigned Products, Empty Categories
- Action row: "Add Category" button
- Controls row: tree search, "Open Levels 1-2", "Collapse All"
- Collapsible category tree, not a table: Level 1 and Level 2 branches default open, Level 3 visible by default beneath them
- Drag reorder by handle is sibling-only: categories can reorder within the same parent, never change parent through drag and drop
- Tree node content: name, slug, level badge, parent name, product count, children count, optional image, actions (edit, delete — admin only)
- Create/edit dialog `sm:max-w-lg`: name, slug (auto-generated, editable), parent category select (Level 1 and Level 2 only), image upload
- Delete shows error toast if category has children or assigned products

**Logic:**

- Create `app/(dashboard)/dashboard/categories/page.tsx`
- Add dashboard category queries to `lib/db/queries/category.queries.ts` — nested tree, parent options, and KPI counts
- Create `lib/db/actions/category.action.ts` — `createCategory()`, `updateCategory()`, `deleteCategory()` (admin only, blocked if has children/products), `reorderCategories()`
- Create `lib/validations/category.validation.ts`
- Slug auto-built: prepend parent slug for Level 2+ (`men` + `tops` → `men-tops`)
- Level 3 nodes excluded from parent select — would create Level 4
- `reorderCategories()` validates that all submitted IDs belong to the same parent and updates only sibling `displayOrder`

---

### 12 — Brands Management

Brand CRUD with logo upload.

**UI:**

- Action row: "Add Brand" button
- Controls row: search, column visibility
- TanStack table: logo thumbnail, name, slug, product count, created date, actions (edit, delete — admin only)
- Create/edit dialog `sm:max-w-lg`: name, slug (auto-generated), logo upload with preview

**Logic:**

- Create `app/(dashboard)/dashboard/brands/page.tsx`
- Create `lib/db/queries/brand.queries.ts` — `getBrands()` with product counts
- Create `lib/db/actions/brand.action.ts` — `createBrand()`, `updateBrand()`, `deleteBrand()` (admin only)
- Create `lib/validations/brand.validation.ts`
- Logo upload via `uploadToR2`, same pattern as Settings

---

### 13 — Products Management

Product list, full-page create/edit forms, variant manager, and multi-image R2 upload.

**UI:**

- Action row: "Add Product" button → `/dashboard/products/new`
- Controls row: search, brand filter, category filter, `isActive` filter, `isPublished` filter, column visibility
- TanStack table: image thumbnail, name, brand, category slug, `isActive` badge, `isPublished` badge, variant count, price range, actions (edit → `/dashboard/products/[id]`, delete — admin only)
- **Create/Edit full-page form** (not dialog):
  - Basic Info: name, slug (auto from name), description textarea, brand select, leaf-category select
  - Status: `isActive` toggle, `isPublished` toggle, `isFeatured` toggle
  - Images: multi-file upload to R2, thumbnail strip, drag-to-reorder, remove button per image
  - Variants: existing variants table + "Add Variant" row — SKU, size, color, price (shown as dollars, stored as cents), stock, `lowStockThreshold`

**Logic:**

- Create `app/(dashboard)/dashboard/products/page.tsx`
- Create `app/(dashboard)/dashboard/products/new/page.tsx`
- Create `app/(dashboard)/dashboard/products/[id]/page.tsx`
- Create `lib/db/queries/product.queries.ts` — `getProducts(role, userId)` full array for TanStack; `getProductById(id)` with variants and images
- Create `lib/db/actions/product.action.ts` — `createProduct()`, `updateProduct()`, `deleteProduct()` (admin only), `toggleProductActive()`, `addVariant()`, `updateVariant()`, `deleteVariant()`, `reorderProductImages()`
- Create `lib/validations/product.validation.ts`
- Image upload: parallel `uploadToR2` calls → store URLs with `displayOrder`
- `deleteProduct`: delete R2 images via `deleteFromR2` before removing DB records

---

### 14 — Inventory Management

SKU-level stock view with inline adjustment.

**UI:**

- Controls row: search, stock status column filter (in stock / low stock / out of stock), column visibility
- TanStack table: product name, SKU, size, color, stock count (click → inline number input → blur/Enter saves), `lowStockThreshold`, stock status badge (`--color-stock-*` tokens), last updated
- Inline edit only — no dialog

**Logic:**

- Create `app/(dashboard)/dashboard/inventory/page.tsx`
- Create `lib/db/queries/inventory.queries.ts` — `getInventory(role, userId)` all variants with product info
- Create `lib/db/actions/inventory.action.ts` — `adjustStock(variantId, newStock)`
- Create `lib/validations/inventory.validation.ts`
- Stock status derived in component: `stock === 0` → out, `stock <= lowStockThreshold` → low, else → in

---

### 15 — Collections Management

Collection CRUD with curated product assignment.

**UI:**

- Action row: "Add Collection" button
- Controls row: search, `isActive` filter, column visibility
- TanStack table: cover thumbnail, name, slug, product count, `isActive` badge, actions (edit, delete — admin only)
- Create/edit dialog `sm:max-w-2xl`: name, slug, description, cover image upload (R2), `isActive` toggle, searchable product multi-select (image + name per row)

**Logic:**

- Create `app/(dashboard)/dashboard/collections/page.tsx`
- Add `getCollections()` with counts and `getPublishedProductsForSelect()` to `lib/db/queries/collection.queries.ts`
- Create `lib/db/actions/collection.action.ts` — `createCollection()`, `updateCollection()` (syncs `CollectionProduct`), `deleteCollection()` (admin only)
- Create `lib/validations/collection.validation.ts`

---

## Phase 6 — Transactions & Moderation

### 16 — Discounts and Coupons

Two-tab page: code-based Coupons and automatic Promotions.

**UI:**

- Two tabs: **Coupons** and **Promotions**
- **Coupons tab:** action row "Add Coupon"; controls: search, type filter, `isActive` filter, column visibility; TanStack table: code, type badge, value, min purchase, usage/limit, valid dates, `isActive` badge, actions; create/edit dialog `sm:max-w-lg`: code, type radio (PERCENTAGE/FIXED_AMOUNT), value, min purchase, max discount cap, usage limit, valid from/until, `isActive`, optional collection scoping multi-select
- **Promotions tab:** action row "Add Promotion"; controls: search, type filter, `isActive` filter, column visibility; TanStack table: name, optional code, type badge, discount summary, scope, usage/limit, valid dates, `isActive` badge, actions; create/edit dialog `sm:max-w-2xl`: name, optional code, type select (PRODUCT_DISCOUNT/FREE_SHIPPING/CART_DISCOUNT), discount type + value, min purchase, max discount, usage limit, valid from/until, `isActive`, `applyToAllProducts`, `excludeSaleItems`, scope multi-selects (categories, brands, products, collections)

**Logic:**

- Create `app/(dashboard)/dashboard/discounts/page.tsx`
- Create `lib/db/queries/discount.queries.ts` — `getCoupons()`, `getPromotions()`
- Create `lib/db/actions/discount.action.ts` — `createCoupon()`, `updateCoupon()`, `deleteCoupon()`, `createPromotion()`, `updatePromotion()` (syncs all four junction tables), `deletePromotion()`
- Create `lib/validations/discount.validation.ts`

---

### 17 — Orders Management

Order list and detail with role-scoped status transitions and return handling.

**UI:**

- Action row: description "Manage and track all store orders"
- Controls row: search, status filter, date range filter, column visibility
- TanStack table: order ID (truncated), customer name, date, status badge (`--color-order-*` tokens), item count, total, "View" link
- **Order detail page:**
  - Header: order ID, date, status badge, Stripe checkout reference
  - Customer card: name, email
  - Address snapshot card: full formatted address
  - Line items table: image thumbnail, product name, variant label, unit price, qty, line total
  - Totals row: subtotal + shipping + tax = total
  - Status timeline: ordered steps with timestamps
  - Action buttons (role-scoped): staff/admin → valid next-state transition buttons; admin only → "Force Cancel"; if `RETURN_REQUESTED` → "Approve Return" + "Reject Return"

**Logic:**

- Create `app/(dashboard)/dashboard/orders/page.tsx`
- Create `app/(dashboard)/dashboard/orders/[id]/page.tsx`
- Create `lib/db/queries/order.queries.ts` — `getOrders(role, userId)` full array; `getOrderById(id)` with items and user
- Create `lib/db/actions/order.action.ts` — `updateOrderStatus()` with transition guard; `approveReturn()`; `rejectReturn()`; `forceCancelOrder()` (admin only)
- Create `lib/validations/order.validation.ts`
- Valid transitions enforced server-side: `PENDING→CONFIRMED`, `CONFIRMED→PROCESSING`, `PROCESSING→SHIPPED`, `SHIPPED→DELIVERED`, `RETURN_REQUESTED→RETURN_APPROVED/RETURN_REJECTED`

---

### 18 — Customers Management

Customer list and detail with admin-only suspend and delete.

**UI:**

- Action row: description "View and manage registered customers"
- Controls row: search, column visibility
- TanStack table: name, email, role badge, order count, total spent, join date, actions (view, suspend — admin only)
- **Customer detail page:** profile card (name, email, role badge, join date, status), last 10 orders table, saved addresses list, admin-only "Suspend Account" / "Delete Account" buttons (each with `ConfirmDialog`)

**Logic:**

- Create `app/(dashboard)/dashboard/customers/page.tsx`
- Create `app/(dashboard)/dashboard/customers/[id]/page.tsx`
- Create `lib/db/queries/customer.queries.ts` — `getCustomers()` with order counts and spend; `getCustomerById(id)` with recent orders and addresses
- Create `lib/db/actions/customer.action.ts` — `suspendCustomer(userId)` (admin only), `deleteCustomer(userId)` (admin only)

---

### 19 — Reviews Moderation

Review approval queue with approve, reject, and delete.

**UI:**

- Action row: description "Approve customer reviews before they go live"
- Controls row: search, status filter (all / pending / approved / rejected), star rating filter, column visibility
- TanStack table: product name, customer name, star rating, excerpt (80 chars), status badge (`--color-review-*` tokens), submitted date, actions (approve, reject, delete)

**Logic:**

- Create `app/(dashboard)/dashboard/reviews/page.tsx`
- Create `lib/db/queries/review.queries.ts` — `getReviews()` with product and user info
- Create `lib/db/actions/review.action.ts` — `approveReview(id)`, `rejectReview(id)`, `deleteReview(id)`

---

## Phase 7 — Analytics & Admin

### 20 — Analytics Page

Detailed dashboard analytics workspace using shadcn Charts (Recharts v3), timeframe filtering, tab-specific analytics, and export.

**UI:**

- Top action row:
  - Timeframe selector with `last_24_hours`, `last_7_days`, `last_30_days`, `this_week`, `this_month`, `this_year`, and `all_time`.
  - Export dropdown button for the currently selected tab and timeframe.
  - Export formats: CSV and XLSX.
- URL-backed analytics tabs:
  - Overview
  - Products
  - Categories
  - Customers
  - Inventory
  - Financial
  - Custom
- Tab behavior:
  - `?tab=` and `?timeframe=` are URL-backed.
  - Only the active tab's analytics data is fetched/rendered.
  - Tabs are detailed analytics surfaces, not lightweight management KPI strips.
- Each tab includes its own mix of charts, cards, stats, and detail tables:
  - Overview: revenue trend, order status mix, top products, customer segments.
  - Products: product revenue ranking, demand trend, product detail table.
  - Categories: category revenue ranking, revenue trend, category detail table.
  - Customers: customer acquisition/demand trend and customer segments.
  - Inventory: stock breakdown, brand movement, low/out-of-stock SKU table.
  - Financial: subtotal/tax/shipping stack chart, order status mix, financial detail table.
  - Custom: unsaved custom analytics builder with metric and filter selectors, preview cards, charts, and tables.
- All charts: `ChartContainer` + `ChartConfig` + `var(--color-[key])` pattern from `library-docs.md`.
- Order status distribution uses `--color-order-*` tokens.
- Stock distribution uses `--color-stock-*` tokens.

**Logic:**

- Create `app/(dashboard)/dashboard/analytics/page.tsx`.
- Create `lib/utils/analytics.ts` for timeframe/tab constants, URL parsing, and timeframe range helpers.
- Create `lib/db/queries/analytics.queries.ts` for tab-specific real Prisma analytics.
- Create `components/dashboard/analytics/` for tabs, timeframe selector, export dropdown, metric cards, charts, tables, and custom report builder.
- Add shadcn `chart` primitive and Recharts dependency.
- Add `xlsx` dependency for XLSX exports.
- Export dropdown dynamically imports `xlsx` client-side and writes either CSV or XLSX from the selected tab's prepared rows.

---

### 21 — Management Page

Admin-only staff account management: invite, role change, deactivate.

**UI:**

- Action row: "Invite Staff" button (admin only)
- Controls row: search, role filter (admin / staff), column visibility
- TanStack table: name, email, role badge, status (active / deactivated), actions (edit role, deactivate/reactivate)
- **Invite Staff dialog** `sm:max-w-lg`: name, email, role radio (Admin / Staff — never Customer)
- **Edit Role dialog**: radio group Admin / Staff

**Logic:**

- Create `app/(dashboard)/dashboard/management/page.tsx` — `requireRole(session, "admin")`
- Create `lib/db/queries/management.queries.ts` — `getStaffUsers()` where role is `"admin"` or `"staff"`
- Create `lib/db/actions/management.action.ts` — `inviteStaff()`, `updateStaffRole(userId, role)`, `deactivateStaff(userId)`, `reactivateStaff(userId)`
- Create `lib/validations/management.validation.ts`
- Role validated server-side — only `"admin"` or `"staff"` accepted, never `"customer"`
- Non-admin → `requireRole` throws `ForbiddenError`, caught by error boundary

---

### 22 — Dashboard Profile

Profile and password management for admin and staff.

**UI:**

- Profile section: avatar with upload button (R2 preview), name input, email (read-only), Save button
- Change Password section: current password, new password, confirm, Save button

**Logic:**

- Create `app/(dashboard)/dashboard/profile/page.tsx` — admin + staff
- Create `lib/db/actions/profile.action.ts` — `updateDashboardProfile()`, `changeDashboardPassword()` via Better Auth API
- Avatar upload: `uploadToR2`, URL stored on `User.image`

---

## Phase 8 — Storefront Pages

### 23 — Homepage

Landing page with all marketing sections wired to real seed data.

**UI:**

- Mobile-only global search input at very top (`md:hidden`)
- Latest Deal Banner — active `Promotion` or `Coupon` highlight with CTA
- Trending Products Banner — top-selling products row from `OrderItem` counts
- 4 Popular Categories grid — top-level category cards with image and name
- Featured Collections horizontal scroll — cover image, name, product count per card
- Featured Products horizontal scroll — products with `isFeatured: true`
- Video Section — placeholder embed block
- New Arrivals grid — 8 most recently published products
- Become Member CTA — hidden for authenticated users

**Logic:**

- Create `app/(shop)/page.tsx` — `generateMetadata` for homepage
- Create `lib/db/queries/home.queries.ts` — `getHomepageData()` with `Promise.all` parallel fetches: active deals, trending products, popular categories, featured collections, featured products, new arrivals
- Create `components/shop/home/` — `DealBanner`, `TrendingBanner`, `PopularCategories`, `FeaturedCollectionsCarousel`, `FeaturedProductsCarousel`, `VideoSection`, `NewArrivals`, `BecomeMemberCta`

---

### 24 — Category Browse Pages

Filterable, paginated product grid with nuqs server-side filtering for all category levels.

**UI:**

- `<h1 className="font-heading">` category name + shadcn `Breadcrumb` (root → current)
- Horizontal filter bar: search input, Brand dropdown, Size dropdown, Color dropdown, Price range (min/max), Sort dropdown (Newest / Price Low–High / Price High–Low / Name A–Z)
- Active filter pills — each: label + `×` button; "Clear all" link resets to base category URL
- Product grid `grid-cols-2 md:grid-cols-3 lg:grid-cols-4` — `ProductCard`: image, brand name (muted), product name (`font-heading`), price, stock badge if low/out
- Pagination: prev / page numbers / next. Next disabled when `isNext: false`.

**Logic:**

- Create `app/(shop)/[categorySlug]/page.tsx` — `generateMetadata` via `buildCategoryMetadata`
- Create `lib/search-params/product.search-params.ts` — `productSearchParamsCache` from `code-standards.md`
- Add `getPublicProducts(params)` to `lib/db/queries/product.queries.ts` — returns `{ data, totalItems, isNext }`. Scope: `isActive: true, isPublished: true`. Includes descendant category slugs.
- Create `components/shop/category/` — `FilterBar`, `FilterPill`, `ProductGrid`, `ProductCard`
- All filter `useQueryState` hooks: `shallow: false`. Setting empty filter → `null` to remove from URL.

---

### 25 — Product Detail Page

Full PDP: image gallery, variant picker, add to cart, wishlist, tabs, and reviews.

**UI:**

- shadcn `Breadcrumb` at top
- Left col (`lg:w-1/2`): large main image + clickable thumbnail row below
- Right col (`lg:w-1/2`): brand name (muted small), product name (`<h1 className="font-heading">`), price from selected variant, color swatches (filled circles), size button group, stock badge (`--color-stock-*`), "Add to Cart" (disabled if out of stock), "Add to Wishlist" icon button
- Three tabs below fold: **Description**, **Details** (brand, category, SKU of selected variant), **Reviews** (approved list; submission form for authenticated customers; sign-in prompt for guests)
- Stacked on mobile, side-by-side on `lg:`

**Logic:**

- Create `app/(shop)/[categorySlug]/[productSlug]/page.tsx` — `generateMetadata` with canonical `/{leafCategorySlug}/{productSlug}` + OG; JSON-LD `<script>` via `buildProductJsonLd`
- Add `getPublicProductBySlug(categorySlug, productSlug)` to `lib/db/queries/product.queries.ts` — throws `NotFoundError` if `isActive: false` or `isPublished: false`
- Add `getApprovedReviews(productId)` to `lib/db/queries/review.queries.ts`
- Add `submitReview()` to `lib/db/actions/review.action.ts` — customer only, `isApproved: false` by default
- Create `lib/db/actions/wishlist.action.ts` — `toggleWishlist(productId)` — customer only
- Create `components/shop/product/` — `ImageGallery`, `VariantPicker`, `AddToCartButton`, `WishlistButton`, `ReviewList`, `ReviewForm`

---

### 26 — Search Page

Server-side global search results with nuqs params.

**UI:**

- Heading: `Results for "{q}"` with result count, or "Search" if no query
- Same `FilterBar` and `ProductGrid` as category page
- Empty state: `"No results found for '{q}'."`

**Logic:**

- Create `app/(shop)/search/page.tsx` — `generateMetadata` with query in title, `robots: noindex`
- Create `lib/search-params/search.search-params.ts`
- Create `lib/db/queries/search.queries.ts` — `searchProducts(params)` — Postgres `ILIKE` on product name, description, brand name. Scope: `isActive: true, isPublished: true`. Returns `PaginatedResult`.

---

### 27 — Collections Landing Page

Curated product grid per collection.

**UI:**

- Full-width cover image banner with collection name overlaid
- `<h1 className="font-heading">` + description below banner
- Fixed product grid `grid-cols-2 md:grid-cols-3 lg:grid-cols-4` — no filters
- Empty state if no products assigned

**Logic:**

- Create `app/(shop)/collections/[slug]/page.tsx` — `generateMetadata` via `buildCollectionMetadata`
- Add `getPublicCollectionBySlug(slug)` to `lib/db/queries/collection.queries.ts` — products where `isActive: true, isPublished: true`

---

## Phase 9 — Commerce

### 28 — Cart (Full Implementation)

Guest Zustand cart, authenticated DB cart, and merge-on-sign-in.

**UI:**

- Cart drawer (scaffolded in Feature 07) fully wired: guest reads Zustand store, authenticated reads DB cart
- Qty stepper and remove update immediately (Zustand for guest, DB action for authenticated)
- Cart icon badge updates reactively
- Sign-in prompt in drawer for guests: "Sign in to save your cart"

**Logic:**

- Create `lib/db/queries/cart.queries.ts` — `getCart(userId)` with `CartItem → ProductVariant → Product`
- Create `lib/db/actions/cart.action.ts` — `addToCart(variantId, qty)`, `removeFromCart(cartItemId)`, `updateCartQuantity(cartItemId, qty)`, `mergeGuestCart(guestItems)` (upsert each guest item into DB cart)
- Create `components/shop/cart/CartInitializer.tsx` — `"use client"`, on mount: if session + Zustand store has items → call `mergeGuestCart()` → `clearCart()` on store
- Add `<CartInitializer />` to `app/(shop)/layout.tsx`
- `addToCart` checks `ProductVariant.stock > 0` before insert

---

### 29 — Checkout

Multi-step checkout with Stripe test-mode payment and stock decrement.

**UI:**

- `/checkout` — customer only (guests → `/sign-in?callbackUrl=/checkout`)
- Step 1 — **Address**: radio list of saved addresses + "Add new address" inline form
- Step 2 — **Shipping**: radio list of tiers from `StoreSettings` (name, fee, free-over note)
- Step 3 — **Review & Pay**: order summary (items, subtotal, shipping, tax, total), Stripe Elements card input
- Place Order button shows `isPending` spinner, disabled during processing
- `/checkout/success` — "Order Confirmed", order ID, "View My Orders" link

**Logic:**

- Create `app/(shop)/checkout/page.tsx` — `requireRole(session, "customer")`
- Create `app/(shop)/checkout/success/page.tsx`
- Create `lib/stripe/index.ts` — Stripe client + Checkout Session helper from `library-docs.md`
- Add Stripe env vars: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Create `lib/db/actions/checkout.action.ts` — `createOrder()`: validate stock → calculate subtotal + tax (`subtotalCents * taxRateBps / 10000`) + shipping → create `Order` + `OrderItem` records (status `PENDING`) → decrement `ProductVariant.stock` → clear `Cart` → create Checkout Session (`ui_mode: "elements"`) → return `{ orderId, clientSecret }`
- Create `app/api/webhooks/stripe/route.ts` — verify signature, `checkout.session.completed` → `updateOrderStatus(orderId, "CONFIRMED")`
- Create `lib/validations/checkout.validation.ts`
- Create `components/shop/checkout/` — `AddressStep`, `ShippingStep`, `PaymentStep`, `OrderSummary`
- Test card: `4242 4242 4242 4242`, any future date, any CVC

---

### 30 — Customer Account Pages

Profile, orders, addresses, wishlist, and reviews for authenticated customers.

**UI:**

- `app/(shop)/account/layout.tsx` — left account sidebar nav (Profile, Orders, Addresses, Wishlist, Reviews), collapses to horizontal tab bar on mobile
- **Profile** — name input, email read-only, avatar upload (R2 preview), Save button
- **Orders** — list: order ID, date, status badge, item count, total, "View" link
- **Order detail** — line items, address snapshot, shipping method, status timeline, "Request Return" button (if `DELIVERED`)
- **Addresses** — address cards: default badge, Edit, Delete. "Add Address" button opens dialog.
- **Wishlist** — product grid: image, name, price, "Add to Cart", remove icon
- **Reviews** — own reviews: product name, star rating, excerpt, `isApproved` status badge

**Logic:**

- Create `app/(shop)/account/layout.tsx` — `requireRole(session, "customer")`
- Create all `app/(shop)/account/*/page.tsx` — each with `requireAuth()` + `requireRole(session, "customer")`
- Create `lib/db/queries/account.queries.ts` — `getCustomerOrders(userId)`, `getOrderDetail(orderId, userId)`, `getCustomerAddresses(userId)`, `getWishlist(userId)`, `getCustomerReviews(userId)`
- Create `lib/db/actions/account.action.ts` — `updateCustomerProfile()`, `addAddress()`, `updateAddress()`, `deleteAddress()`, `setDefaultAddress()`, `requestReturn(orderId)` (only allowed if current status is `DELIVERED`)

---

## Phase 10 — Polish

### 31 — SEO Implementation

Full SEO: metadata, JSON-LD, sitemap, robots.

**Logic:**

- Implement `lib/seo/metadata.ts` stubs: `buildProductMetadata` (title, description, OG image, canonical `/{categorySlug}/{productSlug}`), `buildCategoryMetadata`, `buildCollectionMetadata`
- Implement `lib/seo/jsonld.ts` — `buildProductJsonLd` — Product schema with one `Offer` per variant (price, availability)
- Add JSON-LD `<script type="application/ld+json">` to product detail page
- Add `generateMetadata` to all remaining (shop) pages
- Add `robots: { index: false }` to all account pages and `/search`
- Implement `app/sitemap.ts` — fetch all published category slugs, `/{categorySlug}/{productSlug}` pairs, collection slugs
- Implement `app/robots.ts` — disallow `/account`, `/dashboard`, `/sign-in`, `/sign-up`, `/forgot-password`, `/api`
- Verify `/sitemap.xml` returns valid XML
- Verify product page `<head>` has canonical link, OG tags, and JSON-LD script

---

### 32 — Email Notifications

Transactional emails via Resend wired to order lifecycle and auth events.

**Logic:**

- Create `lib/email/index.ts` — Resend client + `sendEmail()` wrapper from `library-docs.md`
- Add env vars: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
- Create `lib/email/templates/order-confirm.tsx` — `OrderConfirmEmail`: customer name, order ID, item list, totals
- Create `lib/email/templates/order-shipped.tsx` — `OrderShippedEmail`: order ID, shipping method
- Create `lib/email/templates/return-update.tsx` — `ReturnUpdateEmail`: order ID, approved or rejected outcome
- Create `lib/email/templates/password-reset.tsx` — `PasswordResetEmail`: reset link (Better Auth reset hook)
- Wire `sendEmail` into actions: `createOrder()` → `OrderConfirmEmail`; `updateOrderStatus()` when transitioning to `SHIPPED` → `OrderShippedEmail`; `approveReturn()` / `rejectReturn()` → `ReturnUpdateEmail`
- Verify Resend test inbox receives order confirmation after test checkout

---

### 33 — Audit Logging

Append `AuditLog` records on all admin and staff mutations.

**Logic:**

- Create `lib/utils/audit.ts` — `createAuditLog({ actorId, actorRole, action, entityType, entityId, before?, after? })` — inserts one `AuditLog` row
- Wire into server actions (actor from `session.user`):
  - `product.action.ts` — create, update, delete, toggle active
  - `category.action.ts` — create, update, delete
  - `brand.action.ts` — create, update, delete
  - `collection.action.ts` — create, update, delete
  - `order.action.ts` — all status transitions
  - `customer.action.ts` — suspend, delete
  - `discount.action.ts` — create, update, delete (coupons and promotions)
  - `settings.action.ts` — general update, tax/shipping update
  - `management.action.ts` — invite, role change, deactivate
- `before`/`after`: `JSON.stringify` of changed fields only — not full Prisma objects
- `AuditLog` is append-only — no update or delete on this table
- Audit Log tab in Settings (Feature 09) now shows populated real entries

---

### 34 — Responsive and Error Audit

Final pass: mobile behaviour, loading states, empty states, error handling.

**Logic:**

- Test every page at 375px (mobile), 768px (tablet), 1440px (desktop)
- Tables — verify `overflow-x-auto` on all TanStack table wrappers in dashboard
- Shop grids — verify `grid-cols-2` at 375px, `grid-cols-3` at 768px, `grid-cols-4` at 1024px+
- Shop navbar — verify three-zone layout at all breakpoints, logo stays centred
- Mobile sidebar — category accordion, theme toggle, no overflow
- Cart drawer — qty stepper and remove touch-friendly on 375px
- Checkout — all steps usable at 375px
- Dashboard sidebar — icon-only on tablet, drawer on mobile
- Verify all form submit buttons show disabled + spinner during `isPending`
- Verify Sonner toasts fire on success and error for every server action
- Verify empty state text on every table and every product grid
- Verify `app/error.tsx` shows friendly message (no raw error strings)
- Verify no `loading.tsx` files exist anywhere in the project

---

## Feature Count

| Phase | Features |
|---|---|
| Phase 1 — Foundation | 4 |
| Phase 2 — Layout & Shell | 4 |
| Phase 3 — Settings & Config | 1 |
| Phase 4 — Dashboard Overview | 1 |
| Phase 5 — Catalog Management | 5 |
| Phase 6 — Transactions & Moderation | 4 |
| Phase 7 — Analytics & Admin | 3 |
| Phase 8 — Storefront Pages | 5 |
| Phase 9 — Commerce | 3 |
| Phase 10 — Polish | 4 |
| **Total** | **34** |
