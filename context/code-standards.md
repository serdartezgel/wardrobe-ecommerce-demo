# Code Standards

Implementation rules and conventions for Wardrobe. Read before writing any code. These rules apply to every file in the project without exception.

---

## Engineering Mindset

The agent on this project operates as a senior engineer:

- **Think before implementing** — understand what is being built and why before writing a single line
- **Read context files first** — never assume, always verify against `architecture.md` and `project-overview.md`
- **Scope is sacred** — only build what the current feature requires. Never go beyond scope even if it seems helpful
- **Clean over clever** — simple, readable code that a junior developer can understand is always preferred
- **One thing at a time** — complete one feature fully before touching the next
- **Every feature must be verifiable** — if it cannot be tested immediately after implementation, it is incomplete

## Verification Workflow

- Do not run local HTTP smoke tests in this project. The user verifies routes manually in the browser.
- Always run `npm run build` with network approval because `next/font` fetches Google Fonts during production builds.
- Standard feature verification is `npx tsc --noEmit`, `npm run lint`, `npm run build` with network approval, and `git diff --check`.

---

## TypeScript

- Strict mode always on in `tsconfig.json` — no exceptions
- Never use `any` — use `unknown` and narrow the type properly
- Never use type assertions (`as SomeType`) unless absolutely necessary — add a comment explaining why
- All function parameters and return types explicitly typed
- Use `type` for object shapes, unions, and utility types
- Use `interface` only for extendable component props
- Use `const` by default — `let` only when reassignment is necessary
- All async functions must have proper error handling — never leave promises unhandled
- Use Prisma-generated types directly from `@/generated/prisma/client` — never redefine what Prisma already provides
- Shared global types live in `types/index.d.ts`

---

## Handlers, Errors, and Logger

These are the exact implementations used throughout the project. Never deviate from these patterns.

### HTTP Error Classes (`lib/config/http-errors.ts`)

```ts
export class RequestError extends Error {
  statusCode: number;
  errors?: Record<string, string[]>;

  constructor(
    statusCode: number,
    message: string,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "RequestError";
  }
}

export class ValidationError extends RequestError {
  constructor(fieldErrors: Record<string, string[]>) {
    const message = ValidationError.formatFieldErrors(fieldErrors);
    super(400, message, fieldErrors);
    this.name = "ValidationError";
    this.errors = fieldErrors;
  }

  static formatFieldErrors(errors: Record<string, string[]>): string {
    const formattedMessages = Object.entries(errors).map(
      ([field, messages]) => {
        const fieldName = field.charAt(0).toUpperCase() + field.slice(1);
        if (messages[0] === "Required") {
          return `${fieldName} is required.`;
        }
        return messages.join(" and ");
      }
    );
    return formattedMessages.join(", ");
  }
}

export class NotFoundError extends RequestError {
  constructor(resource: string) {
    super(404, `${resource} not found.`);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends RequestError {
  constructor(message: string = "Forbidden") {
    super(403, message);
    this.name = "ForbiddenError";
  }
}

export class UnauthorizedError extends RequestError {
  constructor(message: string = "Unauthorized") {
    super(401, message);
    this.name = "UnauthorizedError";
  }
}
```

### Logger (`lib/config/logger.ts`)

Uses `pino` with `pino-pretty` in development, plain JSON in production and edge runtimes.

```ts
import pino from "pino";

const isEdge = process.env.NEXT_RUNTIME === "edge";
const isProduction = process.env.NODE_ENV === "production";

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport:
    !isEdge && !isProduction
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            ignore: "pid,hostname",
            translateTime: "SYS:standard",
          },
        }
      : undefined,
  formatters: {
    level: (label) => ({ level: label.toUpperCase() }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export default logger;
```

### Action Handler (`lib/handlers/action.ts`)

