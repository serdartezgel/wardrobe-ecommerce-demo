# UI Rules

Concise rules for building Wardrobe UI. Covers both the `(shop)` storefront and `(dashboard)` admin layouts. Keep the UI consistent across all pages and roles.

---

## Fonts

Always import both fonts via `next/font/google` in `app/fonts.ts`. Never use system fonts or `<link>` tags.

```ts
import { Inter, Noto_Serif } from "next/font/google";

export const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
export const notoSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-heading",
});
```

Apply both variable classes to the `<body>` tag in the root layout:

```tsx
<body className={`${inter.variable} ${notoSerif.variable} font-sans`}>
```

- Headings (h1, h2, h3), product names, and display text → `font-heading` (Noto Serif)
- All other text, labels, buttons, inputs, badges → `font-sans` (Inter)

---

## Global Layout Constraint

Both shop and dashboard content is constrained to `max-w-screen-2xl` (1536px) and centered via `mx-auto`. Use this on the inner content wrapper, not the outermost layout shell. Padding inside content areas is listed per layout below.

---

## Shop Layout — `(shop)/layout.tsx`

### Top Navigation Bar

Three-zone horizontal bar. Full width, `h-16`, `bg-background`, `border-b border-border`, `sticky top-0 z-50`.

```
┌────────────────────────────────────────────────────────┐
│  [Hamburger / Category Menu]  [LOGO]  [🔍][🌙][👤][🛒] │
└────────────────────────────────────────────────────────┘
```

**Left zone:**
- **Desktop** — shadcn `NavigationMenu` mega-menu. First item always: **Deals** (static, `/deals`). Remaining: dynamic categories up to 3 levels rendered as dropdown panels.
- **Mobile** — Hamburger icon button (`variant="ghost"`, `size="icon"`) triggers the mobile sidebar drawer.

**Centre zone:**
- Logo image or wordmark. Links to `/`. Always perfectly centred using `absolute left-1/2 -translate-x-1/2`.

**Right zone (left to right):**
1. Search icon → opens search drawer (slides down from top)
2. Theme toggle dropdown → light / dark / system (desktop only; on mobile lives in sidebar)
3. User icon → if authenticated: dropdown (Profile, Orders, Addresses, Wishlist, destructive Sign Out); if guest: direct link to `/sign-in`
4. Cart icon → opens custom non-modal cart panel, shows item count badge when `count > 0`

All right-zone icon buttons: `variant="ghost"`, `size="icon"`, `cursor-pointer`.

### Mobile Sidebar

Triggered by hamburger button. Uses shadcn `Sheet` from the left.

Contents top to bottom:
- Close button
- Logo
- Category tree (all levels, collapsible accordion per top-level category)
- Divider
- Account links (Sign In / account nav if authenticated)
- Theme toggle

### Search Drawer

Triggered by search icon. Slides down from the top of the viewport, full width. Contains a single large search input that auto-focuses on open. Submits to `/search?q=...`. Close on Escape or clicking outside.

### Cart Drawer

Triggered by cart icon. Use a custom non-modal panel, not shadcn `Sheet` or `Drawer`, so the shop remains usable while the cart is open.

Desktop behavior:
- Top navbar remains visible and unchanged.
- Panel lives in the shop content layer below the navbar, aligned to the right.
- Panel overlays the content without pushing the page or shifting the centered logo.
- No backdrop, focus trap, or inert main layout.

Mobile behavior:
- Top navbar remains visible.
- Panel opens downward from beneath the navbar and can occupy the remaining viewport height.
- The panel scrolls internally.

Contents:
- Title "Your Cart" + item count
- Scrollable line item list (image, name, variant, qty stepper, remove)
- Subtotal
- "Checkout" button (primary) and "Continue Shopping" link
- Feature 07: guest Zustand cart only; authenticated DB cart and guest merge are completed in Feature 28

### Footer

Below page content, `bg-muted`, full width. Contains links, brand info, social icons. Not sticky.

### Shop Content Width

Inner content inside pages: `max-w-screen-2xl mx-auto px-4 md:px-6 lg:px-8`.

---

## Dashboard Layout — `(dashboard)/layout.tsx`

### Sidebar

Uses shadcn collapsible `Sidebar` component.

- **Desktop expanded:** icons + labels, `w-64`
- **Desktop collapsed (icon-only):** `w-16`, labels hidden
- **Mobile:** hidden by default, slide-over drawer from left triggered by hamburger in header
- `bg-sidebar`, `border-r border-sidebar-border`
- Active nav item: `bg-sidebar-primary text-sidebar-primary-foreground`
- Inactive nav item: `text-sidebar-foreground`, hover: `bg-sidebar-accent text-sidebar-accent-foreground`
- Never show labels in icon-only mode
- Admin-only items (Management, Settings) are conditionally rendered — never rendered for staff, not just hidden

