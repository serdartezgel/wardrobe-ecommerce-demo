# Architecture

## Stack

| Layer         | Tool                                   | Version | Purpose                                         |
| ------------- | -------------------------------------- | ------- | ----------------------------------------------- |
| Framework     | Next.js (App Router + Turbopack)       | 16      | Full-stack framework                            |
| Language      | TypeScript (strict)                    | 5.9.x   | Throughout                                      |
| Database      | PostgreSQL                             | 16+     | Primary data store                              |
| ORM           | Prisma                                 | 7       | Type-safe DB access via driver adapter          |
| Auth          | Better-auth                            | 1.6     | Credentials + Google OAuth, session management  |
| Styling       | TailwindCSS                            | v4      | Utility-first CSS                               |
| UI Components | shadcn/ui                              | latest  | Component library                               |
| Forms         | React Hook Form + Zod                  | latest  | Form state and validation                       |
| Tables        | TanStack React Table                   | v8      | Client-side sortable, filterable data tables    |
| Charts        | shadcn/ui Charts (Recharts)            | v3      | Admin analytics charts                          |
| State         | Zustand                                | latest  | Guest cart, client-side UI state                |
| Search Params | nuqs                                   | latest  | Type-safe URL search params (App Router native) |
| Icons         | Lucide React                           | latest  | Icon system                                     |
| Toasts        | Sonner                                 | latest  | Action feedback notifications                   |
| Theming       | Next Themes                            | latest  | Dark / light / system mode                      |
| Storage       | Cloudflare R2 via `@aws-sdk/client-s3` | v3      | Product image storage (S3-compatible)           |
| Email         | Resend                                 | latest  | Transactional emails                            |
| Payments      | Stripe                                 | latest  | Test-mode checkout flow                         |
| Logging       | Pino + pino-pretty                     | latest  | Server-side structured logging                  |
| Seeding       | Faker.js                               | latest  | Realistic test data                             |

---

## Folder Structure

