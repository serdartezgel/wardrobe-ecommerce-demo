# Library Docs

Project-specific usage patterns for every third-party library in Wardrobe. Read the relevant section before implementing any feature that touches these libraries.

---

## Before Using Any Library

Before implementing any feature that uses a third-party library:

1. **Check `agents.md`** — it lists every skill installed for this project. Skills take priority over this file.
2. **Read this file** — project-specific patterns and constraints that override general library knowledge.

Order of authority:
```
Skills via agents.md → This file (project rules) → General training knowledge
```

Never rely on general training knowledge alone for library APIs — they change frequently and training data may be outdated.

---

## Better Auth

**Covered by skills:** `better-auth-best-practices`, `create-auth-skill`

Read the skills first. This section covers only Wardrobe-specific configuration.

### Project Setup

```ts
// lib/auth/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { UnauthorizedError, ForbiddenError } from "@/lib/config/http-errors";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: false,
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
export type Role = "admin" | "staff" | "customer";

export const getSession = async (): Promise<Session | null> =>
  auth.api.getSession({ headers: await headers() });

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

### callbackUrl Redirect Pattern

```ts
// In sign-in server action — after successful auth:
const callbackUrl = searchParams.get("callbackUrl");
const role = session.user.role;

if (role === "admin" || role === "staff") {
  redirect("/dashboard");
} else {
  redirect(callbackUrl ?? "/");
}
```

### Rules

- `auth.ts` → server components and server actions only
- `auth-client.ts` → client components only — never import `auth.ts` here
- `role` field is always set server-side via `additionalFields` — never accept role from client input
- Admin/staff always redirect to `/dashboard` regardless of `callbackUrl`
- Customer redirects to `callbackUrl` if present, otherwise `/`

---

## Prisma

**Covered by skills:** `prisma-cli`, `prisma-client-api`, `prisma-database-setup`, `prisma-driver-adapter-implementation`

Read the skills first. This section covers Wardrobe-specific setup and v7 breaking changes.

### v7 Breaking Changes (critical)

| v6 pattern | v7 replacement |
|---|---|
| `provider = "prisma-client-js"` | `provider = "prisma-client"` |
| `url` in datasource block | Moved to `prisma.config.ts` |
| `import from "@prisma/client"` | `import from "@/generated/prisma/client"` |
| Auto-generate after migrate | Must run `prisma generate` manually |
| Auto-seed after migrate | Must run `npx tsx prisma/seed.ts` |
| No driver adapter needed | `@prisma/adapter-pg` required |

### Project Config

```ts
// prisma.config.ts (project root)
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
```

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client"
  output   = "./generated/prisma"
}

datasource db {
  provider = "postgresql"
  // No url here — in prisma.config.ts
}
```

```ts
// lib/db/index.ts
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

### Rules

- Always import from `@/generated/prisma/client` — never from `@prisma/client`
- Always run `npx prisma generate` after every schema change
- `lib/db/index.ts` is the only file that instantiates `PrismaClient`

---

## shadcn/ui

**Covered by skill:** `shadcn`

Read the skill first. This section covers Wardrobe-specific component patterns.

### Form Field Pattern

All forms use `Controller` + shadcn `Field`/`FieldLabel`/`FieldError` primitives. Never use the old `FormField`/`FormItem`/`FormMessage` pattern.

**Text input:**
```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { createProductSchema, type CreateProductInput } from "@/lib/validations/product.validation";
import { createProduct } from "@/lib/db/actions/product.action";

