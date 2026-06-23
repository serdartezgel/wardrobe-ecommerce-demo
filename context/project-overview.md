# Project Overview

## What the App Does

Wardrobe is a single-retailer, multi-brand e-commerce platform inspired by Decathlon. A single admin team manages the full catalog — products, inventory, categories, brands, collections, orders, and promotions — while customers browse and purchase on a public storefront. There are no seller accounts, no marketplace tenancy, and no per-brand dashboards. Brand is a first-class catalog entity, not an access scope.

The platform is a portfolio-grade demo: Stripe runs in test mode, shipping and tax are rule-based and admin-configurable, no real carrier or tax engine integrations exist, and email delivery via Resend covers transactional flows only.

---

## Problem It Solves

Multi-brand retail catalogs typically require either a bloated marketplace platform (with seller accounts, payouts, multi-tenancy) or a rigid single-brand storefront. Wardrobe occupies the middle ground: a clean, SEO-optimised public storefront with a fully-featured internal admin system that treats brand as a catalog dimension rather than a tenant boundary.

---

## Auth Flow

### Provider

Better-auth with credentials (email + password) and Google OAuth.

### Customer / Guest flow

- Unauthenticated users can browse all storefront pages freely.
- When a protected action is triggered (checkout, wishlist, account), the user is redirected to `/sign-in?callbackUrl=<current-path-and-params>`.
- After successful sign-in or sign-up, Better-auth redirects to `callbackUrl`. If none is present, redirect to `/`.
- Cart contents created as a guest are merged into the authenticated cart on sign-in.

### Admin / Staff flow

- Logging in as admin or staff always redirects to `/dashboard` regardless of any `callbackUrl`.
- Admin and staff can view storefront pages but cannot add to cart, access `/account/*`, or complete checkout.

### Session

- Better-auth manages session via cookie.
- Role is stored on the session user object (`role: "admin" | "staff" | "customer"`).
- Middleware (proxy.ts at project root, not middleware.ts) enforces route-group access.

---

## Route Groups and Pages

### (auth) — no shared layout

| Route              | Page                               |
| ------------------ | ---------------------------------- |
| `/sign-in`         | Sign in with credentials or Google |
| `/sign-up`         | Create customer account            |
| `/forgot-password` | Password reset request             |

### (shop) — shared storefront layout (top nav + footer)

| Route                           | Page                                              | Auth          |
| ------------------------------- | ------------------------------------------------- | ------------- |
| `/`                             | Homepage                                          | Public        |
| `/[categorySlug]`               | Category browse (all levels via compound slug)    | Public        |
| `/[categorySlug]/[productSlug]` | Product detail                                    | Public        |
| `/deals`                        | Deals — static category, dynamic products         | Public        |
| `/collections/[slug]`           | Collection landing page with curated product grid | Public        |
| `/search`                       | Global search results                             | Public        |
| `/account/profile`              | Edit profile and personal info                    | Customer only |
| `/account/orders`               | Order history list                                | Customer only |
| `/account/orders/[orderId]`     | Order detail and status timeline                  | Customer only |
| `/account/addresses`            | Saved delivery addresses (CRUD)                   | Customer only |
| `/account/wishlist`             | Saved / favourited products                       | Customer only |
| `/account/reviews`              | Reviews submitted by this customer                | Customer only |

### (dashboard) — shared admin layout (sidebar + header)

| Route                       | Page                                                     | Access        |
| --------------------------- | -------------------------------------------------------- | ------------- |
| `/dashboard`                | Overview: KPI cards, recent orders, low-stock alerts     | Admin + Staff |
| `/dashboard/categories`     | Category tree management, drag-reorder, CRUD             | Admin + Staff |
| `/dashboard/brands`         | Brand list and CRUD                                      | Admin + Staff |
| `/dashboard/products`       | Product list, filter, search                             | Admin + Staff |
| `/dashboard/products/new`   | Create product                                           | Admin + Staff |
| `/dashboard/products/[id]`  | Edit product, manage variants and images                 | Admin + Staff |
| `/dashboard/inventory`      | SKU-level stock view, adjustments, low-stock filter      | Admin + Staff |
| `/dashboard/orders`         | Order list, filter by status                             | Admin + Staff |
| `/dashboard/orders/[id]`    | Order detail, status transitions, return handling        | Admin + Staff |
| `/dashboard/customers`      | Customer list, search, view profile                      | Admin + Staff |
| `/dashboard/customers/[id]` | Customer detail, order history, address list             | Admin + Staff |
| `/dashboard/collections`    | Collection list and CRUD, product assignment             | Admin + Staff |
| `/dashboard/discounts`      | Coupons tab + Promotions tab                             | Admin + Staff |
| `/dashboard/reviews`        | Review moderation — approve, reject, delete              | Admin + Staff |
| `/dashboard/analytics`      | Revenue, orders, top products, top brands, charts        | Admin + Staff |
| `/dashboard/management`     | Staff account management — invite, edit role, deactivate | Admin only    |
| `/dashboard/settings`       | Store settings, tax/shipping rules, audit log tab        | Admin only    |
| `/dashboard/profile`        | Logged-in admin/staff profile and password management    | Admin + Staff |