```
/
├── proxy.ts                              → Auth redirects + role-based route protection
├── prisma.config.ts                      → Prisma v7 config (DB URL, schema path, seed)
├── agents.md
├── context/
│   ├── project-overview.md
│   ├── architecture.md
│   ├── ui-tokens.md
│   ├── ui-rules.md
│   ├── ui-registry.md
│   ├── code-standards.md
│   ├── library-docs.md
│   ├── build-plan.md
│   └── progress-tracker.md
├── prisma/
│   ├── schema.prisma                     → Full DB schema (no url in datasource block)
│   ├── generated/
│   │   └── prisma/                       → Prisma v7 generated client output
│   └── seed.ts                           → Faker.js seed script
├── types/
│   └── index.d.ts                        → Global TypeScript declarations (ActionResponse etc.)
├── app/
│   ├── layout.tsx                        → Root layout: ThemeProvider, Sonner, fonts
│   ├── error.tsx                         → Global unhandled error boundary
│   ├── not-found.tsx                     → Global 404 page
│   ├── sitemap.ts                        → Dynamic sitemap (categories, products, collections)
│   ├── robots.ts                         → robots.txt (blocks /account, /dashboard, /sign-in)
│   ├── api/
│   │   └── auth/
│   │       └── [...all]/
│   │           └── route.ts             → Better-auth catch-all handler
│   ├── (auth)/
│   │   ├── sign-in/
│   │   │   └── page.tsx
│   │   ├── sign-up/
│   │   │   └── page.tsx
│   │   └── forgot-password/
│   │       └── page.tsx
│   ├── (shop)/
│   │   ├── layout.tsx                   → Top nav + footer
│   │   ├── page.tsx                     → Homepage /
│   │   ├── deals/
│   │   │   └── page.tsx                 → /deals — static route, dynamic products
│   │   ├── [categorySlug]/
│   │   │   ├── page.tsx                 → /[categorySlug] — category browse
│   │   │   └── [productSlug]/
│   │   │       └── page.tsx             → /[categorySlug]/[productSlug] — product detail
│   │   ├── collections/
│   │   │   └── [slug]/
│   │   │       └── page.tsx             → /collections/[slug]
│   │   ├── search/
│   │   │   └── page.tsx                 → /search?q=...
│   │   └── account/
│   │       ├── layout.tsx               → Account sidebar layout (customer only)
│   │       ├── profile/
│   │       │   └── page.tsx
│   │       ├── orders/
│   │       │   ├── page.tsx
│   │       │   └── [orderId]/
│   │       │       └── page.tsx
│   │       ├── addresses/
│   │       │   └── page.tsx
│   │       ├── wishlist/
│   │       │   └── page.tsx
│   │       └── reviews/
│   │           └── page.tsx
│   └── (dashboard)/
│       ├── layout.tsx                   → Sidebar + header (admin/staff only)
│       └── dashboard/
│           ├── page.tsx                 → /dashboard — Overview
│           ├── categories/
│           │   └── page.tsx
│           ├── brands/
│           │   └── page.tsx
│           ├── products/
│           │   ├── page.tsx
│           │   ├── new/
│           │   │   └── page.tsx
│           │   └── [id]/
│           │       └── page.tsx
│           ├── inventory/
│           │   └── page.tsx
│           ├── orders/
│           │   ├── page.tsx
│           │   └── [id]/
│           │       └── page.tsx
│           ├── customers/
│           │   ├── page.tsx
│           │   └── [id]/
│           │       └── page.tsx
│           ├── collections/
│           │   └── page.tsx
│           ├── discounts/
│           │   └── page.tsx             → Two tabs: Coupons + Promotions
│           ├── reviews/
│           │   └── page.tsx
│           ├── analytics/
│           │   └── page.tsx
│           ├── management/
│           │   └── page.tsx             → Admin only
│           ├── settings/
│           │   └── page.tsx             → Admin only (tabs: General, Tax/Shipping, Audit Log)
│           └── profile/
│               └── page.tsx             → Admin + Staff profile management
├── components/
│   ├── ui/                              → shadcn/ui only — never modified directly
│   ├── shared/                          → Cross-group reusable components
│   │   ├── local-search.tsx             → URL-param-driven local search input
│   │   ├── filter-select.tsx            → URL-param-driven filter dropdown
│   │   ├── pagination.tsx               → URL-param-driven pagination controls
│   │   ├── confirm-dialog.tsx           → Reusable destructive action dialog
│   │   ├── image-upload.tsx             → R2 image upload with progress
│   │   ├── theme-toggle.tsx             → Light / dark / system toggle
│   │   └── data-table/
│   │       ├── data-table.tsx           → TanStack Table wrapper
│   │       ├── data-table-toolbar.tsx   → Search, filters, column visibility
│   │       └── data-table-pagination.tsx
│   ├── dashboard/
│   │   ├── layout/
│   │   │   ├── sidebar.tsx
│   │   │   ├── sidebar-nav.tsx
│   │   │   └── header.tsx
│   │   ├── overview/                    → KPI cards, recent orders, low-stock widgets
│   │   ├── products/                    → Product form, variant manager, image gallery
│   │   ├── categories/                  → Category tree, drag-reorder
│   │   ├── brands/
│   │   ├── inventory/
│   │   ├── orders/
│   │   ├── customers/
│   │   ├── collections/
│   │   ├── discounts/
│   │   ├── reviews/
│   │   └── analytics/                   → Chart components
│   └── shop/
│       ├── layout/
│       │   ├── navbar.tsx
│       │   ├── category-menu.tsx        → shadcn NavigationMenu mega-menu
│       │   ├── mobile-sidebar.tsx       → Collapsible category sidebar
│       │   ├── search-drawer.tsx        → Top-sliding search drawer
│       │   ├── cart-drawer.tsx          → Sliding cart panel
│       │   └── footer.tsx
│       ├── home/                        → Homepage section components
│       ├── product/                     → PDP components (gallery, variant picker, reviews)
│       ├── category/                    → Category page grid, filters
│       ├── cart/
│       ├── checkout/
│       └── account/                     → Account page section components
└── lib/
    ├── auth/
    │   ├── auth.ts                      → Better-auth server instance, getSession, requireAuth, requireRole
    │   └── auth-client.ts               → Better-auth browser client (createAuthClient)
    ├── db/
    │   ├── index.ts                     → Prisma client singleton (adapter-pg)
    │   ├── queries/                     → Role-scoped Prisma reads, one file per feature
    │   └── actions/                     → Server action mutations, one file per feature
    ├── validations/                     → Zod schemas, one file per feature
    ├── handlers/
    │   ├── action.ts                    → action() — validates + authorises server actions
    │   └── error.ts                     → handleError() — typed error response formatter
    ├── config/
    │   ├── http-errors.ts               → RequestError, ValidationError, NotFoundError, etc.
    │   └── logger.ts                    → Pino logger (pino-pretty in dev, plain in prod)
    ├── stores/
    │   └── cart-store.ts                → Zustand guest cart, persisted to localStorage
    ├── storage/
    │   └── r2.ts                        → S3Client pointed at R2, presigned URL helpers
    ├── email/
    │   ├── index.ts                     → Resend client + send() wrapper
    │   └── templates/                   → React Email templates (order-confirm, shipped, etc.)
    ├── stripe/
    │   └── index.ts                     → Stripe client, createPaymentIntent helper
    ├── seo/
    │   ├── metadata.ts                  → generateMetadata factories per page type
    │   └── jsonld.ts                    → JSON-LD builders (Product schema)
    └── utils/
        ├── index.ts                     → Re-exports
        ├── format.ts                    → Currency, date, string formatters
        └── url.ts                       → URL and slug utility functions
```