export function ProductForm() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<CreateProductInput>({
    resolver: zodResolver(createProductSchema),
    defaultValues: { name: "", slug: "", isActive: true, isPublished: false },
  });

  function onSubmit(values: CreateProductInput) {
    startTransition(async () => {
      const result = await createProduct(values);
      if (result.success) {
        toast.success("Product created.");
        form.reset();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-wrap gap-4">
      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Product Name</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="flex w-full justify-end gap-2">
        <Button type="submit" disabled={isPending} className="cursor-pointer">
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}
```

**Select:**
```tsx
<Controller
  name="brandId"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>Brand</FieldLabel>
      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
        <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
          <SelectValue placeholder="Select brand" />
        </SelectTrigger>
        <SelectContent>
          {brands.map((b) => (
            <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
    </Field>
  )}
/>
```

**Checkbox:**
```tsx
<Controller
  name="isActive"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
      <Checkbox
        id={field.name}
        checked={field.value}
        onCheckedChange={field.onChange}
        aria-invalid={fieldState.invalid}
      />
      <FieldLabel htmlFor={field.name}>Active</FieldLabel>
      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
    </Field>
  )}
/>
```

### Form Rules

- Always `Controller` + `Field`/`FieldLabel`/`FieldError` — never raw inputs or old `FormField` pattern
- Always `zodResolver` — never manual validation
- Always `useTransition` for submission — never `useState` for loading
- Always `data-invalid={fieldState.invalid}` on `Field` and `aria-invalid` on the input element
- Always provide `defaultValues` — prevents uncontrolled-to-controlled warnings
- Schema always imported from `lib/validations/[feature].validation.ts`

---

## @tanstack/react-table

**Version:** `8.x stable`

> ⚠️ **v9 is in alpha with a completely different API.** This project uses v8 stable. Do not use v9 patterns (`tableFeatures()`, `createFilteredRowModel()`).

### How We Use It

Dashboard tables fetch **all data** from the server and pass it as a prop. TanStack handles all sorting, filtering, searching, and pagination **client-side**. This is the opposite of the EduCore pattern — do not use `manualPagination`, `manualSorting`, or `manualFiltering`.

### Feature Table Pattern

```tsx
// components/dashboard/products/products-table.tsx
"use client";

import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
} from "@tanstack/react-table";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table/data-table";
import type { Role } from "@/lib/auth/auth";

interface ProductsTableProps {
  data: ProductRow[];
  role: Role;
}

export function ProductsTable({ data, role }: ProductsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");

  const columns: ColumnDef<ProductRow>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "brand",
      header: "Brand",
      cell: ({ row }) => row.original.brand.name,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => <ProductStatusBadge isActive={row.original.isActive} />,
    },
    // Role-gated action column — only rendered for roles with write access
    ...(role === "admin" || role === "staff"
      ? [{
          id: "actions",
          cell: ({ row }) => <ProductRowActions product={row.original} role={role} />,
        } satisfies ColumnDef<ProductRow>]
      : []),
  ];

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, columnVisibility, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return <DataTable table={table} />;
}
```

### Shared DataTable Wrapper

`components/shared/data-table/data-table.tsx` is a pure render component. It accepts a configured TanStack `table` instance and renders it. It owns: the table HTML structure, column visibility toggle button, and pagination controls.

```tsx
// components/shared/data-table/data-table.tsx
"use client";

import { flexRender, type Table } from "@tanstack/react-table";

interface DataTableProps<TData> {
  table: Table<TData>;
}

export function DataTable<TData>({ table }: DataTableProps<TData>) {
  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: global filter input + column visibility */}
      <DataTableToolbar table={table} />
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full">
          <thead className="sticky top-0 bg-card z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground"
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={table.getAllColumns().length}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No results found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-border hover:bg-muted/50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 text-sm text-foreground">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
```

### Rules

- Never use `manualPagination`, `manualSorting`, `manualFiltering` — client-side only for dashboard
- Never pass `rowCount` — it's for server-side pagination, not used here
- Always pass the fully-configured `table` instance to `DataTable` — never pass raw data
- `DataTable` never receives columns or data directly — only `table`
- Row action column always last, always role-gated

---

## nuqs

**Version:** `2.x`

> ⚠️ v2 requires `NuqsAdapter` in the root layout. v1 did not. Imports also changed: parsers are in `nuqs/server`, hooks in `nuqs`.

Used **only in `(shop)` pages**. Dashboard tables use TanStack internal state — never use nuqs in dashboard components.

### Root Layout Setup

```tsx
// app/layout.tsx
import { NuqsAdapter } from "nuqs/adapters/next/app";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
```

### Define Parsers Once Per Feature

```ts
// lib/search-params/product.search-params.ts
import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsString,
} from "nuqs/server"; // Import from nuqs/server — safe for both server and client bundles