```ts
"use server";

import { ZodError, ZodType, z } from "zod";
import type { Session } from "@/lib/auth/auth";
import { getSession } from "@/lib/auth/auth";
import { UnauthorizedError, ValidationError } from "@/lib/config/http-errors";
import { prisma } from "@/lib/db";

type ActionOptions<T> = {
  params?: T;
  schema?: ZodType<T>;
  authorize?: boolean;
};

type ActionContext<T> = {
  params: T | undefined;
  session: Session | null;
  prisma: typeof prisma;
};

const toFieldErrors = (error: ZodError): Record<string, string[]> => {
  const flattened = z.flattenError(error);
  const entries = Object.entries(flattened.fieldErrors).filter(
    (entry): entry is [string, string[]] => Array.isArray(entry[1])
  );
  return Object.fromEntries(entries);
};

async function action<T>({
  params,
  schema,
  authorize = false,
}: ActionOptions<T>): Promise<ActionContext<T> | UnauthorizedError> {
  let validatedParams = params;

  if (schema && params) {
    try {
      validatedParams = schema.parse(params);
    } catch (error) {
      if (error instanceof ZodError) {
        throw new ValidationError(toFieldErrors(error));
      }
      throw new Error("Schema validation failed.");
    }
  }

  let session: Session | null = null;
  if (authorize) {
    session = await getSession();
    if (!session) {
      return new UnauthorizedError();
    }
  }

  return { params: validatedParams, session, prisma };
}

export default action;
```

### Error Handler (`lib/handlers/error.ts`)

Supports both `"api"` (returns `NextResponse`) and `"server"` (returns plain object) response types.

```ts
import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { RequestError, ValidationError } from "@/lib/config/http-errors";
import logger from "@/lib/config/logger";

export type ResponseType = "api" | "server";

const toFieldErrors = (error: ZodError): Record<string, string[]> => {
  const flattened = z.flattenError(error);
  const entries = Object.entries(flattened.fieldErrors).filter(
    (entry): entry is [string, string[]] => Array.isArray(entry[1])
  );
  return Object.fromEntries(entries);
};

const formatResponse = (
  responseType: ResponseType,
  status: number,
  message: string,
  errors?: Record<string, string[]>
) => {
  const responseContent = {
    success: false,
    error: { message, details: errors },
  };
  return responseType === "api"
    ? NextResponse.json(responseContent, { status })
    : { status, ...responseContent };
};

const handleError = (error: unknown, responseType: ResponseType = "server") => {
  if (error instanceof RequestError) {
    logger.error(
      { err: error },
      `${responseType.toUpperCase()} Error: ${error.message}`
    );
    return formatResponse(
      responseType,
      error.statusCode,
      error.message,
      error.errors
    );
  }

  if (error instanceof ZodError) {
    const validationError = new ValidationError(toFieldErrors(error));
    logger.error(
      { err: error },
      `Validation Error: ${validationError.message}`
    );
    return formatResponse(
      responseType,
      validationError.statusCode,
      validationError.message,
      validationError.errors
    );
  }

  if (error instanceof Error) {
    logger.error(error.message);
    return formatResponse(responseType, 500, error.message);
  }

  logger.error({ err: error }, "An unexpected error has occurred.");
  return formatResponse(responseType, 500, "An unexpected error has occurred.");
};

export default handleError;
```

---

## Complete Server Action Pattern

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

Rules:

- Always `"use server"` at top of file
- Always call `action()` first and check `instanceof Error` before destructuring
- Always use `actionResult.params` (Zod-validated) — never use raw input params
- Always call `requireRole()` inside the try block, after destructuring
- Always call `revalidatePath()` before returning on success
- Always return `handleError(error)` in the catch — never throw from an action
- Never put `revalidatePath` inside the catch block

---

## Global Types (`types/index.d.ts`)