---

## System Boundaries

| Folder             | Owns                                                                         |
| ------------------ | ---------------------------------------------------------------------------- |
| `app/`             | Pages and layouts only. No business logic. No direct Prisma calls.           |
| `components/`      | UI only. No data fetching. No direct DB calls. Receives data as props.       |
| `lib/db/queries/`  | All Prisma reads. Role-scoped. Called only from server components and pages. |
| `lib/db/actions/`  | All Prisma writes. Called only from client components via server actions.    |
| `lib/validations/` | Zod schemas only. Shared between server actions and client forms.            |
| `lib/auth/`        | Better-auth instance and session helpers only.                               |
| `lib/handlers/`    | Reusable wrappers and error utilities for server actions.                    |
| `lib/config/`      | App-wide infrastructure — logging and HTTP error classes.                    |
| `lib/stores/`      | Zustand stores only. No DB or auth imports.                                  |
| `lib/storage/`     | R2 / S3 SDK helpers only.                                                    |
| `lib/email/`       | Resend client and React Email templates only.                                |
| `lib/stripe/`      | Stripe SDK helpers only.                                                     |
| `lib/seo/`         | Metadata factories and JSON-LD builders only. No DB imports.                 |
| `lib/utils/`       | Pure utility functions. No DB, auth, or store imports.                       |
| `types/`           | Global TypeScript declarations only.                                         |
| `prisma/`          | Schema and seed script only.                                                 |

---

## Data Flow

### Page Render (Read)

```
Request hits page
        ↓
proxy.ts — layer 1: checks session cookie
  → no session + protected route → redirect /sign-in?callbackUrl=...
  → wrong role for route → redirect appropriate fallback
  → ok → continue
        ↓
Page (Server Component)
  → const session = await requireAuth()        ← second check, fine-grained
  → requireRole(session, "admin", "staff")     ← role guard where needed
  → const data = await getProducts(session.user.role, session.user.id, searchParams)
        ↓
lib/db/queries/products.ts
  → builds Prisma where clause based on role + searchParams
  → executes scoped Prisma query via adapter
  → returns typed data
        ↓
Page passes data as props to Client Components
        ↓
Client Components render UI (TanStack Table, charts, forms)
```

### Mutation (Write)

```
User submits form or clicks action in Client Component
        ↓
useTransition → startTransition(() => serverAction(formData))
isPending disables button, shows spinner
        ↓
Server Action in lib/db/actions/products.ts
        ↓
action({ params, schema, authorize: true }) from lib/handlers/action.ts
  → validates params against Zod schema
    → invalid → throws ValidationError → handleError returns typed error
  → checks session (authorize: true)
    → no session → returns UnauthorizedError
        ↓
Role check inside action body
  requireRole(session, "admin", "staff")
    → wrong role → throws ForbiddenError → handleError returns typed error
        ↓
Prisma write (create / update / delete)
        ↓
revalidatePath("/dashboard/products")
        ↓
Return { success: true, data } to client
        ↓
Client checks result.success
  → true  → Sonner toast success, optional redirect
  → false → Sonner toast with result.error.message
```