export const productSearchParamsCache = createSearchParamsCache({
  q:        parseAsString.withDefault(""),
  page:     parseAsInteger.withDefault(1),
  limit:    parseAsInteger.withDefault(24),
  sort:     parseAsString.withDefault("createdAt"),
  order:    parseAsString.withDefault("desc"),
  brand:    parseAsString,
  size:     parseAsString,
  color:    parseAsString,
  minPrice: parseAsInteger,
  maxPrice: parseAsInteger,
});

export type ProductSearchParams = ReturnType<typeof productSearchParamsCache.parse>;
```

### Server Component Usage

```tsx
import { productSearchParamsCache } from "@/lib/search-params/product.search-params";
import type { SearchParams } from "nuqs/server";

export default async function CategoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const parsed = await productSearchParamsCache.parse(searchParams);
  const result = await getPublicProducts(parsed);
  // ...
}
```

### Client Component Usage

```tsx
"use client";

import { useQueryState, parseAsString } from "nuqs"; // hooks from "nuqs", not "nuqs/server"

export function BrandFilter({ brands }: { brands: Brand[] }) {
  const [brand, setBrand] = useQueryState(
    "brand",
    parseAsString.withOptions({ shallow: false }), // shallow: false = triggers server re-render
  );

  return (
    <select
      value={brand ?? ""}
      onChange={(e) => setBrand(e.target.value || null)} // null removes key from URL
    >
      <option value="">All Brands</option>
      {brands.map((b) => (
        <option key={b.id} value={b.slug}>{b.name}</option>
      ))}
    </select>
  );
}
```

### Rules

- `NuqsAdapter` must wrap root layout — without it hooks will throw
- Import parsers and `createSearchParamsCache` from `nuqs/server` — safe for both bundles
- Import `useQueryState`/`useQueryStates` hooks from `nuqs` — these carry `"use client"` internally
- Always `shallow: false` on filter/search updates — triggers server re-fetch of RSCs
- Always set to `null` to clear a param — never `""` or `"all"`
- Define parsers once in `lib/search-params/` — never inline in components or pages

---

## Zustand

**Version:** `5.x`

> ⚠️ **v5 breaking change:** Object/array selectors require `useShallow` — without it the component re-renders on every store update regardless of selected value. This was optional in v4, it is mandatory in v5 for object selectors.

### Guest Cart Store

```ts
// lib/stores/cart-store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

interface CartItem {
  variantId: string;
  productId: string;
  name: string;
  variantLabel: string; // e.g. "M / Black"
  priceCents: number;
  quantity: number;
  imageUrl: string;
  slug: string;
  categorySlug: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalCents: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i,
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity } : i,
          ),
        })),
      clearCart: () => set({ items: [] }),
      getTotalItems: () =>
        get().items.reduce((acc, i) => acc + i.quantity, 0),
      getTotalCents: () =>
        get().items.reduce((acc, i) => acc + i.priceCents * i.quantity, 0),
    }),
    {
      name: "wardrobe-guest-cart", // localStorage key
    },
  ),
);

// Pre-built selectors using useShallow — always use these instead of inline selectors
export const useCartItems = () => useCartStore(useShallow((s) => s.items));
export const useCartActions = () =>
  useCartStore(
    useShallow((s) => ({
      addItem: s.addItem,
      removeItem: s.removeItem,
      updateQuantity: s.updateQuantity,
      clearCart: s.clearCart,
    })),
  );
```

### Selector Usage

```tsx
"use client";
import { useCartItems, useCartActions } from "@/lib/stores/cart-store";

// ✓ Correct — uses pre-built useShallow selectors
export function CartDrawer() {
  const items = useCartItems();
  const { removeItem } = useCartActions();
  // ...
}