---

## Navigation Structure

### Storefront — top navigation bar (desktop)

Three-zone horizontal bar:

**Left zone — category mega-menu** rendered via shadcn `NavigationMenu`:

- First item is always **Deals** (static, links to `/deals`).
- Remaining items are dynamic categories fetched at build/request time.
- Up to 3 levels: Level 1 triggers a dropdown panel showing Level 2 items; Level 2 items show Level 3 inline.
- Category slugs are unique compound slugs encoding hierarchy (e.g. `men-tops-shirts`).

**Centre — Logo** links to `/`

**Right zone (left to right):**

1. **Search icon** — opens a full-width drawer sliding down from the top containing the global search input (submits to `/search?q=...`)
2. **Theme toggle dropdown** — light / dark / system (desktop only)
3. **User icon** — if authenticated: dropdown with Profile, Orders, Addresses, Wishlist, Sign Out; if guest: direct link to Sign In
4. **Cart icon** — opens cart drawer, shows item count badge

### Storefront — mobile

Three-zone top bar mirrors desktop:

- **Left:** Hamburger button — opens collapsible sidebar containing full category tree, account links, and theme toggle
- **Centre:** Logo
- **Right:** Search icon (same top drawer as desktop) + Cart icon

### Dashboard — sidebar

Fixed left sidebar. Items in order:

- Overview
- Categories
- Brands
- Products
- Inventory
- Orders
- Customers
- Collections
- Discounts & Coupons
- Reviews
- Analytics
- Management _(admin only — hidden from staff)_
- Settings _(admin only — hidden from staff)_

Dashboard header: breadcrumb trail + user avatar dropdown (view store, sign out).

---

## Roles and Access

| Role         | Storefront                                             | Dashboard                                                          | Notes                                                                                                              |
| ------------ | ------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| **Guest**    | All public pages                                       | None                                                               | No cart persistence across sessions (cookie-based), can browse freely                                              |
| **Customer** | All public pages + `/account/*`                        | None                                                               | Cannot access dashboard at any route                                                                               |
| **Staff**    | All public pages, view-only (no cart/checkout/account) | All pages except `/dashboard/management` and `/dashboard/settings` | Cannot delete categories, brands, collections. Cannot suspend or delete customers. Cannot bulk-destroy operations. |
| **Admin**    | All public pages, view-only (no cart/checkout/account) | Full access to all dashboard pages                                 |                                                                                                                    |

### Staff permission detail

| Resource            | Staff                                | Admin only                      |
| ------------------- | ------------------------------------ | ------------------------------- |
| Products            | Full CRUD                            | Bulk delete                     |
| Inventory           | Full CRUD (stock adjustments)        | —                               |
| Orders              | View, update status, process returns | Force-cancel, bulk operations   |
| Customers           | View, edit profile/address           | Suspend account, delete account |
| Categories          | Create, edit                         | Delete                          |
| Brands              | Create, edit                         | Delete                          |
| Collections         | Create, edit                         | Delete                          |
| Reviews             | Approve, reject, delete              | —                               |
| Discounts & Coupons | Full CRUD                            | —                               |
| Analytics           | View only                            | —                               |
| Management          | No access                            | Full access                     |
| Settings            | No access                            | Full access                     |
| Audit Log           | No access                            | View only (tab inside Settings) |

---

## Core Entities