### Role-Scoped Fetch

```
Page calls query function with (role, userId, params)
        ↓
lib/db/queries/orders.ts
  → buildOrderWhere(role, userId, params)
      switch (role):
        "admin" → no scope filter, full access
        "staff" → same as admin (read access, no customer PII restrictions)
        "customer" → filter by order.userId = userId
  → applies searchParams (search, status filter, date range, pagination)
  → single Prisma query with combined where clause
  → returns only what the role is permitted to see
        ↓
Typed data returned directly to server component
```

---

## Proxy Strategy

`proxy.ts` at project root (Next.js 16 — not `middleware.ts`). Runs at the edge before route processing. Two layers:

**Layer 1 — Authentication**

- Unauthenticated request to `/account/*` → redirect `/sign-in?callbackUrl=<path+search>`
- Unauthenticated request to `/dashboard/*` → redirect `/sign-in`
- Authenticated user on `/sign-in`, `/sign-up`, `/forgot-password`:
  - role is admin/staff → redirect `/dashboard`
  - role is customer → redirect `/`

**Layer 2 — Role-based route protection**

- `/dashboard/*` — only admin and staff (customer → redirect `/`)
- `/dashboard/settings` and `/dashboard/management` — only admin (staff → redirect `/dashboard`)
- `/account/*` — only customer (admin/staff → redirect `/dashboard`)

Pages always perform their own session check. Proxy is the first line of defence, not the only one.

```ts
// proxy.ts
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await auth.api.getSession({ headers: request.headers });

  const isAuthPage = ["/sign-in", "/sign-up", "/forgot-password"].includes(
    pathname
  );
  const isDashboard = pathname.startsWith("/dashboard");
  const isAccount = pathname.startsWith("/account");
  const isAdminOnly =
    pathname.startsWith("/dashboard/settings") ||
    pathname.startsWith("/dashboard/management");

  // Redirect authenticated users away from auth pages
  if (session && isAuthPage) {
    const dest = session.user.role === "customer" ? "/" : "/dashboard";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  // Protect /account — customer only
  if (isAccount) {
    if (!session) {
      const url = new URL("/sign-in", request.url);
      url.searchParams.set("callbackUrl", pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
    if (session.user.role !== "customer") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Protect /dashboard — admin and staff only
  if (isDashboard) {
    if (!session) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    if (session.user.role === "customer") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (isAdminOnly && session.user.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

---

## Authentication Pattern

Better-auth v1.6 with Prisma adapter, credentials + Google OAuth, cookie-based sessions.

```ts
// lib/auth/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { UnauthorizedError, ForbiddenError } from "@/lib/config/http-errors";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh expiry once per day
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5-minute client-side cache
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: false, // never set by user directly
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
export type Role = "admin" | "staff" | "customer";

export const getSession = async (): Promise<Session | null> => {
  return auth.api.getSession({ headers: await headers() });
};

export const requireAuth = async (): Promise<Session> => {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  return session;
};

export const requireRole = (session: Session, ...roles: Role[]): void => {
  if (!roles.includes(session.user.role as Role)) throw new ForbiddenError();
};
```

```ts
// lib/auth/auth-client.ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
});
```

```ts
// app/api/auth/[...all]/route.ts
import { auth } from "@/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

---

## Server Action Pattern

Uses the `action()` helper from `lib/handlers/action.ts` (uploaded). All actions follow this exact shape.

```ts
// lib/db/actions/products.action.ts
"use server";

import { revalidatePath } from "next/cache";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import { requireRole } from "@/lib/auth/auth";
import { NotFoundError } from "@/lib/config/http-errors";
import { createProductSchema } from "@/lib/validations/product.validation";
import type { CreateProductInput } from "@/lib/validations/product.validation";

export async function createProduct(
  params: CreateProductInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createProductSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) return handleError(actionResult);

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    await prisma.product.create({ data: validated! });

    revalidatePath("/dashboard/products");
    return { success: true, data: null };
  } catch (error) {
    return handleError(error);
  }
}
```