// ✗ Wrong — object selector without useShallow causes re-renders on every store update
const { items, removeItem } = useCartStore((s) => ({ items: s.items, removeItem: s.removeItem }));

// ✓ Scalar values are fine without useShallow
const itemCount = useCartStore((s) => s.items.length);
```

### Merge on Sign-In

After a customer signs in, guest cart items from localStorage are merged into the database cart:

```ts
// lib/db/actions/cart.action.ts — called immediately after successful sign-in
export async function mergeGuestCart(guestItems: CartItem[]): Promise<ActionResponse> {
  // ... upsert each item into the authenticated user's DB cart
  // clearCart() called on the Zustand store after merge completes
}
```

### Rules

- `useShallow` is required for all object and array selectors — scalar selectors are fine without it
- Guest cart only — authenticated cart is database-backed, not in Zustand
- Always `clearCart()` after successful merge on sign-in
- The `persist` middleware uses localStorage — Zustand store is never used in server components

---

## shadcn Charts (Recharts)

**Version:** Recharts `3.x` via shadcn/ui chart primitives

> ⚠️ **v3 breaking changes from v2:** `CategoricalChartState` removed, `activeIndex` prop removed from several components. If you see v2 patterns, do not use them.

### Required Pattern — Always Use ChartContainer

All charts must use shadcn's `ChartContainer`. Never use `ResponsiveContainer` from recharts directly.

```tsx
// components/dashboard/analytics/revenue-chart.tsx
"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig: ChartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
  orders: {
    label: "Orders",
    color: "var(--chart-2)",
  },
};

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <ChartContainer config={chartConfig} className="h-64 w-full">
      <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke="var(--color-revenue)" // resolves from chartConfig
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
```

### Chart Color Convention

Always use `var(--color-[key])` inside chart components — the key resolves from the `ChartConfig` object passed to `ChartContainer`. Chart config always uses tokens from `ui-tokens.md`:

```ts
const chartConfig: ChartConfig = {
  revenue:   { label: "Revenue",   color: "var(--chart-1)" },
  orders:    { label: "Orders",    color: "var(--chart-2)" },
  avgOrder:  { label: "Avg Order", color: "var(--chart-3)" },
  returns:   { label: "Returns",   color: "var(--chart-4)" },
  customers: { label: "Customers", color: "var(--chart-5)" },
};
```

### Rules

- Always use `ChartContainer` — never use Recharts `ResponsiveContainer` directly
- Always define a `ChartConfig` object — never hardcode colors inside chart JSX
- Always use `var(--color-[key])` for `stroke`/`fill` — resolves from the config
- Chart colors always map to `var(--chart-1)` through `var(--chart-5)` from `ui-tokens.md`
- Always include `ChartTooltip` with `ChartTooltipContent` — never custom tooltip JSX
- All chart components are `"use client"`

---

## Sonner

**Version:** latest

### Setup in Root Layout

```tsx
// app/layout.tsx
import { Toaster } from "sonner";

// Place inside body, outside ThemeProvider is fine
<Toaster position="bottom-right" richColors />
```

### Usage Pattern

Always read `result.success` before showing a toast — never assume success.

```ts
import { toast } from "sonner";

// In useTransition callback after server action:
const result = await createProduct(values);

if (result.success) {
  toast.success("Product created.");
} else {
  toast.error(result.error.message);
}

// Loading toast for async operations (e.g. image upload)
const toastId = toast.loading("Uploading image...");
// ... after completion:
toast.dismiss(toastId);
toast.success("Image uploaded.");
```

### Rules

- One `<Toaster />` in root layout only — never in nested layouts
- Always `richColors` — uses shadcn color tokens for success/error states
- Always check `result.success` before choosing `toast.success` vs `toast.error`
- Use `toast.loading` with a `toastId` for operations with unknown duration
- Never show raw error details from `result.error.details` — show `result.error.message` only

---

## next-themes

**Version:** `0.4.x`

### Setup in Root Layout

```tsx
// app/layout.tsx
import { ThemeProvider } from "next-themes";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