```ts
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

## Naming Conventions

| Thing               | Convention                | Example                                      |
| ------------------- | ------------------------- | -------------------------------------------- |
| Components          | PascalCase                | `ProductCard`, `OrderStatusBadge`            |
| Files (components)  | kebab-case                | `product-card.tsx`, `order-status-badge.tsx` |
| Files (actions)     | `[feature].action.ts`     | `product.action.ts`                          |
| Files (queries)     | `[feature].queries.ts`    | `product.queries.ts`                         |
| Files (validations) | `[feature].validation.ts` | `product.validation.ts`                      |
| Files (stores)      | `[feature]-store.ts`      | `cart-store.ts`                              |
| Server actions      | camelCase verb + noun     | `createProduct`, `updateOrderStatus`         |
| Query functions     | camelCase get + noun      | `getProducts`, `getOrderById`                |
| Zod schemas         | camelCase noun + Schema   | `createProductSchema`, `updateOrderSchema`   |
| Zod input types     | PascalCase noun + Input   | `CreateProductInput`, `UpdateOrderInput`     |
| Event handlers      | `handle` prefix           | `handleSubmit`, `handleDelete`               |
| Boolean props       | `is` / `has` prefix       | `isLoading`, `hasVariants`                   |
| Constants           | SCREAMING_SNAKE_CASE      | `ORDER_STATUSES`, `SHIPPING_TIERS`           |
| Enum values         | SCREAMING_SNAKE_CASE      | `OrderStatus.PENDING`                        |
| CSS variables       | `--color-` prefix         | `--color-stock-low`                          |

---

## File Structure Rules

- One component per file — never define multiple exported components in one file
- Feature-specific components live in `components/dashboard/[feature]/` or `components/shop/[feature]/`
- Shared cross-group components live in `components/shared/`
- `components/ui/` is never modified — shadcn components only
- Action files are named `[feature].action.ts` and live in `lib/db/actions/`
- Query files are named `[feature].queries.ts` and live in `lib/db/queries/`
- Validation files are named `[feature].validation.ts` and live in `lib/validations/`
- Never co-locate action/query logic with page files — always in `lib/`

---

## Component Structure Order

Every component file follows this order:

```ts
// 1. Imports (React → Next.js → third-party → internal)
// 2. Types / interfaces
// 3. Constants local to this file
// 4. Component function
//    a. Hooks (useState, useTransition, form hooks, store hooks)
//    b. Derived state / computed values
//    c. Event handlers (handle*)
//    d. Return JSX
// 5. Named export (never default export for components)
```

---

## Server Component Patterns

```tsx
// app/(dashboard)/dashboard/products/page.tsx
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getProducts } from "@/lib/db/queries/product.queries";
import { ProductsTable } from "@/components/dashboard/products/products-table";
import { productSearchParamsCache } from "@/lib/search-params/product.search-params";
import type { SearchParams } from "nuqs/server";

interface ProductsPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  // Dashboard: fetch ALL data — TanStack handles sort/filter/search/pagination
  const data = await getProducts(session.user.role, session.user.id);

  return (
    <main className="flex flex-col gap-6">
      <ProductsTable data={data} role={session.user.role} />
    </main>
  );
}
```

Rules:

- Always `await requireAuth()` at the top — never assume proxy.ts is sufficient
- Always call `requireRole()` immediately after `requireAuth()`
- Never import from `@/lib/auth/auth-client` in server components
- Never use `useState`, `useEffect`, or any hook in server components
- Pass data down as props — never fetch in client components

---

## Client Component Patterns

```tsx
"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteProduct } from "@/lib/db/actions/product.action";

interface DeleteProductButtonProps {
  productId: string;
}