### Dashboard Header

Fixed top bar, `h-14`, `bg-background`, `border-b border-border`, `sticky top-0 z-40`.

**Left side:** Breadcrumb trail showing current location (`Home > Products > Edit`). Uses shadcn `Breadcrumb`.

**Right side (left to right):**
1. Theme toggle dropdown (light / dark / system)
2. Notifications bell icon → shadcn `DropdownMenu` listing recent admin/staff alerts (low stock, new orders, pending reviews). "Mark all as read" at top. Empty state: text only.
3. User avatar → shadcn `DropdownMenu` with: user name + role badge, "View Store" link, "Profile" link (`/dashboard/profile`), "Sign Out"

All header icon buttons: `variant="ghost"`, `size="icon"`, `cursor-pointer`.

### Dashboard Content Width

Inner content wrapper: `max-w-screen-2xl mx-auto px-4 md:px-6 lg:px-8 py-6`.

---

## Page Structure Templates

### Dashboard Feature Page

Every dashboard feature page follows this exact three-row structure. The header breadcrumb shows location — do not repeat the page title inside page content.

```
┌─────────────────────────────────────────────────────────┐
│ Row 1 — Page actions                                     │
│ [Optional description text]     [Primary Action Button]  │
├─────────────────────────────────────────────────────────┤
│ Row 2 — Table controls                                   │
│ [Search] [Filter] [Filter]       [Column Visibility]     │
├─────────────────────────────────────────────────────────┤
│ Row 3 — Content                                          │
│ TanStack Table                                           │
│                                [Pagination]              │
└─────────────────────────────────────────────────────────┘
```

- **Row 1:** optional description left, primary action right (e.g. "Add Product"). Hide the entire row if the role has no write access and there's no description.
- **Row 2:** search input and filter dropdowns left, column visibility toggle right. Dashboard controls drive local TanStack Table state (not URL params).
- **Row 3:** full table with pagination below. Always show pagination even on last page.

### Shop Category / Search Page

```
┌─────────────────────────────────────────────────────────┐
│ Category name (h1, font-heading) + breadcrumb            │
├─────────────────────────────────────────────────────────┤
│ Filter bar: [Search] [Brand ▾] [Size ▾] [Price ▾] [Sort ▾] │
│             Active filter pills                [Clear]   │
├─────────────────────────────────────────────────────────┤
│ Product grid (responsive columns)                        │
│                                                          │
│ [Pagination]                                             │
└─────────────────────────────────────────────────────────┘
```