> ⚠️ `suppressHydrationWarning` on `<html>` is required — next-themes injects the class after hydration, causing a mismatch warning without it.

### ThemeToggle Component

Uses `useSyncExternalStore` instead of `useState` + `useEffect`. This is the correct React pattern for subscribing to external browser state — avoids the double-render that `useEffect` causes.

```tsx
// components/shared/theme-toggle.tsx
"use client";

import { useSyncExternalStore } from "react";
import { ComputerIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const subscribeToMount = (onStoreChange: () => void): (() => void) => {
  queueMicrotask(onStoreChange);
  return () => undefined;
};
const getMountedSnapshot = (): boolean => true;
const getServerMountedSnapshot = (): boolean => false;

export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getMountedSnapshot,
    getServerMountedSnapshot,
  );
  const { setTheme, theme } = useTheme();

  if (!mounted) return null;

  return (
    <Tooltip>
      <DropdownMenu>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label="Toggle theme"
              className="relative"
              size="icon"
              type="button"
              variant="ghost"
            >
              <SunIcon className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <MoonIcon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              className={cn(theme === "light" && "bg-primary text-primary-foreground")}
              onClick={() => setTheme("light")}
            >
              <SunIcon data-icon="inline-start" />
              Light
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(theme === "dark" && "bg-primary text-primary-foreground")}
              onClick={() => setTheme("dark")}
            >
              <MoonIcon data-icon="inline-start" />
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(theme === "system" && "bg-primary text-primary-foreground")}
              onClick={() => setTheme("system")}
            >
              <ComputerIcon data-icon="inline-start" />
              System
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <TooltipContent>Theme</TooltipContent>
    </Tooltip>
  );
}
```

### Rules

- Always `suppressHydrationWarning` on `<html>` — required
- Always `disableTransitionOnChange` on `ThemeProvider` — prevents flash during switch
- Always use `useSyncExternalStore` for mount detection — never `useState` + `useEffect`
- Return `null` while not mounted — never a placeholder element
- `attribute="class"` always set — shadcn uses `.dark` class for dark mode
- This exact component lives at `components/shared/theme-toggle.tsx` — do not duplicate it

---

## nextjs-toploader

**Version:** `3.x`

### Setup in Root Layout

```tsx
import NextTopLoader from "nextjs-toploader";

// Inside <body>, before ThemeProvider
<NextTopLoader color="var(--primary)" showSpinner={false} height={2} />
```

### App Router useRouter

When using `useRouter` in client components, import from `nextjs-toploader/app` — not `next/navigation`:

```tsx
// ✓ Triggers the top loader on navigation
import { useRouter } from "nextjs-toploader/app";

// ✗ Does NOT trigger the top loader
import { useRouter } from "next/navigation";
```

### Rules

- One instance only in root layout — never in nested layouts
- Always `showSpinner={false}` — conflicts with our layout
- Always `color="var(--primary)"` — never hardcode a color
- Always use `useRouter` from `nextjs-toploader/app`

---

## Stripe

**Version:** latest (`stripe` npm package)

> This project uses Stripe in **test mode only**. Never use live keys. Test card: `4242 4242 4242 4242`, any future date, any CVC.

### Client Setup

```ts
// lib/stripe/index.ts
import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  typescript: true,
});

export async function createCheckoutSession({
  customerEmail,
  lineItems,
  orderId,
}: {
  customerEmail: string;
  lineItems: Array<{ name: string; unitAmountCents: number; quantity: number }>;
  orderId: string;
}) {
  return stripe.checkout.sessions.create({
    ui_mode: "elements",
    mode: "payment",
    customer_email: customerEmail,
    line_items: lineItems.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: { name: item.name },
        unit_amount: item.unitAmountCents,
      },
      quantity: item.quantity,
    })),
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?orderId=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
    metadata: { orderId },
  });
}
```

### Checkout Flow