export function DeleteProductButton({ productId }: DeleteProductButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteProduct({ id: productId });
      if (result.success) {
        toast.success("Product deleted.");
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="cursor-pointer"
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}
```

Rules:

- Always `"use client"` at the top
- Always use `useTransition` for server action calls — never `async` event handlers without it
- Always read `result.success` before showing toast — never assume success
- Never import from `@/lib/auth/auth` in client components — use `@/lib/auth/auth-client`
- Never fetch data with `useEffect` — data comes from server component props

---

## Zod Schema Conventions

```ts
// lib/validations/product.validation.ts
import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
  description: z.string().optional(),
  brandId: z.string().cuid(),
  categoryId: z.string().cuid(),
  isActive: z.boolean().default(true),
  isPublished: z.boolean().default(false),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = createProductSchema.partial().extend({
  id: z.string().cuid(),
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
```

Rules:

- One schema file per feature domain
- Always export both the schema and the inferred type
- Update schemas are always `base.partial().extend({ id })` — never rewrite fields
- Price values are always in cents (`Int`) — never floats
- Never use `.optional()` in create schemas for required fields — use `.min(1)` for strings

---

## Query Function Pattern

Two distinct return shapes depending on who calls the query.

### Dashboard queries — return full data array

Dashboard pages pass all rows to TanStack Table. TanStack handles sort, filter, search, and pagination client-side. No pagination metadata needed from the server.

```ts
// lib/db/queries/product.queries.ts
import { prisma } from "@/lib/db";
import type { Role } from "@/lib/auth/auth";

export async function getProducts(role: Role, userId: string) {
  const where = buildProductWhere(role, userId);

  const data = await prisma.product.findMany({
    where,
    include: {
      brand: true,
      category: true,
      _count: { select: { variants: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return data;
}
```

### Shop / server-side queries — return paginated result with `isNext`

Shop pages filter, search, and paginate on the server via URL search params. Always return `{ data, totalItems, isNext }`.

```ts
// lib/db/queries/product.queries.ts (shop variant)
import type { ProductSearchParams } from "@/lib/search-params/product.search-params";

type PaginatedResult<T> = {
  data: T[];
  totalItems: number;
  isNext: boolean;
};

export async function getPublicProducts(
  params: ProductSearchParams
): Promise<PaginatedResult<ProductWithDetails>> {
  const limit = params.limit ?? 24;
  const skip = ((params.page ?? 1) - 1) * limit;
  const where = buildPublicProductWhere(params);

  const [data, totalItems] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { brand: true, category: true, images: { take: 1 } },
      orderBy: buildProductOrderBy(params.sort, params.order),
      take: limit,
      skip,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data,
    totalItems,
    isNext: skip + data.length < totalItems,
  };
}
```

Rules:

- Dashboard query functions take `(role, userId)` and return `T[]` directly
- Shop query functions take parsed `SearchParams` object and return `PaginatedResult<T>`
- `isNext` is only returned from shop/server-side queries — never from dashboard queries
- Always use `Promise.all` for parallel data + count in paginated queries
- Role scoping always happens inside the query via a `buildWhere` helper — never in the page
- Never throw in query functions — errors bubble to the page error boundary

---

## nuqs — URL Search Param Conventions

Used **only for shop pages** (`(shop)` route group). Dashboard tables use TanStack internal state — no nuqs.

### Setup — wrap root layout

```tsx
// app/layout.tsx
import { NuqsAdapter } from "nuqs/adapters/next/app";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
```

### Define search params once per feature

```ts
// lib/search-params/product.search-params.ts
import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";

export const productSearchParamsCache = createSearchParamsCache({
  q: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(24),
  sort: parseAsString.withDefault("createdAt"),
  order: parseAsString.withDefault("desc"),
  brand: parseAsString,
  size: parseAsString,
  color: parseAsString,
  minPrice: parseAsInteger,
  maxPrice: parseAsInteger,
});

export type ProductSearchParams = ReturnType<
  typeof productSearchParamsCache.parse
>;
```

### Server component — parse once at page level

```tsx
// app/(shop)/[categorySlug]/page.tsx
import { productSearchParamsCache } from "@/lib/search-params/product.search-params";
import type { SearchParams } from "nuqs/server";

interface CategoryPageProps {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<SearchParams>;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { categorySlug } = await params;
  const parsed = await productSearchParamsCache.parse(searchParams);

  const result = await getPublicProducts(parsed);
  // ...
}
```

### Client component — update URL state

```tsx
"use client";

import { useQueryState, parseAsString } from "nuqs";

export function BrandFilter({ brands }: { brands: Brand[] }) {
  const [brand, setBrand] = useQueryState(
    "brand",
    parseAsString.withOptions({ shallow: false }) // shallow: false triggers server re-fetch
  );

  return (
    <select
      value={brand ?? ""}
      onChange={(e) => setBrand(e.target.value || null)} // null removes the key from URL
    >
      <option value="">All Brands</option>
      {brands.map((b) => (
        <option key={b.id} value={b.slug}>
          {b.name}
        </option>
      ))}
    </select>
  );
}
```

Rules:

- Always set `shallow: false` on filters and search — this tells nuqs to trigger a server re-render
- Set value to `null` (not `""` or `"all"`) to remove a param from the URL
- Always define parsers in `lib/search-params/[feature].search-params.ts` — never inline in components
- Import parsers/cache from `nuqs/server` in shared files; import hooks from `nuqs` in `"use client"` files only
- Never use nuqs in dashboard pages or dashboard components

### URL Search Param Reference (shop pages)

| Param      | Parser           | Default       | Purpose                                  |
| ---------- | ---------------- | ------------- | ---------------------------------------- |
| `q`        | `parseAsString`  | `""`          | Full-text search query (debounced 300ms) |
| `page`     | `parseAsInteger` | `1`           | Current page                             |
| `limit`    | `parseAsInteger` | `24`          | Items per page                           |
| `sort`     | `parseAsString`  | `"createdAt"` | Sort field                               |
| `order`    | `parseAsString`  | `"desc"`      | `asc` or `desc`                          |
| `brand`    | `parseAsString`  | `null`        | Brand slug filter                        |
| `size`     | `parseAsString`  | `null`        | Size variant filter                      |
| `color`    | `parseAsString`  | `null`        | Color variant filter                     |
| `minPrice` | `parseAsInteger` | `null`        | Min price in cents                       |
| `maxPrice` | `parseAsInteger` | `null`        | Max price in cents                       |

---

## Dashboard Table Pattern (TanStack — client-side)

Dashboard tables receive all data as props from the server. TanStack Table handles everything client-side.

```tsx
// components/dashboard/products/products-table.tsx
"use client";

import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table/data-table";
import type { Role } from "@/lib/auth/auth";

interface ProductsTableProps {
  data: ProductRow[];
  role: Role;
}

export function ProductsTable({ data, role }: ProductsTableProps) {
  const columns: ColumnDef<ProductRow>[] = [
    // feature-specific column definitions
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return <DataTable table={table} />;
}
```

`DataTable` (in `components/shared/data-table/data-table.tsx`) is a pure render component — it accepts a fully configured TanStack `table` instance and renders it. It owns column visibility toggling and the pagination UI. It never owns data, sorting logic, or filtering logic.

---

## Import Rules

- Always use `@/` path alias — never use relative imports that go up more than one level (`../../`)
- Import order: React → Next.js → third-party → internal (`@/lib`, `@/components`, `@/types`)
- No barrel exports outside `components/ui/` — always import directly from the source file
- Never use default exports for components — always named exports
- `lib/auth/auth.ts` → server components and actions only
- `lib/auth/auth-client.ts` → client components only
- `@/generated/prisma/client` → only inside `lib/db/` — never imported elsewhere

---

## Comments

- No comments explaining what the code does — code must be self-explanatory
- Comments only for why — explaining a non-obvious architectural or business decision
- Never leave TODO comments in committed code
- Never use `console.log` — always use `logger` from `@/lib/config/logger`

---

## Approved Dependencies

Never install a new package without a clear reason. Check first:

1. Does shadcn/ui already have this component?
2. Does Next.js already provide this functionality?
3. Is there a simpler native solution?

| Package                                              | Purpose                                                  |
| ---------------------------------------------------- | -------------------------------------------------------- |
| `next`                                               | Framework                                                |
| `react`, `react-dom`                                 | UI runtime                                               |
| `typescript`                                         | Language                                                 |
| `prisma`                                             | ORM CLI and schema tooling                               |
| `@prisma/client`                                     | Prisma generated client runtime (do not import directly) |
| `@prisma/adapter-pg`                                 | Prisma v7 PostgreSQL driver adapter                      |
| `pg`                                                 | PostgreSQL connection pool                               |
| `better-auth`                                        | Authentication (credentials + Google OAuth)              |
| `tailwindcss`                                        | Styling                                                  |
| `shadcn`                                             | shadcn/ui CLI                                            |
| `class-variance-authority`, `clsx`, `tailwind-merge` | shadcn component composition                             |
| `tw-animate-css`                                     | shadcn animation utilities for Tailwind v4               |
| `react-hook-form`                                    | Form state management                                    |
| `@hookform/resolvers`                                | Zod resolver bridge for React Hook Form                  |
| `zod`                                                | Schema validation                                        |
| `@tanstack/react-table`                              | Dashboard data tables (client-side)                      |
| `nuqs`                                               | Type-safe URL search params (shop pages)                 |
| `recharts`                                           | Charts (via shadcn Charts)                               |
| `lucide-react`                                       | Icon system                                              |
| `sonner`                                             | Toast notifications                                      |
| `next-themes`                                        | Dark / light / system mode                               |
| `zustand`                                            | Guest cart state, client-side UI state                   |
| `@aws-sdk/client-s3`                                 | Cloudflare R2 image storage (S3-compatible SDK)          |
| `resend`                                             | Transactional email delivery                             |
| `@react-email/components`                            | React Email template components                          |
| `stripe`                                             | Stripe test-mode payment integration                     |
| `@stripe/stripe-js`                                  | Stripe browser SDK for Payment Element confirmation      |
| `@stripe/react-stripe-js`                             | React bindings for Stripe Elements checkout UI           |
| `pino`, `pino-pretty`                                | Structured server-side logging                           |
| `@faker-js/faker`                                    | Seed data generation                                     |
| `tsx`                                                | TypeScript seed script runner (`npx tsx prisma/seed.ts`) |
| `nextjs-toploader`                                   | Page transition progress bar                             |
| `dotenv`                                             | Env var loading for `prisma.config.ts`                   |

Do not install any other package without updating this list first.

---

## Do Nots

- Never use `any` — fix the type
- Never use `useEffect` to fetch data — use server components and query functions
- Never call Prisma directly in a component or page — always go through `lib/db/`
- Never write inline validation in actions — always use Zod schemas from `lib/validations/`
- Never use bare try/catch in action files — always wrap with `handleError`
- Never use `console.log` — use `logger`
- Never hardcode role strings or magic strings — use constants or typed enums
- Never hardcode the store/shop name in app UI, metadata, emails, export filenames, or docs examples that represent runtime behavior — read it from `StoreSettings` via `getStoreBranding()` or pass that value through props.
- Never skip `revalidatePath` after a successful mutation
- Never mix `"use client"` and server-only imports in the same file
- Never use `useEffect` for mutations — always `useTransition`
- Never construct query strings manually — use nuqs hooks and parsers
- Never use nuqs in dashboard components — TanStack Table owns all dashboard table state
- Never set a nuqs param to `""` or `"all"` to clear it — always set to `null`
- Never set `shallow: true` (default) on shop filter updates — always `shallow: false` to trigger server re-fetch
- Never use `isNext` in dashboard query functions — only shop/server-side queries return `isNext`
- Never return pagination metadata from dashboard queries — TanStack derives it from the full data array
- Never use default exports for components — always named exports
- Never barrel export from folders other than `components/ui/`
- Never import from `@prisma/client` — import from `@/generated/prisma/client` (Prisma v7)
- Never install a new package without updating the approved dependencies list