Filters are a horizontal bar above the grid (not a left sidebar). All filters sync with URL search params. Grid: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`.

### Product Detail Page (PDP)

```
┌─────────────────────────────────────────────────────────┐
│ Breadcrumb                                               │
├──────────────────────┬──────────────────────────────────┤
│                      │ Brand name (muted)                │
│  Image gallery       │ Product name (h1, font-heading)   │
│  (main + thumbs)     │ Price                             │
│                      │ Variant picker (color, size)       │
│                      │ Stock badge                       │
│                      │ Add to Cart / Wishlist            │
│                      │ Short description                 │
├──────────────────────┴──────────────────────────────────┤
│ Tabs: Description | Details | Reviews                    │
└─────────────────────────────────────────────────────────┘
```

Left column (gallery): `lg:w-1/2`. Right column (details): `lg:w-1/2`. Stacked on mobile. Image gallery: large main image + scrollable row of thumbnails below.

### Account Page

Shop nav + footer wraps all account pages. Account pages have an additional left sidebar nav for account sections (Profile, Orders, Addresses, Wishlist, Reviews). Content to the right.

```
┌────────────────┬────────────────────────────────────────┐
│ Account nav    │ Page content                           │
│ · Profile      │ (h2 heading + content)                 │
│ · Orders       │                                        │
│ · Addresses    │                                        │
│ · Wishlist     │                                        │
│ · Reviews      │                                        │
└────────────────┴────────────────────────────────────────┘
```

Account sidebar collapses to a horizontal tab bar on mobile.

---

## Tables

### Dashboard Tables — TanStack Table (client-side)

Dashboard tables fetch all data server-side and pass it as a prop to the TanStack Table component. TanStack handles all sorting, filtering, searching, and pagination in the browser. No server round-trips for table interactions.

- No alternating row colors — single background, rows separated by `border-b border-border`
- Column headers: `text-xs font-medium uppercase text-muted-foreground`
- Row text: `text-sm text-foreground`
- Row hover: `hover:bg-muted/50`
- Row actions: last column, `DropdownMenu` triggered by `MoreHorizontal` icon (`variant="ghost"`, `size="icon"`, `cursor-pointer`)
- Sticky header: `sticky top-0 bg-card z-10`
- Column visibility toggle via TanStack Table's `getToggleAllColumnsVisibilityHandler`
- Empty state: centered muted text only — no icons, no CTA buttons

### Shop Pages — Server-side with URL Search Params

Category pages, search results, and collection pages use URL search params to drive server-side query functions. No client-side data filtering.

- All filter changes update the URL → trigger a server re-fetch
- Pagination via URL `page` param
- Active filter pills shown above grid, each pill has an `×` to remove that filter
- "Clear all" link resets to base URL

### URL Search Param Conventions (Shop pages)

| Param | Purpose | Example |
|---|---|---|
| `q` | Search query (debounced 300ms) | `?q=running+shoes` |
| `page` | Current page (default: 1) | `?page=2` |
| `limit` | Items per page (default: 24) | `?limit=48` |
| `sort` | Sort field | `?sort=price` |
| `order` | `asc` or `desc` | `?order=asc` |
| `brand` | Brand filter | `?brand=nike` |
| `size` | Size filter | `?size=M` |
| `color` | Color filter | `?color=black` |
| `minPrice` | Min price (cents) | `?minPrice=2000` |
| `maxPrice` | Max price (cents) | `?maxPrice=10000` |

---

## Forms

All forms use React Hook Form + Zod. Forms live inside shadcn `Dialog` unless the form is a full page (e.g. create product).

- Simple forms: `sm:max-w-lg`
- Complex forms (product, variant management): full page at `/dashboard/products/new` and `/dashboard/products/[id]`
- Dialog content: `overflow-y-auto max-h-[90vh]` for mobile scrollability
- Form fields: `flex flex-wrap gap-4` — fields wrap naturally on smaller screens
- Each field uses shadcn `Controller` + `Field` / `FieldLabel` / `FieldError` pattern
- Error message below field: `text-destructive text-xs`
- Submit button: `variant="default"`, `cursor-pointer`, full width at dialog bottom
- Cancel button: `variant="outline"`, `cursor-pointer`, next to submit
- While submitting: button shows spinner + `disabled` via `isPending` from `useTransition`
- Never close a dialog on submission error — keep open and show the field errors

---

## Badges

All status and type badges use pill shape:

```tsx
className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
```

Always use semantic token pairs from `ui-tokens.md`:
- Background → `-subtle` variant (`bg-order-pending-subtle`)
- Text → base token (`text-order-pending`)

Never use solid color backgrounds for badges — always the `-subtle` variant.

---

## Empty States

Minimal text only inside tables and grids — no icons, no illustrations, no CTA buttons.

```tsx
<p className="text-center text-sm text-muted-foreground py-8">
  No products found.
</p>
```

Keep the message short and specific to the resource. Never show raw database error messages to users.

---

## Cards

shadcn `Card` component for all content containers.

- Always `bg-card` — never colored card backgrounds
- Color lives inside cards via badges, text, and status indicators — never on the card surface
- Product cards on storefront: image top, name (`font-heading`), price, optional badge (sale, new)
- KPI cards on dashboard overview: icon + label + value + optional trend indicator

---

## Responsive Breakpoints

| Breakpoint | Shop nav | Dashboard sidebar | Content padding | Product grid |
|---|---|---|---|---|
| Mobile `< 768px` | Hamburger + drawer | Hidden, drawer on open | `px-4` | 2 columns |
| Tablet `768–1024px` | Hamburger + drawer | Icon-only collapsed | `px-6` | 3 columns |
| Desktop `> 1024px` | Full mega-menu | Expanded by default | `px-8` | 4 columns |

Tables on mobile and tablet: wrap in `overflow-x-auto` — never break the layout.

---

## Do Nots

- Never use raw Tailwind color classes (`bg-green-500`, `text-gray-600`) — use tokens only
- Never define colors in `tailwind.config.ts` — use `@theme` in `globals.css`
- Never filter or sort dashboard data on the server for table interactions — TanStack handles it client-side
- Never use URL search params for dashboard table state — URL params are for shop pages only
- Never fetch or filter shop page data on the client — all filtering goes through URL params and server query functions
- Never show raw error messages to users — always human-readable text
- Never add icons, illustrations, or CTAs to empty states — text only
- Never use colored card backgrounds — color lives inside cards only
- Never close a form dialog on submission error — keep open and show errors
- Never hardcode oklch, hex, rgb, or hsl values — use CSS variable tokens
- Never use arbitrary Tailwind values when a canonical class exists (`h-[420px]` → `h-105`)
- Never omit `cursor-pointer` on buttons, icon buttons, and clickable cards
- Never render admin-only sidebar items for staff — conditional render, not hidden with CSS
- Never use `loading.tsx` — handle loading states inside components with `isPending`
- Never place the theme toggle in the shop top nav on mobile — it lives in the mobile sidebar
- Never implement the shop cart as a modal `Sheet` or `Drawer` that disables the underlying storefront
- Never use a left-sidebar filter layout for shop product grids — always a horizontal filter bar above the grid