```
1. Customer submits order form
2. Server action creates Order (status: pending) + calls createCheckoutSession with `ui_mode: "elements"`
3. Returns { clientSecret } to client
4. Client mounts Stripe Checkout Elements (`CheckoutElementsProvider`)
5. Customer enters test card and confirms with `checkout.confirm()`
6. Stripe webhook → app/api/webhooks/stripe/route.ts
7. Webhook verifies signature, handles `checkout.session.completed`, updates Order status to confirmed, and clears the customer's cart
8. Success page also retrieves the stored Checkout Session and clears the cart if Stripe reports it paid, so local testing does not depend solely on webhook forwarding
9. revalidatePath on order pages
```

### Webhook Handler

```ts
// app/api/webhooks/stripe/route.ts
import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = (await headers()).get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const checkoutSession = event.data.object as Stripe.Checkout.Session;
    const orderId = checkoutSession.metadata?.orderId;
    // update order status to confirmed
  }

  return new Response(null, { status: 200 });
}
```

### Rules

- Always test mode — `STRIPE_SECRET_KEY` must be a `sk_test_` key
- Always verify webhook signature — never trust webhook payload without `constructEvent`
- Always pass `orderId` in `metadata` — links the Checkout Session back to our Order
- Never store full card details — Stripe handles PCI compliance
- Test card: `4242 4242 4242 4242` / any future date / any CVC

---

## Resend + React Email

**Version:** `resend` latest, `@react-email/components` latest

### Client Setup

```ts
// lib/email/index.ts
import { Resend } from "resend";
import type React from "react";

export const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendEmail({
  to,
  subject,
  react,
}: {
  to: string;
  subject: string;
  react: React.ReactElement;
}) {
  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!, // e.g. "Wardrobe <orders@yourdomain.com>"
    to,
    subject,
    react,
  });
}
```

### Emails Sent in This Project

| Trigger | Template | Subject |
|---|---|---|
| Order placed | `OrderConfirmEmail` | "Your Wardrobe order #[id]" |
| Order shipped | `OrderShippedEmail` | "Your order has shipped" |
| Return approved/rejected | `ReturnUpdateEmail` | "Update on your return request" |
| Password reset | `PasswordResetEmail` | "Reset your password" |

### Template Pattern

```tsx
// lib/email/templates/order-confirm.tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";

interface OrderConfirmEmailProps {
  customerName: string;
  orderId: string;
  totalCents: number;
}

export function OrderConfirmEmail({
  customerName,
  orderId,
  totalCents,
}: OrderConfirmEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your Wardrobe order has been confirmed.</Preview>
      <Body>
        <Container>
          <Heading>Order Confirmed</Heading>
          <Text>Hi {customerName}, your order #{orderId} is confirmed.</Text>
          <Text>Total: ${(totalCents / 100).toFixed(2)}</Text>
        </Container>
      </Body>
    </Html>
  );
}
```

### Rules

- All email sending goes through `sendEmail()` — never call `resend.emails.send()` directly
- Templates live in `lib/email/templates/` as `.tsx` files
- Always pass `react` prop — never `html` strings
- `RESEND_FROM_EMAIL` must be a verified domain in Resend dashboard
- Never send emails in dev without a test recipient — use Resend's test mode or a personal address

---

## @aws-sdk/client-s3 (Cloudflare R2)

**Version:** `@aws-sdk/client-s3` v3, `@aws-sdk/s3-request-presigner` v3

Cloudflare R2 is S3-compatible. Swap `R2_ENDPOINT` for an actual AWS endpoint to migrate to S3 with no code changes.

### Client Setup

```ts
// lib/storage/r2.ts
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const r2 = new S3Client({
  region: "auto", // R2 always uses "auto"
  endpoint: process.env.R2_ENDPOINT!, // https://<account-id>.r2.cloudflarestorage.com
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function uploadToR2(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string,
): Promise<string> {
  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  // Return public URL (R2 bucket must have public access enabled)
  return `${process.env.R2_PUBLIC_URL}/${key}`;
}

export async function deleteFromR2(key: string): Promise<void> {
  await r2.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
    }),
  );
}

export async function getPresignedUrl(key: string, expiresIn = 3600): Promise<string> {
  return getSignedUrl(
    r2,
    new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME!, Key: key }),
    { expiresIn },
  );
}
```

