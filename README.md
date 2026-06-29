<div align="center">
  <div>
    <img src="https://img.shields.io/badge/-TypeScript-black?style=for-the-badge&logoColor=white&logo=typescript&color=3178C6" alt="typescript" />
    <img src="https://img.shields.io/badge/-Next_JS-black?style=for-the-badge&logoColor=white&logo=nextdotjs&color=000000" alt="nextdotjs" />
    <img src="https://img.shields.io/badge/-Tailwind_CSS-black?style=for-the-badge&logoColor=white&logo=tailwindcss&color=06B6D4" alt="tailwindcss" />
    <img src="https://img.shields.io/badge/-PostgreSQL-black?style=for-the-badge&logoColor=white&logo=postgresql&color=4169E1" alt="postgresql" />
    <img src="https://img.shields.io/badge/-Prisma-black?style=for-the-badge&logoColor=white&logo=prisma&color=2D3748" alt="prisma" />
    <img src="https://img.shields.io/badge/-ShadCN_UI-black?style=for-the-badge&logoColor=white&logo=shadcnui&color=000000" alt="shadcnui" />
    <img src="https://img.shields.io/badge/-Stripe-black?style=for-the-badge&logoColor=white&logo=stripe&color=635BFF" alt="stripe" />
  </div>

  <h3 align="center">Wardrobe E-Commerce Demo</h3>

  <div align="center">
    A portfolio-grade, multi-brand retail platform built with Next.js 16, featuring a public storefront, full admin dashboard, cart and checkout flows, transactional email, SEO, and audit logging.
  </div>
</div>

## 📋 <a name="table">Table of Contents</a>

1. 🚀 [Introduction](#introduction)
2. 🛠️ [Tech Stack](#tech-stack)
3. ✨ [Features](#features)
4. 🤸 [Quick Start](#quick-start)

## <a name="introduction">🚀 Introduction</a>

Wardrobe is a single-retailer, multi-brand e-commerce platform inspired by Decathlon. A single internal team manages products, variants, inventory, categories, brands, collections, discounts, orders, customers, reviews, analytics, settings, staff accounts, and audit logs while customers browse and buy through a polished public storefront.

The project is built as a full-stack demo, not a marketplace. Brands are catalog entities, not tenants, and there are no seller dashboards or payout flows. Stripe runs in test mode, shipping and tax are settings-driven, Cloudflare R2-compatible storage handles uploaded media, and Resend powers transactional email for account and order lifecycle flows.

## <a name="tech-stack">🛠️ Tech Stack</a>

- Next.js 16
- React 19
- TypeScript
- PostgreSQL
- Prisma ORM v7
- Better Auth
- TailwindCSS v4
- shadcn/ui
- React Hook Form
- Zod
- TanStack Table v8
- nuqs
- Zustand
- Stripe
- Resend
- React Email
- Cloudflare R2 via S3 SDK
- Recharts
- Sonner
- next-themes
- Pino
- Faker.js

## <a name="features">✨ Features</a>

👉 **Role-Based Authentication**: Better Auth credentials and Google OAuth with guest, customer, staff, and admin access rules.

👉 **Public Storefront**: Homepage, dynamic category browsing, product detail pages, deals, collection landing pages, and global search.

👉 **Catalog Management**: Dashboard CRUD for categories, brands, products, variants, images, collections, inventory, coupons, and promotions.

👉 **Variant-Level Inventory**: SKU-level stock management with low-stock thresholds, stock status badges, and inline inventory adjustments.

👉 **Cart System**: Guest cart via Zustand and localStorage, authenticated customer cart in PostgreSQL, and guest-to-customer cart merge after sign-in.

👉 **Checkout Flow**: Customer-only multi-step checkout with saved/new addresses, settings-backed shipping and tax, Stripe Checkout Sessions, and success-page reconciliation.

👉 **Order Lifecycle**: Admin and staff order management with guarded status transitions, force-cancel for admins, return approval/rejection, and customer order history.

👉 **Customer Account Pages**: Profile editing, avatar upload, saved addresses, order details, wishlist, reviews, and return requests for delivered orders.

👉 **Review Moderation**: Staff/admin approval, rejection, and deletion of customer product reviews before they appear on the storefront.

👉 **Dashboard Analytics**: Revenue, product, category, customer, inventory, financial, and custom analytics with chart cards and CSV/XLSX export.

👉 **Staff Management**: Admin-only staff invites, role changes, deactivate/reactivate actions, and active-admin safety guards.

👉 **Store Settings**: Dynamic store branding, logo upload, contact email, tax rate, shipping tiers, and admin-only audit log access.

👉 **Audit Logging**: Append-only audit records for admin/staff mutations with actor, action, entity, and before/after JSON snapshots.

👉 **Transactional Email**: Resend + React Email templates for password reset, order confirmation, shipping updates, and return updates.

👉 **SEO Optimized**: Dynamic metadata, canonical product URLs, JSON-LD product schema, robots rules, and a database-backed sitemap.

👉 **Responsive UI**: Token-driven Tailwind v4 and shadcn/ui interface for storefront, account pages, dashboard tables, dialogs, forms, and charts.

👉 **Dark/Light Mode**: Theme switching with next-themes, system preference support, and shadcn-compatible CSS variables.

## <a name="quick-start">🤸 Quick Start</a>

Follow these steps to set up the project locally on your machine.

**Prerequisites**

Make sure you have the following installed on your machine:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/en) (v20 or higher)
- [npm](https://www.npmjs.com/)
- [PostgreSQL](https://www.postgresql.org/) (v16 or higher recommended)

**Cloning the Repository**

```bash
git clone https://github.com/serdartezgel/wardrobe-ecommerce-demo.git
cd wardrobe-ecommerce-demo
```

**Installation**

Install the project dependencies using npm:

```bash
npm install
```

**Set Up Environment Variables**

Create a new file named `.env.local` in the root of your project and add the following values:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/wardrobe_db"

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Better Auth
BETTER_AUTH_SECRET=your-secret-key-here
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Cloudflare R2 / S3-compatible storage
R2_ENDPOINT=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=

# Stripe test mode
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Resend transactional email
RESEND_API_KEY=
RESEND_FROM_EMAIL=

# Logging
LOG_LEVEL=info
```

Replace the placeholder values with your local or test credentials:

- **Database**: Create a PostgreSQL database and update `DATABASE_URL`.
- **Better Auth**: Generate a secure secret for `BETTER_AUTH_SECRET`.
- **Google OAuth**: Add credentials from Google Cloud Console if you want OAuth sign-in.
- **R2 Storage**: Add Cloudflare R2 or S3-compatible values for media uploads.
- **Stripe**: Use Stripe test-mode keys only. The demo checkout expects test payments.
- **Resend**: Add a verified sender for transactional email flows.

**Database Setup**

Generate the Prisma client, run migrations, and seed demo data:

```bash
npx prisma generate
npx prisma migrate dev
npx tsx prisma/seed.ts
```

The seed script creates demo store settings, categories, brands, products, variants, collections, customers, carts, wishlists, orders, reviews, coupons, promotions, and staff/admin users.

**Running the Project**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the storefront.

**Additional Commands**

```bash
# Validate Prisma schema
npx prisma validate

# Open Prisma Studio to view/edit database
npx prisma studio

# Run linter
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

<div align="center">
  Made with ❤️ by <a href="https://github.com/serdartezgel">Serdar Tezgel</a>
</div>