Key rules:

- Always `"use server"` at top of file
- Always call `action()` first — it validates schema and checks session
- Always check `instanceof Error` before destructuring result
- Always call `requireRole()` inside the try block after the action() check
- Always call `revalidatePath()` on success before returning
- Always return `handleError(error)` in catch — never throw from an action
- Never use `validatedParams` — always use `actionResult.params` (already validated)

---

## Query Function Pattern

Role-scoped reads. One file per resource in `lib/db/queries/`.

```ts
// lib/db/queries/products.ts
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/lib/auth/auth";

interface ProductSearchParams {
  search?: string;
  categorySlug?: string;
  brandId?: string;
  page?: number;
  limit?: number;
}

export async function getProducts(
  role: Role,
  userId: string,
  params: ProductSearchParams
) {
  const where = buildProductWhere(role, userId, params);
  const limit = params.limit ?? 20;
  const skip = ((params.page ?? 1) - 1) * limit;

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { brand: true, category: true, variants: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip,
    }),
    prisma.product.count({ where }),
  ]);

  return { data, total, pages: Math.ceil(total / limit) };
}

function buildProductWhere(
  role: Role,
  _userId: string,
  params: ProductSearchParams
): Prisma.ProductWhereInput {
  const base: Prisma.ProductWhereInput = {
    ...(params.search && {
      OR: [
        { name: { contains: params.search, mode: "insensitive" } },
        { description: { contains: params.search, mode: "insensitive" } },
      ],
    }),
    ...(params.categorySlug && {
      category: { slug: params.categorySlug },
    }),
    ...(params.brandId && { brandId: params.brandId }),
  };

  // Admin and staff see all products regardless of status — including inactive
  // and unpublished ones — so they can manage inventory without storefront exposure.
  // Customers and guests always get { isActive: true, isPublished: true } appended.
  // isActive: false is the admin toggle that hides a product from the storefront
  // without deleting it. isPublished tracks draft vs live state.
  // Queries called from (shop) pages must pass the caller's role ("customer" for
  // guests too) so this filter applies automatically. Never hardcode isActive: true
  // in page-level code — the query function is the single source of that gate.
  switch (role) {
    case "admin":
    case "staff":
      return base;
    case "customer":
    default:
      return { ...base, isActive: true, isPublished: true };
  }
}
```

---

## Error Handling

**Uploaded files (source of truth):**

- `lib/config/http-errors.ts` — `RequestError`, `ValidationError`, `NotFoundError`, `ForbiddenError`, `UnauthorizedError`
- `lib/config/logger.ts` — Pino logger (pino-pretty in dev, plain JSON in prod/edge)
- `lib/handlers/error.ts` — `handleError(error, responseType?)` — logs and formats errors to `ActionResponse` or `NextResponse`
- `lib/handlers/action.ts` — `action({ params, schema, authorize })` — validates + authorises, returns context or `UnauthorizedError`

**Global fallbacks:**

- `app/error.tsx` — catches all unhandled errors not caught by feature-level boundaries
- `app/not-found.tsx` — catches all unmatched routes

**Server actions:**

- All errors caught and returned as typed `ActionResponse` via `handleError(error)`
- Never throw from a server action — always return the error response
- Client reads `result.success` and shows Sonner toast accordingly

**HTTP response shape:**

```ts
// Success
{ success: true, data: T }

// Failure
{ success: false, error: { message: string, details?: Record<string, string[]> }, status?: number }
```

---

## Loading States

No `loading.tsx` files anywhere. Loading is component-managed:

- Server actions → `useTransition` + `isPending` flag passed to buttons and form fields
- Form submission → same `isPending` disables all inputs during submit
- Toast feedback → Sonner fires on action return, both success and failure paths
- Optimistic patterns → used selectively for cart operations (Zustand guest cart updates immediately)

---

## Prisma v7 Setup

Prisma v7 ships as an ES module and requires a driver adapter. Key breaking changes from v6:

- `provider = "prisma-client"` (not `prisma-client-js`)
- `output` is required in the generator block — client no longer generates into `node_modules`
- `url` in the `datasource` block is deprecated — connection string moves to `prisma.config.ts`
- Requires `@prisma/adapter-pg` driver adapter for PostgreSQL
- Auto-seeding after `prisma migrate dev` is removed — must run seed explicitly
- `prisma generate` must be run explicitly — no longer runs automatically after migrate

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client"
  output   = "./generated/prisma"
}

datasource db {
  provider = "postgresql"
  // No url here — configured in prisma.config.ts
}
```

```ts
// prisma.config.ts (project root)
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

```ts
// lib/db/index.ts
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

Import path for generated client everywhere:

```ts
import { PrismaClient, type Prisma } from "@/generated/prisma/client";
```

To seed: `npx tsx prisma/seed.ts` (or via `npx prisma db seed` which calls `tsx prisma/seed.ts` per prisma.config.ts).

---

## SEO Conventions

Applied only to `(shop)` route group pages. Dashboard and auth pages are excluded via `robots.ts`.

### robots.ts

```ts
// app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/dashboard",
        "/sign-in",
        "/sign-up",
        "/forgot-password",
        "/api",
      ],
    },
    sitemap: `${process.env.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
  };
}
```

### sitemap.ts

```ts
// app/sitemap.ts — fetches all published categories, products, and collections
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // fetch categories, products, collections from DB
  // return array of { url, lastModified, changeFrequency, priority }
}
```

### generateMetadata pattern

```ts
// lib/seo/metadata.ts — factory functions per page type
export function buildProductMetadata(product: ProductWithCategory): Metadata {
  return {
    title: `${product.name} | Wardrobe`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.images[0]?.url],
      type: "website",
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/${product.category.slug}/${product.slug}`,
    },
  };
}
```

### JSON-LD on product pages

```ts
// lib/seo/jsonld.ts
export function buildProductJsonLd(product: ProductWithVariants) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((img) => img.url),
    brand: { "@type": "Brand", name: product.brand.name },
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      price: v.priceCents / 100,
      priceCurrency: "USD",
      availability:
        v.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    })),
  };
}
```

Inject into product page:

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify(buildProductJsonLd(product)),
  }}
/>
```

---

## Global Types

```ts
// types/index.d.ts
declare global {
  type ActionResponse<T = null> = { success: true; data: T } | ErrorResponse;

  type ErrorResponse = {
    success: false;
    error: {
      message: string;
      details?: Record<string, string[]>;
    };
    status?: number;
  };
}

export {};
```

---

## Invariants

Rules that must never be violated:

- **No Prisma calls outside `lib/db/`** — pages and components never import Prisma directly
- **No business logic in pages or components** — pages fetch and render; components render only
- **All reads go through `lib/db/queries/`** — never write inline Prisma queries in pages
- **All writes go through `lib/db/actions/`** — never mutate data from server components
- **Every server action calls `action()` first** — no bare try/catch blocks replacing the handler
- **Every server action validates with Zod before any DB write** — no unvalidated data reaches Prisma
- **Always use `actionResult.params` not raw input** — raw input is unvalidated, params has been parsed by Zod
- **All query functions scope by role and userId** — never return data the role is not permitted to see
- **No hardcoded hex values or raw Tailwind color classes** — use CSS variables from `ui-tokens.md`
- **`components/ui/` is never modified** — shadcn/ui components are used as-is
- **`lib/auth/auth-client.ts` is never imported in server components** — browser client on client side only
- **`lib/auth/auth.ts` is never imported in client components** — server auth on server side only
- **`revalidatePath()` is always called after every successful mutation** — stale data is never served
- **`proxy.ts` is not the only auth gate** — pages always perform their own session check
- **Role checks happen in both `proxy.ts` and inside server actions** — never rely on one layer alone
- **Prisma client always imported from `@/generated/prisma/client`** — never from `@prisma/client` (v7 breaking change)
- **`prisma.config.ts` is the only place for DATABASE_URL** — never put `url` back in `schema.prisma`
- **`prisma generate` must be run after every schema change** — it no longer runs automatically