### Key Naming Convention

```ts
// Product images: products/{productId}/{uuid}.{ext}
// e.g. products/clx123abc/f8a2b1c3-uuid.webp
const key = `products/${productId}/${crypto.randomUUID()}.${ext}`;
```

### Required Env Vars

```
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=wardrobe-media
R2_PUBLIC_URL=https://pub-<hash>.r2.dev  # or custom domain
```

### Rules

- Always `region: "auto"` for R2 — any other value will fail
- Always use `crypto.randomUUID()` for image keys — never use original filenames
- `uploadToR2` and `deleteFromR2` are called only from server actions — never from client
- The public URL is stored in the DB — presigned URLs only for private buckets
- Convert `File` to `Buffer` before upload: `Buffer.from(await file.arrayBuffer())`

---

## Faker.js (Seed Script)

**Version:** `@faker-js/faker` latest

### Seed Script Pattern

```ts
// prisma/seed.ts
import { PrismaClient } from "@/generated/prisma/client"; // v7 import path
import { PrismaPg } from "@prisma/adapter-pg";
import { faker } from "@faker-js/faker";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  faker.seed(42); // always seed for reproducible data

  // Seed in dependency order:
  // 1. StoreSettings
  // 2. Brands
  // 3. Categories (top → leaf)
  // 4. Collections
  // 5. Admin + Staff users
  // 6. Customer users
  // 7. Products (with images, variants)
  // 8. Orders (with items)
  // 9. Reviews
  // 10. Coupons + Promotions

  // Use Promise.all for batch creates — never await in a loop
  const brands = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.brand.create({
        data: {
          name: faker.company.name(),
          slug: faker.helpers.slugify(faker.company.name()).toLowerCase(),
        },
      }),
    ),
  );
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

### Rules

- Always import from `@/generated/prisma/client` — not `@prisma/client` (Prisma v7)
- Always instantiate with `PrismaPg` adapter — same as app code
- Always `faker.seed(42)` at the top — reproducible data across runs
- Always seed in dependency order — never create a child before its parent
- Use `Promise.all` + `Array.from` for batch creates — never `await` in a loop
- Run with: `npx tsx prisma/seed.ts`

---

## Libraries Added During Build

This section grows as new libraries are added during implementation. Before adding any library, update the approved dependencies list in `code-standards.md` first.

| Library | Version | Added For |
|---|---|---|
| `nuqs` | 2.x | Type-safe URL search params for shop pages |
| `zustand` | 5.x | Guest cart state with localStorage persistence |
| `pino` + `pino-pretty` | latest | Server-side structured logging |
| `@hookform/resolvers` | latest | Zod + React Hook Form bridge |
| `shadcn` | latest | shadcn/ui CLI initialization and component installs |
| `radix-ui` | latest | shadcn radix-luma primitive package |
| `class-variance-authority` + `clsx` + `tailwind-merge` | latest | shadcn component composition |
| `tw-animate-css` | latest | shadcn Tailwind v4 animation layer |
| `@prisma/client` | 7.x | Runtime package required by generated Prisma v7 client |
| `@prisma/adapter-pg` + `pg` | latest | Prisma v7 PostgreSQL driver adapter |
| `tsx` | latest | TypeScript seed script runner |
| `dotenv` | latest | Env var loading for `prisma.config.ts` |
| `stripe` | latest | Test-mode payment integration |
| `@stripe/stripe-js` | latest | Stripe browser SDK for Payment Element confirmation |
| `@stripe/react-stripe-js` | latest | React bindings for Stripe Elements checkout UI |
| `resend` | latest | Transactional email delivery |
| `@react-email/components` | latest | React Email template components |
| `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` | v3 | Cloudflare R2 image storage |