| Entity           | Description                                                                                                                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `User`           | Managed by Better-auth. Roles: admin, staff, customer.                                                                                                                                                           |
| `Category`       | Nested up to 3 levels. Unique compound slug per node (e.g. `men-tops-shirts`). `Deals` is a reserved static top-level slug.                                                                                      |
| `Brand`          | First-class catalog entity attached to products.                                                                                                                                                                 |
| `Product`        | Belongs to one leaf category (canonical). Can be surfaced in ancestor categories via slug hierarchy. Has one brand.                                                                                              |
| `ProductVariant` | SKU-level record. Holds size, color, stock count, low-stock threshold, price, and SKU string.                                                                                                                    |
| `ProductImage`   | Ordered images per product stored in Cloudflare R2 via S3-compatible SDK.                                                                                                                                        |
| `Collection`     | Curated grouping of products. Has its own storefront landing page.                                                                                                                                               |
| `Cart`           | Two implementations: guest cart lives in Zustand store persisted to localStorage (no DB record); authenticated customer cart is database-backed. On sign-in, guest cart items are merged into the database cart. |
| `CartItem`       | Line item in a cart referencing a ProductVariant.                                                                                                                                                                |
| `Order`          | Created at checkout. References User, address snapshot, line items, and Stripe checkout reference.                                                                                                                |
| `OrderItem`      | Line item snapshot (price, qty, variant) at time of purchase.                                                                                                                                                    |
| `Address`        | Belongs to User. One can be marked default. Snapshot copied to Order at checkout.                                                                                                                                |
| `Wishlist`       | One per customer.                                                                                                                                                                                                |
| `WishlistItem`   | References Product (not variant — customer picks variant on PDP).                                                                                                                                                |
| `Review`         | Customer review on a Product. Has `isApproved` flag, approved by staff/admin before display.                                                                                                                     |
| `Coupon`         | Code-based discount. Types: PERCENTAGE, FIXED_AMOUNT. Optional collection scoping via `CollectionCoupon`.                                                                                                        |
| `Promotion`      | Rule-based automatic discount. Types: PRODUCT_DISCOUNT, FREE_SHIPPING, CART_DISCOUNT. Scoped to categories, brands, products, or collections via junction tables.                                                |
| `AuditLog`       | Append-only log of admin/staff actions. Stores actor ID, action type, entity type, entity ID, before/after snapshot (JSON).                                                                                      |
| `StoreSettings`  | Singleton record. Holds store name, logo URL, flat tax rate (%), and shipping rules (JSON array of tiers).                                                                                                       |

---

## URL and SEO Strategy

### Category URL pattern

Compound slugs encode hierarchy in a flat single-segment URL:

- `/men` — Level 1
- `/men-tops` — Level 2
- `/men-tops-shirts` — Level 3

All three URLs show the relevant product grid filtered to that node and its descendants.

### Product URL pattern

`/[categorySlug]/[productSlug]` where `categorySlug` is the product's leaf category slug.

Example: `/men-tops-shirts/essential-slim-fit-shirt`

### Canonical URLs

Product pages set a canonical meta tag pointing to the leaf-category URL to prevent duplicate content if a product is surfaced under multiple ancestor paths.

### SEO implementation

- `generateMetadata` on every storefront page (title, description, OG tags)
- JSON-LD structured data on product detail pages (`Product` schema)
- `sitemap.ts` at app root generating all category, product, and collection URLs
- `robots.ts` blocking `/account/*`, `/sign-in`, `/sign-up`, `/dashboard/*`
- Canonical link tags on product pages

---

## Features in Scope

- Multi-level dynamic category management with compound slugs
- Brand management
- Product catalog with variant-level inventory (size, color, SKU, stock)
- Cloudflare R2 image storage via `@aws-sdk/client-s3` (S3-compatible endpoint)
- Collections with curated product grids and storefront landing pages
- Cart: guest cart via Zustand + localStorage, authenticated cart database-backed, merge on sign-in
- Checkout with address, shipping method selection, Stripe test-mode payment
- Order lifecycle: pending → confirmed → processing → shipped → delivered + cancelled + return_requested → return_approved / return_rejected → refunded
- Stock decrement on order placement
- Wishlist / favourites
- Product reviews with staff/admin approval (`isApproved`)
- Coupon codes (PERCENTAGE, FIXED_AMOUNT, optional collection scoping)
- Promotions (PRODUCT_DISCOUNT, FREE_SHIPPING, CART_DISCOUNT, scoped to category/brand/product/collection)
- Flat tax rate and tiered shipping rules configurable in Settings
- Global search (page at `/search`) and local search/filter via URL search params
- Admin dashboard: Overview, Categories, Brands, Products, Inventory, Orders, Customers, Collections, Discounts & Coupons, Reviews, Analytics
- Admin-only: Management (staff accounts), Settings (store config + audit log)
- Audit log of all admin/staff actions
- Email notifications via Resend: order confirmation, shipment update, return update, password reset
- Full SEO implementation on storefront (metadata, JSON-LD, sitemap, robots, canonical)
- Role-based access: Guest, Customer, Staff, Admin
- Auth: credentials + Google OAuth via Better-auth, callbackUrl redirect for customers

---

## Features Out of Scope

- Multi-currency and internationalisation (i18n)
- Real payment processing (Stripe test mode only, no live keys)
- Real carrier shipping API integration (FedEx, DHL, etc.)
- Real tax engine (Avalara, TaxJar, etc.)
- Abandoned cart email automation
- Live chat or support ticketing
- Marketplace / seller accounts / multi-tenancy
- Stock reservation during checkout (oversell prevention)
- Subscription or recurring orders
- Loyalty points or reward programmes
- Product comparison feature
- Advanced search engine (Meilisearch, Algolia) — Postgres full-text search only
