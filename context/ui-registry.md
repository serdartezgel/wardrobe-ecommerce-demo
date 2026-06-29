# UI Registry

Living document. Updated after every custom component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

shadcn/ui components are never listed here. This registry tracks only custom components built for Wardrobe.

---

## How to Use

**Before building any component:**

1. Check if a similar component already exists in the list below
2. If yes — reuse it. Match its exact file path, props, and class patterns. Do not rebuild it or create a variant with a different name.
3. If no — build it following `ui-rules.md` and `ui-tokens.md`, then immediately add an entry below.

**After building any custom component:**
Add an entry under the correct group in the Components section using this exact format:

```
### ComponentName
- **File:** `components/[group]/[filename].tsx`
- **Used on:** [page or feature where this is used]
- **Props:** `prop: Type` — description (one per line)
- **Key classes:** exact Tailwind/token classes that define this component's visual identity
- **Notes:** any constraints, variants, or patterns another agent must know before using this
```

Only add a component once. If you extend an existing component with a new prop or variant, update its existing entry — do not create a duplicate.

---

## Components

_(Agent populates this section during the build. Do not add placeholder entries.)_

### ThemeToggle
- **File:** `components/shared/theme-toggle.tsx`
- **Used on:** Feature 05 root providers; intended for storefront and dashboard layout controls.
- **Props:** None.
- **Key classes:** `relative`, `bg-primary text-primary-foreground`, `scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90`, `absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0`
- **Notes:** Uses shadcn Radix `DropdownMenu` and `Tooltip` composition with `asChild`, never Base UI `render`. Uses `useSyncExternalStore` for mount detection and returns `null` before mount to avoid theme hydration mismatch.

### AuthCard
- **File:** `components/shop/auth/auth-card.tsx`
- **Used on:** Feature 06 auth pages: `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`.
- **Props:** `storeName: string` — settings-backed brand name rendered above the auth card.
- **Props:** `title: string` — card heading.
- **Props:** `description: string` — muted explanatory copy below the heading.
- **Props:** `children: ReactNode` — auth form or placeholder content.
- **Key classes:** `min-h-svh`, `bg-muted/30`, `max-w-md`, `font-heading text-3xl font-bold uppercase text-primary`, `text-center`
- **Notes:** Establishes the centered auth-page shell. Uses one shadcn `Card` per auth page and keeps all form UI inside `CardContent`; future auth pages should reuse this wrapper instead of creating a new centered card layout.

### SignInForm
- **File:** `components/shop/auth/sign-in-form.tsx`
- **Used on:** `/sign-in`.
- **Props:** `callbackUrl?: string` — safe post-auth redirect target for customer users.
- **Props:** `storeName: string` — settings-backed brand name for account creation copy.
- **Key classes:** `flex flex-col gap-6`, `text-sm text-muted-foreground`, `font-medium text-foreground underline-offset-4 hover:text-primary hover:underline`, `cursor-pointer`
- **Notes:** Client component using React Hook Form, Zod, shadcn `FieldGroup`/`Field`/`FieldLabel`/`FieldError`, Sonner toasts, and `useRouter` from `nextjs-toploader/app`. Credentials redirect by narrowed role; Google OAuth routes through `/auth/callback` so admin/staff still land on `/dashboard`.

### SignUpForm
- **File:** `components/shop/auth/sign-up-form.tsx`
- **Used on:** `/sign-up`.
- **Props:** `callbackUrl?: string` — safe post-auth redirect target for customer users.
- **Key classes:** `flex flex-col gap-6`, `text-sm text-muted-foreground`, `font-medium text-foreground underline-offset-4 hover:text-primary hover:underline`, `cursor-pointer`
- **Notes:** Matches `SignInForm` composition and spacing. User role is never accepted from client input; Better Auth server config supplies the customer default.

### ForgotPasswordForm
- **File:** `components/shop/auth/forgot-password-form.tsx`
- **Used on:** `/forgot-password`.
- **Props:** None.
- **Key classes:** `flex flex-col gap-6`, `text-center`, `text-sm text-muted-foreground`, `font-medium text-foreground underline-offset-4 hover:text-primary hover:underline`, `cursor-pointer`
- **Notes:** Email-only reset request form. Calls Better Auth `requestPasswordReset` with `/reset-password` as the callback target, then replaces the form with a neutral success message.

### ShopShell
- **File:** `components/shop/layout/shop-shell.tsx`
- **Used on:** Feature 07 `(shop)` layout wrapper.
- **Props:** `branding: ShopBranding` — settings-backed store name and logo URL for shell branding.
- **Props:** `categories: ShopCategory[]` — category tree for navigation.
- **Props:** `user: ShopUser` — simplified session user for shop menus.
- **Props:** `children: ReactNode` — active shop route content.
- **Key classes:** `min-h-svh`, `bg-background text-foreground`, `max-w-screen-2xl`, `px-4 md:px-6 lg:px-8`, `py-6`
- **Notes:** Owns cart panel open state and keeps the cart panel in the content layer below the sticky navbar. Future shop pages should rely on this content wrapper rather than adding their own page-width shell.

### Navbar
- **File:** `components/shop/layout/navbar.tsx`
- **Used on:** Feature 07 shop layout.
- **Props:** `branding: ShopBranding` — settings-backed store name and logo URL.
- **Props:** `categories: ShopCategory[]` — category tree for desktop and mobile navigation.
- **Props:** `user: ShopUser` — controls guest/customer/admin menu items.
- **Props:** `isCartOpen: boolean` — cart panel state for `aria-expanded`.
- **Props:** `onCartOpenChange: (open: boolean) => void` — toggles the cart panel.
- **Key classes:** `sticky top-0 z-50 h-16`, `border-b border-border bg-background`, `absolute left-1/2 -translate-x-1/2`, `font-heading text-2xl font-bold uppercase tracking-normal text-primary`, `cursor-pointer`
- **Notes:** Three-zone shop nav. Store name comes from Store Settings, is absolutely centered, uppercase, primary-colored, and truncates before colliding with the action zones. Right-side icon actions use shadcn `Tooltip`; guest account icon links directly to `/sign-in`, while authenticated customers get Profile, Orders, Addresses, Wishlist, and destructive Sign Out. Account dropdown items use primary-tint focus colors to match the category menus. Theme toggle and account menu are desktop-only here and move to `MobileSidebar` on mobile. User sign-out uses Better Auth client sign-out plus router refresh.

### CategoryMenu
- **File:** `components/shop/layout/category-menu.tsx`
- **Used on:** Desktop shop navbar.
- **Props:** `categories: ShopCategory[]` — top-level categories with nested children.
- **Props:** `maxCategories?: number` — optional cap for compact desktop navigation.
- **Props:** `showDeals?: boolean` — controls whether the static `/deals` entry is rendered.
- **Key classes:** `w-120`, `grid-cols-2 gap-3`, `data-open:bg-primary/10 data-open:text-primary`, `data-popup-open:bg-primary/10 data-popup-open:text-primary`, `hover:bg-primary/10 hover:text-primary`, `rounded-2xl border border-primary/20 bg-primary/10 p-4 hover:bg-primary/15`, `font-heading text-lg font-semibold text-primary`, `text-sm text-muted-foreground`
- **Notes:** Renders static `/deals` first, then dynamic level-1 categories via shadcn `NavigationMenu` by default. The compact desktop navbar uses `showDeals={false}` and `maxCategories={3}` between `lg` and 1349px so the centered brand does not overlap navigation. Open category triggers, dropdown links, and the dropdown hero link use a primary-tinted treatment to make active menus feel more polished while staying token-based. Level-2 and level-3 links are shown inside dropdown panels.

### MobileSidebar
- **File:** `components/shop/layout/mobile-sidebar.tsx`
- **Used on:** Mobile shop navbar.
- **Props:** `branding: ShopBranding` — settings-backed store name and logo URL.
- **Props:** `categories: ShopCategory[]` — category tree for accordion links.
- **Props:** `user: ShopUser` — account links for guest/customer state.
- **Props:** `children: ReactNode` — hamburger trigger.
- **Key classes:** `border-b border-border p-4`, `flex flex-1 flex-col gap-5 overflow-y-auto p-4`, `rounded-2xl`, `hover:bg-muted`, `text-sm font-medium`
- **Notes:** Uses shadcn `Sheet` from the left and Radix `Accordion`; does not use the dashboard Sidebar component. Contains the mobile theme toggle. Customer sessions show account links, admin/staff sessions show a Dashboard link, and guests show Sign In/Create Account.

### SearchDrawer
- **File:** `components/shop/layout/search-drawer.tsx`
- **Used on:** Shop navbar search action.
- **Props:** `storeName: string` — settings-backed name used in the accessible sheet title.
- **Props:** `children: ReactNode` — search icon trigger.
- **Key classes:** `mx-auto`, `max-w-screen-2xl`, `px-4 py-6 md:px-6 lg:px-8`
- **Notes:** Uses shadcn `Sheet` from the top because global search is a focused action. The search icon trigger is wrapped with shadcn `Tooltip`. Search form behavior and product suggestions are delegated to `GlobalSearchInput`; valid search submissions close the sheet before navigating.

### GlobalSearchInput
- **File:** `components/shop/search/global-search-input.tsx`
- **Used on:** Feature 26 navbar search drawer and reusable storefront global search entry points.
- **Props:** `initialQuery?: string` — optional starting query value.
- **Props:** `autoFocus?: boolean` — focuses the search field after mount.
- **Props:** `placeholder?: string` — input placeholder text.
- **Props:** `className?: string` — optional form wrapper classes.
- **Props:** `inputClassName?: string` — optional input classes.
- **Props:** `onSearch?: () => void` — optional callback after a valid search submit.
- **Key classes:** `relative flex w-full items-center gap-3`, `h-12 pl-9 text-base`, `absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-3xl border border-border bg-popover shadow-lg`, `size-14 rounded-2xl border border-border bg-muted`
- **Notes:** Client component that submits Enter/Search button to `/search?q=...` and loads up to 5 active/published product suggestions below the input. Empty queries keep the submit button disabled. Suggestions link directly to PDP routes and keep empty/loading states as text-only rows.

### CartPanel
- **File:** `components/shop/layout/cart-panel.tsx`
- **Used on:** Feature 07 shop layout cart interaction; Feature 28 full cart implementation.
- **Props:** `customerCart: CartView | null` — authenticated customer cart loaded by the shop layout.
- **Props:** `isOpen: boolean` — controls visibility.
- **Props:** `onClose: () => void` — closes the panel from buttons and links.
- **Props:** `onCustomerCartChange: (cart: CartView) => void` — updates the shell-held customer cart after server actions.
- **Props:** `user: ShopUser` — selects guest, customer, or store-team cart mode.
- **Key classes:** `fixed inset-x-0 top-16 bottom-0`, `md:absolute md:top-4 md:right-4`, `pointer-events-none`, `pointer-events-auto`, `bg-card shadow-xl`, `md:w-105 md:rounded-3xl md:border`, `border-border`
- **Notes:** Custom non-modal panel, not shadcn `Sheet` or `Drawer`. No backdrop or focus trap; top navbar remains visible; storefront behind the panel stays usable. Guests read and mutate the Zustand cart, customers mutate the database cart through server actions, and admin/staff see a view-only team message with no cart data.

### CartInitializer
- **File:** `components/shop/cart/cart-initializer.tsx`
- **Used on:** Feature 28 shop layout cart merge.
- **Props:** `enabled: boolean` — only true for signed-in customer sessions.
- **Props:** `onCartMerged: (cart: CartView) => void` — replaces the shell-held cart after merge succeeds.
- **Key classes:** None; renders `null`.
- **Notes:** Client bridge that merges guest Zustand cart items into the authenticated database cart after the customer session exists, then clears the guest store. It intentionally does not run for admin/staff sessions.

### Footer
- **File:** `components/shop/layout/footer.tsx`
- **Used on:** Feature 07 shop layout.
- **Props:** `branding: ShopBranding` — settings-backed store name and logo URL.
- **Key classes:** `bg-muted`, `max-w-screen-2xl`, `px-4 py-10 md:px-6 lg:px-8`, `font-heading text-2xl font-bold`, `text-sm leading-6 text-muted-foreground`, `grid gap-8`
- **Notes:** Professional placeholder footer with settings-backed store name, Help/About/Policies link groups, newsletter email field, and icon buttons. Links are intentionally placeholder routes until their pages exist.

### DashboardSidebar
- **File:** `components/dashboard/layout/sidebar.tsx`
- **Used on:** Feature 08 dashboard layout.
- **Props:** `branding: StoreBranding` — settings-backed store name and logo URL.
- **Props:** `role: "admin" | "staff"` — controls admin-only navigation visibility.
- **Key classes:** `h-14`, `border-b border-sidebar-border`, `border-t border-sidebar-border p-3`, `group-data-[collapsible=icon]:p-2`, `group-data-[collapsible=icon]:hidden`, `bg-primary/10 text-primary`
- **Notes:** Composes the shadcn `Sidebar` primitive with `collapsible="icon"` and delegates nav item filtering to `DashboardSidebarNav`. The sidebar header height matches the dashboard header in expanded and icon modes, the expanded/collapsed brand reads from Store Settings, and the footer toggle uses a visible `Collapse Sidebar` label when expanded.

### DashboardSidebarNav
- **File:** `components/dashboard/layout/sidebar-nav.tsx`
- **Used on:** Feature 08 dashboard layout.
- **Props:** `role: "admin" | "staff"` — filters Management and Settings before render for staff.
- **Key classes:** `cursor-pointer rounded-md`, `hover:bg-sidebar-primary/50`, `data-active:bg-sidebar-primary/50`, `data-active:hover:bg-sidebar-primary/60`
- **Notes:** Client component using `usePathname()` for active links. `SidebarMenuButton` receives `tooltip` so labels remain available in icon-only collapsed mode, and active/hover states use sidebar primary backgrounds while preserving the default sidebar text contrast.

### DashboardSidebarToggle
- **File:** `components/dashboard/layout/sidebar-toggle.tsx`
- **Used on:** Feature 08 dashboard layout sidebar footer.
- **Props:** None.
- **Key classes:** `hidden w-full cursor-pointer justify-start md:inline-flex`, `group-data-[collapsible=icon]:size-8`, `group-data-[collapsible=icon]:hidden`
- **Notes:** Client component using `useSidebar()` for the dashboard footer control. Expanded mode shows `Collapse Sidebar`; icon mode hides the label and relies on the tooltip/aria label.

### DashboardHeader
- **File:** `components/dashboard/layout/header.tsx`
- **Used on:** Feature 08 dashboard layout.
- **Props:** `notifications: DashboardNotifications` — low-stock, pending-order, and pending-review counts.
- **Props:** `user: { name: string; email: string; image?: string | null; role: "admin" | "staff" }` — dashboard account dropdown data.
- **Key classes:** `sticky top-0 z-40 h-14`, `border-b border-border bg-background`, `max-w-screen-2xl`, `cursor-pointer`
- **Notes:** Owns breadcrumb rendering, notification dropdown, and user avatar dropdown. All icon-only controls, including sidebar trigger, theme toggle, notifications, and avatar dropdown, are tooltip-wrapped.

### DataTable
- **File:** `components/shared/data-table/data-table.tsx`
- **Used on:** Feature 09 Audit Log table and future dashboard TanStack tables.
- **Props:** `table: Table<TData>` — fully configured TanStack table instance; wrapper never receives raw rows or columns.
- **Props:** `toolbarFilters?: ReactNode` — optional table-specific filter controls rendered beside global search.
- **Key classes:** `flex flex-col gap-4`, `rounded-3xl border border-border bg-card`, `h-24 text-center text-muted-foreground`
- **Notes:** Pure client render wrapper. Owns the global search input, column visibility dropdown, table shell, empty state, and pagination. Dashboard feature tables must configure TanStack state client-side and pass the table instance in; never use manual pagination/sorting/filtering. Search resets pagination to the first page. Toolbar filters wrap on narrow screens and pagination controls can wrap instead of squeezing the layout. Because `reactCompiler: true` is enabled and TanStack Table exposes compiler-incompatible mutable APIs, shared table files use `use no memo` so table state updates render visually.

### SettingsTabs
- **File:** `components/dashboard/settings/settings-tabs.tsx`
- **Used on:** Feature 09 `/dashboard/settings`.
- **Props:** `activeTab: "general" | "tax-shipping" | "audit-log"` — active URL-backed tab.
- **Props:** `children: ReactNode` — server-rendered content for the active tab only.
- **Key classes:** `w-full justify-start overflow-x-auto`, `mt-4`
- **Notes:** Uses shadcn Tabs with Link-backed triggers for `?tab=general`, `?tab=tax-shipping`, and `?tab=audit-log`. The page branches on the active tab before fetching, so hidden tab content is not mounted or fetched.

### GeneralSettingsForm
- **File:** `components/dashboard/settings/general-settings-form.tsx`
- **Used on:** Feature 09 General settings tab.
- **Props:** `settings: StoreSettingsView` — singleton store settings with parsed shipping tiers.
- **Key classes:** `flex flex-col gap-3`, `size-20`, `rounded-3xl border border-border bg-muted`, `w-80 max-w-full`, `pb-6`, `justify-end border-t`
- **Notes:** Full shadcn Card composition with React Hook Form, Zod, Field/FieldLabel/FieldError, Sonner toasts, and disabled submit spinner. Logo preview uses Next Image with `unoptimized`; upload is attempted only when a file is selected and R2 env values exist. Logo file input uses a visually hidden native input with a fixed-width outline button label and truncated filename line.

### TaxShippingForm
- **File:** `components/dashboard/settings/tax-shipping-form.tsx`
- **Used on:** Feature 09 Tax & Shipping settings tab.
- **Props:** `settings: StoreSettingsView` — current tax percent and parsed shipping tiers.
- **Key classes:** `flex flex-col gap-3`, `rounded-3xl border border-border p-3`, `pb-6`, `justify-end border-t`
- **Notes:** Uses React Hook Form `useFieldArray` for shipping tiers. Fee and free-over inputs are stored in cents to match checkout calculations and `shippingTiersJson`.

### ShippingTierRow
- **File:** `components/dashboard/settings/shipping-tier-row.tsx`
- **Used on:** Feature 09 Tax & Shipping settings tab.
- **Props:** `control: Control<TaxShippingSettingsInput>` — React Hook Form control.
- **Props:** `index: number` — field array row index.
- **Props:** `canRemove: boolean` — disables removing the final required tier.
- **Props:** `onRemove: () => void` — removes this field array row.
- **Key classes:** `grid gap-3 rounded-3xl border border-border p-3`, `md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]`
- **Notes:** Compact editable row with token borders and rounded radius matching dashboard cards. Numeric inputs intentionally store cents, not dollars.

### AuditLogTable
- **File:** `components/dashboard/settings/audit-log-table.tsx`
- **Used on:** Feature 09 Audit Log settings tab.
- **Props:** `data: AuditLogRow[]` — audit rows with resolved actor display name.
- **Key classes:** `font-medium`, `text-xs text-muted-foreground`, `max-h-80 overflow-auto rounded-3xl bg-muted p-4`, `w-36`
- **Notes:** First consumer of shared `DataTable`. Uses TanStack client-side sort/search/pagination, explicit global search across audit fields, a role dropdown filter, reset control, role badge display, and a shadcn Dialog for before/after JSON details.

### KpiCard
- **File:** `components/dashboard/overview/kpi-card.tsx`
- **Used on:** Feature 10 `/dashboard` overview KPI grid; Feature 11 `/dashboard/categories` category KPI grid; Feature 12 `/dashboard/brands` brand KPI grid; Feature 13 `/dashboard/products` product KPI grid; Feature 14 `/dashboard/inventory` inventory KPI grid; Feature 15 `/dashboard/collections` collection KPI grid; Feature 16 `/dashboard/discounts` discount KPI grids; Feature 17 `/dashboard/orders` order KPI grid; Feature 18 `/dashboard/customers` customer KPI grid; Feature 19 `/dashboard/reviews` review KPI grid.
- **Props:** `icon: LucideIcon` — visual identifier rendered in a primary-tinted circle.
- **Props:** `label: string` — muted KPI label.
- **Props:** `value: string` — formatted KPI value.
- **Props:** `helper: string` — short muted explanation below the value.
- **Key classes:** `flex flex-row items-center justify-between gap-4 pb-2`, `text-sm font-medium text-muted-foreground`, `rounded-full bg-primary/10 p-2 text-primary`, `font-heading text-3xl font-semibold`, `text-xs text-muted-foreground`
- **Notes:** Full shadcn Card composition for compact dashboard metrics. Values use heading font; labels and helper text stay muted. Icon color must remain token-based and passed as a Lucide component, not a string key.

### ProductsManager
- **File:** `components/dashboard/products/products-manager.tsx`
- **Used on:** Feature 13 `/dashboard/products`.
- **Props:** `products: ProductRow[]` — dashboard product rows with catalog, price, stock, and status summaries.
- **Props:** `role: "admin" | "staff"` — controls admin-only delete affordances.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`, `w-full cursor-pointer sm:w-auto`
- **Notes:** Owns the products action row and admin delete dialog state. The product table remains a client-side TanStack table; create/edit navigation goes to full pages rather than dialogs.

### ProductsTable
- **File:** `components/dashboard/products/products-table.tsx`
- **Used on:** Feature 13 `/dashboard/products`.
- **Props:** `data: ProductRow[]` — full product row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `role: "admin" | "staff"` — passed to row actions for admin-only delete.
- **Props:** `onDelete: (product: ProductRow) => void` — opens the delete dialog.
- **Key classes:** `flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted`, `min-w-56`, `text-xs text-muted-foreground`, `text-stock-low`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out. Toolbar filters are dashboard-local native selects for brand, category, active status, and publish status; no URL params or manual TanStack flags.

### ProductRowActions
- **File:** `components/dashboard/products/product-row-actions.tsx`
- **Used on:** Feature 13 `/dashboard/products`.
- **Props:** `product: ProductRow` — row being acted on.
- **Props:** `role: "admin" | "staff"` — hides delete for staff.
- **Props:** `onDelete: (product: ProductRow) => void` — delete callback.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn `DropdownMenu` with grouped items. Edit navigates to `/dashboard/products/[id]`, active-state changes call a server action with Sonner feedback, and delete is rendered only for admin.

### ProductStatusBadge
- **File:** `components/dashboard/products/product-status-badge.tsx`
- **Used on:** Feature 13 products table.
- **Props:** `status: "active" | "inactive" | "published" | "draft" | "featured"` — product status label to render.
- **Key classes:** `rounded-full`, `bg-product-active-subtle text-product-active`, `bg-product-inactive-subtle text-product-inactive`, `bg-product-draft-subtle text-product-draft`, `bg-primary/10 text-primary`
- **Notes:** Thin token-based wrapper around shadcn `Badge`. Publication state and active state are intentionally separate badges because `isActive` and `isPublished` control different storefront gates.

### DeleteProductDialog
- **File:** `components/dashboard/products/delete-product-dialog.tsx`
- **Used on:** Feature 13 `/dashboard/products`.
- **Props:** `target: ProductRow | null` — product selected for deletion.
- **Props:** `onOpenChange: (open: boolean) => void` — closes dialog.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn Dialog as the project has not installed AlertDialog. Server action enforces admin-only access and blocks deletion when product variants are already used in carts or orders.

### ProductForm
- **File:** `components/dashboard/products/product-form.tsx`
- **Used on:** Feature 13 `/dashboard/products/new` and `/dashboard/products/[id]`.
- **Props:** `mode: "create" | "edit"` — controls create/update action and initial slug behavior.
- **Props:** `options: ProductFormOptions` — brand and leaf-category options.
- **Props:** `product?: ProductDetail` — existing product values for edit mode.
- **Key classes:** `flex flex-col gap-6`, `grid gap-4 lg:grid-cols-2`, `rounded-3xl border border-border p-3`, `sticky bottom-0 flex flex-col gap-3 border-t border-border bg-background py-4 sm:flex-row sm:justify-end`
- **Notes:** Full-page React Hook Form + Zod form. Publication is controlled by footer buttons (`Save as Draft`, `Publish`) rather than an `isPublished` toggle. `Cancel` opens a shadcn Dialog when the form is dirty and warns that unsaved changes will be lost. Variant editing is inline via `useFieldArray`; image management keeps existing image ordering/removal local until submit and appends new R2 uploads.

### InventoryManager
- **File:** `components/dashboard/inventory/inventory-manager.tsx`
- **Used on:** Feature 14 `/dashboard/inventory`.
- **Props:** `inventory: InventoryRow[]` — full variant inventory rows passed to the client-side table.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`
- **Notes:** Owns the inventory action/description row and table placement. There is no create button or dialog because inventory is edited inline at the SKU row level.

### InventoryTable
- **File:** `components/dashboard/inventory/inventory-table.tsx`
- **Used on:** Feature 14 `/dashboard/inventory`.
- **Props:** `data: InventoryRow[]` — full variant inventory array for client-side TanStack sorting, search, filtering, and pagination.
- **Key classes:** `min-w-64`, `font-medium`, `text-xs text-muted-foreground`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out. Toolbar filters are dashboard-local native selects for stock status, brand, and category; no URL params or manual TanStack flags.

### InventoryStockCell
- **File:** `components/dashboard/inventory/inventory-stock-cell.tsx`
- **Used on:** Feature 14 inventory table stock column.
- **Props:** `variantId: string` — variant being updated.
- **Props:** `sku: string` — display label used in accessible labels and toasts.
- **Props:** `stock: number` — initial stock count.
- **Key classes:** `h-auto cursor-pointer gap-2 px-2 py-1 font-medium`, `flex min-w-36 items-center gap-2`, `w-24`, `cursor-pointer`
- **Notes:** Inline editor saves on blur, Enter, or check button; Escape or cancel button restores the current value. Successful updates call the inventory server action, refresh the route, and show Sonner feedback.

### InventoryStockStatusBadge
- **File:** `components/dashboard/inventory/inventory-stock-status-badge.tsx`
- **Used on:** Feature 14 inventory table stock status column.
- **Props:** `status: "in" | "low" | "out"` — derived stock status.
- **Key classes:** `bg-stock-in-subtle text-stock-in`, `bg-stock-low-subtle text-stock-low`, `bg-stock-out-subtle text-stock-out`
- **Notes:** Thin token-based wrapper around shadcn `Badge`. Status is derived from `stock === 0`, `stock <= lowStockThreshold`, otherwise in stock; no separate database status field exists.

### CollectionsManager
- **File:** `components/dashboard/collections/collections-manager.tsx`
- **Used on:** Feature 15 `/dashboard/collections`.
- **Props:** `collections: CollectionRow[]` — dashboard collection rows with product assignments.
- **Props:** `products: CollectionProductOption[]` — published active products available for assignment.
- **Props:** `role: "admin" | "staff"` — controls admin-only delete affordances.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`, `w-full cursor-pointer sm:w-auto`
- **Notes:** Owns the collections action row plus create/edit and delete dialog state. KPIs live on the page before this manager so the action row remains below metrics.

### CollectionsTable
- **File:** `components/dashboard/collections/collections-table.tsx`
- **Used on:** Feature 15 `/dashboard/collections`.
- **Props:** `data: CollectionRow[]` — full collection row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `role: "admin" | "staff"` — passed to row actions for admin-only delete.
- **Props:** `onEdit: (collection: CollectionRow) => void` — opens the edit dialog.
- **Props:** `onDelete: (collection: CollectionRow) => void` — opens the delete dialog.
- **Key classes:** `flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted`, `line-clamp-2 min-w-64 text-muted-foreground`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the same compiler opt-out pattern as other dashboard tables. Toolbar status filter is dashboard-local; no URL params or manual TanStack flags.

### CollectionRowActions
- **File:** `components/dashboard/collections/collection-row-actions.tsx`
- **Used on:** Feature 15 collections table.
- **Props:** `collection: CollectionRow` — row being acted on.
- **Props:** `role: "admin" | "staff"` — hides delete for staff.
- **Props:** `onEdit: (collection: CollectionRow) => void` — edit callback.
- **Props:** `onDelete: (collection: CollectionRow) => void` — delete callback.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn `DropdownMenu` with grouped items. Edit is available to admin/staff; delete is rendered only for admin.

### CollectionFormDialog
- **File:** `components/dashboard/collections/collection-form-dialog.tsx`
- **Used on:** Feature 15 `/dashboard/collections`.
- **Props:** `mode: CollectionDialogMode` — create/edit/null dialog state.
- **Props:** `products: CollectionProductOption[]` — selectable published products.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Key classes:** `max-h-[90vh] overflow-y-auto sm:max-w-2xl`, `flex flex-col gap-6`, `size-24`, `max-h-80 overflow-y-auto rounded-3xl border border-border`, `cursor-pointer`
- **Notes:** React Hook Form + Zod dialog for collection create/edit. Name auto-generates slug until the slug field is edited. Cover upload mirrors existing R2 file picker patterns. Product assignment is a searchable scrollable checkbox list of active published products and syncs through `CollectionProduct`.

### DeleteCollectionDialog
- **File:** `components/dashboard/collections/delete-collection-dialog.tsx`
- **Used on:** Feature 15 `/dashboard/collections`.
- **Props:** `target: CollectionRow | null` — collection selected for deletion.
- **Props:** `onOpenChange: (open: boolean) => void` — closes dialog.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn Dialog as the project has not installed AlertDialog. Server action enforces admin-only access; deleting a collection cascades its product assignments.

### CollectionStatusBadge
- **File:** `components/dashboard/collections/collection-status-badge.tsx`
- **Used on:** Feature 15 collections table.
- **Props:** `isActive: boolean` — collection active state.
- **Key classes:** `bg-product-active-subtle text-product-active`, `bg-product-inactive-subtle text-product-inactive`
- **Notes:** Thin token-based wrapper around shadcn `Badge`, reusing existing product active/inactive semantic tokens for collection availability.

### DiscountTabs
- **File:** `components/dashboard/discounts/discount-tabs.tsx`
- **Used on:** Feature 16 `/dashboard/discounts`.
- **Props:** `activeTab: "promotions" | "coupons"` — active URL-backed tab value.
- **Props:** `children: ReactNode` — server-rendered content for the active tab only.
- **Key classes:** `w-full justify-start overflow-x-auto`, `mt-4 flex flex-col gap-6`
- **Notes:** Mirrors the Feature 09 `SettingsTabs` pattern. Tabs are Link-backed with `?tab=promotions` and `?tab=coupons`; the page branches before fetching so inactive discount tab content is not mounted or fetched. Promotions intentionally render before coupons.

### PromotionsManager
- **File:** `components/dashboard/discounts/promotions-manager.tsx`
- **Used on:** Feature 16 Promotions tab.
- **Props:** `promotions: PromotionRow[]` — dashboard promotion rows with scope summaries.
- **Props:** `options: DiscountFormOptions` — selectable categories, brands, products, and collections for promotion scope dialogs.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`, `w-full cursor-pointer sm:w-auto`
- **Notes:** Owns the promotions action row plus create/edit and delete dialog state. KPIs live on the page before this manager so the action row remains below metrics.

### PromotionsTable
- **File:** `components/dashboard/discounts/promotions-table.tsx`
- **Used on:** Feature 16 Promotions tab.
- **Props:** `data: PromotionRow[]` — full promotion row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `onEdit: (promotion: PromotionRow) => void` — opens the edit dialog.
- **Props:** `onDelete: (promotion: PromotionRow) => void` — opens the delete dialog.
- **Key classes:** `min-w-56`, `text-xs text-muted-foreground`, `line-clamp-2 min-w-52 text-muted-foreground`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out pattern. Toolbar filters are dashboard-local native selects for promotion type and active status; no URL params or manual TanStack flags.

### PromotionFormDialog
- **File:** `components/dashboard/discounts/promotion-form-dialog.tsx`
- **Used on:** Feature 16 Promotions tab.
- **Props:** `mode: PromotionDialogMode` — create/edit/null dialog state.
- **Props:** `options: DiscountFormOptions` — selectable scope data.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Key classes:** `max-h-[90vh] overflow-y-auto sm:max-w-2xl`, `flex flex-col gap-6`, `grid gap-4 sm:grid-cols-2`, `max-h-56 overflow-y-auto rounded-3xl border border-border`, `cursor-pointer`
- **Notes:** React Hook Form + Zod dialog for automatic promotions. Fixed-amount fields accept dollars and actions convert to cents; percentage fields store whole percentage values. Scope pickers are searchable checkbox lists for categories, brands, products, and collections, hidden when Apply To All Products is enabled.

### CouponsManager
- **File:** `components/dashboard/discounts/coupons-manager.tsx`
- **Used on:** Feature 16 Coupons tab.
- **Props:** `coupons: CouponRow[]` — dashboard coupon rows with collection scope data.
- **Props:** `collections: DiscountOption[]` — selectable collection scope options.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`, `w-full cursor-pointer sm:w-auto`
- **Notes:** Owns the coupons action row plus create/edit and delete dialog state. KPIs live on the page before this manager so the action row remains below metrics.

### CouponsTable
- **File:** `components/dashboard/discounts/coupons-table.tsx`
- **Used on:** Feature 16 Coupons tab.
- **Props:** `data: CouponRow[]` — full coupon row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `onEdit: (coupon: CouponRow) => void` — opens the edit dialog.
- **Props:** `onDelete: (coupon: CouponRow) => void` — opens the delete dialog.
- **Key classes:** `min-w-40`, `text-xs text-muted-foreground`, `min-w-44`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out pattern. Toolbar filters are dashboard-local native selects for coupon type and active status; no URL params or manual TanStack flags.

### CouponFormDialog
- **File:** `components/dashboard/discounts/coupon-form-dialog.tsx`
- **Used on:** Feature 16 Coupons tab.
- **Props:** `mode: CouponDialogMode` — create/edit/null dialog state.
- **Props:** `collections: DiscountOption[]` — selectable collection scope options.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Key classes:** `max-h-[90vh] overflow-y-auto sm:max-w-lg`, `flex flex-col gap-6`, `grid gap-4 sm:grid-cols-2`, `max-h-56 overflow-y-auto rounded-3xl border border-border`, `cursor-pointer`
- **Notes:** React Hook Form + Zod dialog for code-based coupons. Fixed-amount fields accept dollars and actions convert to cents; percentage fields store whole percentage values. Collection scope is optional, leaving the coupon storewide when empty.

### DiscountStatusBadge
- **File:** `components/dashboard/discounts/discount-status-badge.tsx`
- **Used on:** Feature 16 Promotions and Coupons tables.
- **Props:** `isActive: boolean` — discount active state.
- **Key classes:** `bg-product-active-subtle text-product-active`, `bg-product-inactive-subtle text-product-inactive`
- **Notes:** Thin token-based wrapper around shadcn `Badge`, reusing existing active/inactive semantic tokens for discount availability.

### DiscountTypeBadge
- **File:** `components/dashboard/discounts/discount-type-badge.tsx`
- **Used on:** Feature 16 Promotions and Coupons tables.
- **Props:** `type: DiscountTypeValue | PromotionTypeValue` — coupon discount type or promotion rule type.
- **Key classes:** `bg-discount-promotion-subtle text-discount-promotion`, `bg-discount-coupon-subtle text-discount-coupon`
- **Notes:** Thin token-based wrapper around shadcn `Badge`. Promotion rule types use the promotion semantic pair; coupon value types use the coupon semantic pair.

### OrdersManager
- **File:** `components/dashboard/orders/orders-manager.tsx`
- **Used on:** Feature 17 `/dashboard/orders`.
- **Props:** `orders: OrderRow[]` — full dashboard order row array.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`
- **Notes:** Owns the orders action/description row and delegates all table state to `OrdersTable`. KPIs live on the page before this manager so the action row remains below metrics.

### OrdersTable
- **File:** `components/dashboard/orders/orders-table.tsx`
- **Used on:** Feature 17 `/dashboard/orders`.
- **Props:** `data: OrderRow[]` — full order row array for client-side TanStack sorting, search, filtering, and pagination.
- **Key classes:** `min-w-52`, `text-xs text-muted-foreground`, `font-medium`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out pattern. Toolbar filters are dashboard-local native selects for order status and coarse date range; no URL params or manual TanStack flags.

### OrderRowActions
- **File:** `components/dashboard/orders/order-row-actions.tsx`
- **Used on:** Feature 17 `/dashboard/orders`.
- **Props:** `order: OrderRow` — row being acted on.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn `DropdownMenu` with a View link to `/dashboard/orders/[id]`; status mutations stay on the detail page action panel.

### OrderStatusBadge
- **File:** `components/dashboard/orders/order-status-badge.tsx`
- **Used on:** Feature 17 order list and order detail.
- **Props:** `status: OrderStatus` — current Prisma order status.
- **Key classes:** `bg-order-pending-subtle text-order-pending`, `bg-order-confirmed-subtle text-order-confirmed`, `bg-order-processing-subtle text-order-processing`, `bg-order-shipped-subtle text-order-shipped`, `bg-order-delivered-subtle text-order-delivered`, `bg-order-cancelled-subtle text-order-cancelled`, `bg-order-return-requested-subtle text-order-return-requested`, `bg-order-return-approved-subtle text-order-return-approved`, `bg-order-return-rejected-subtle text-order-return-rejected`, `bg-order-refunded-subtle text-order-refunded`
- **Notes:** Thin token-based wrapper around shadcn `Badge`, matching the order semantic token map already used by overview widgets.

### OrderLineItemsTable
- **File:** `components/dashboard/orders/order-line-items-table.tsx`
- **Used on:** Feature 17 `/dashboard/orders/[id]`.
- **Props:** `items: OrderDetailItem[]` — order item snapshots captured at checkout.
- **Key classes:** `overflow-hidden rounded-3xl border border-border bg-card`, `flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted`, `min-w-64`
- **Notes:** Read-only detail table using shadcn `Table`. Product thumbnails use `next/image` with `unoptimized` to match existing dashboard image snapshot patterns.

### OrderTimeline
- **File:** `components/dashboard/orders/order-timeline.tsx`
- **Used on:** Feature 17 `/dashboard/orders/[id]`.
- **Props:** `status: OrderStatus` — current order status.
- **Props:** `createdAt: Date` — order placement timestamp.
- **Props:** `updatedAt: Date` — latest order update timestamp.
- **Key classes:** `grid gap-4 md:grid-cols-5`, `flex flex-col gap-2 border-l border-border pl-3`, `size-2 rounded-full`, `bg-primary`, `bg-muted-foreground/30`
- **Notes:** Renders a derived timeline without adding a status-history schema. Exception states show explanatory text that detailed history is not stored yet.

### OrderStatusActions
- **File:** `components/dashboard/orders/order-status-actions.tsx`
- **Used on:** Feature 17 `/dashboard/orders/[id]`.
- **Props:** `orderId: string` — order id passed to server actions.
- **Props:** `status: OrderStatus` — current order status used to render valid buttons.
- **Props:** `role: "admin" | "staff"` — controls admin-only Force Cancel action.
- **Key classes:** `flex flex-wrap gap-3`, `cursor-pointer`, `text-sm text-muted-foreground`
- **Notes:** Client action panel using `useTransition`, Sonner, and `useRouter` from `nextjs-toploader/app`. Server actions remain the source of truth for valid status transitions.

### CustomersManager
- **File:** `components/dashboard/customers/customers-manager.tsx`
- **Used on:** Feature 18 `/dashboard/customers`.
- **Props:** `customers: CustomerRow[]` — full dashboard customer row array.
- **Props:** `role: "admin" | "staff"` — controls admin-only account actions.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`
- **Notes:** Owns the customer action/description row, selected action dialog state, and delegates all table state to `CustomersTable`. KPIs live on the page before this manager so the action row remains below metrics.

### CustomersTable
- **File:** `components/dashboard/customers/customers-table.tsx`
- **Used on:** Feature 18 `/dashboard/customers`.
- **Props:** `data: CustomerRow[]` — full customer row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `role: "admin" | "staff"` — passed to row actions for admin-only account controls.
- **Props:** `onAction: (customer: CustomerRow, mode: CustomerActionMode) => void` — opens the suspend/reactivate/delete dialog.
- **Key classes:** `min-w-52`, `text-xs text-muted-foreground`, `font-medium`, `bg-role-customer-subtle text-role-customer`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out pattern. Toolbar filters are dashboard-local native selects for active/suspended status; no URL params or manual TanStack flags.

### CustomerRowActions
- **File:** `components/dashboard/customers/customer-row-actions.tsx`
- **Used on:** Feature 18 `/dashboard/customers`.
- **Props:** `customer: CustomerRow` — row being acted on.
- **Props:** `role: "admin" | "staff"` — hides suspend/reactivate/delete for staff.
- **Props:** `onAction: (customer: CustomerRow, mode: CustomerActionMode) => void` — action callback.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn `DropdownMenu` with a View link to `/dashboard/customers/[id]`; admin-only account actions open the shared customer action dialog.

### CustomerActionDialog
- **File:** `components/dashboard/customers/customer-action-dialog.tsx`
- **Used on:** Feature 18 customer list row actions and detail page account actions.
- **Props:** `target: CustomerRow | null` — customer selected for an action.
- **Props:** `mode: "suspend" | "reactivate" | "delete" | null` — action type.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Props:** `redirectOnDelete?: boolean` — returns the detail page to `/dashboard/customers` after successful delete.
- **Key classes:** `cursor-pointer`
- **Notes:** Client action dialog using `useTransition`, Sonner, and `useRouter` from `nextjs-toploader/app`. Delete is admin-only and the server action blocks customers with order history so order records remain intact.

### CustomerStatusBadge
- **File:** `components/dashboard/customers/customer-status-badge.tsx`
- **Used on:** Feature 18 customer list and detail page.
- **Props:** `isSuspended: boolean` — current customer account status.
- **Key classes:** `bg-role-customer-subtle text-role-customer`, `bg-product-inactive-subtle text-product-inactive`
- **Notes:** Thin token-based wrapper around shadcn `Badge`, reusing existing customer role and inactive product semantic token pairs for active/suspended states.

### CustomerOrdersTable
- **File:** `components/dashboard/customers/customer-orders-table.tsx`
- **Used on:** Feature 18 `/dashboard/customers/[id]`.
- **Props:** `orders: CustomerDetailOrder[]` — last 10 orders for the selected customer.
- **Key classes:** `overflow-hidden rounded-3xl border border-border bg-card`, `font-medium`, `text-right`
- **Notes:** Read-only detail table using shadcn `Table`. Status badges reuse `OrderStatusBadge`, and each row links to the existing order detail page.

### CustomerAddressList
- **File:** `components/dashboard/customers/customer-address-list.tsx`
- **Used on:** Feature 18 `/dashboard/customers/[id]`.
- **Props:** `addresses: CustomerDetailAddress[]` — saved address rows for the selected customer.
- **Key classes:** `grid gap-4 md:grid-cols-2`, `rounded-3xl border border-border bg-card p-4`, `text-sm text-muted-foreground`
- **Notes:** Read-only address cards. The current schema has no recipient name field on `Address`, so cards render the optional label or `Saved Address` plus address lines.

### CustomerDetailActions
- **File:** `components/dashboard/customers/customer-detail-actions.tsx`
- **Used on:** Feature 18 `/dashboard/customers/[id]`.
- **Props:** `customer: CustomerRow` — detail page customer.
- **Props:** `role: "admin" | "staff"` — shows admin controls or staff-only helper text.
- **Key classes:** `flex flex-wrap gap-3`, `cursor-pointer`, `text-sm text-muted-foreground`
- **Notes:** Client action panel for suspend/reactivate/delete on the customer detail page. It reuses `CustomerActionDialog` and redirects back to the list after a successful delete.

### ReviewsManager
- **File:** `components/dashboard/reviews/reviews-manager.tsx`
- **Used on:** Feature 19 `/dashboard/reviews`.
- **Props:** `reviews: ReviewRow[]` — full review row array for client-side TanStack sorting, search, filtering, and pagination.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`
- **Notes:** Owns the reviews action/description row and selected review dialog state. KPIs live on the page before this manager so the moderation action row stays below metrics.

### ReviewsTable
- **File:** `components/dashboard/reviews/reviews-table.tsx`
- **Used on:** Feature 19 `/dashboard/reviews`.
- **Props:** `data: ReviewRow[]` — full review row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `onOpen: (review: ReviewRow, mode?: ReviewActionMode) => void` — opens the full review dialog, optionally with a selected moderation mode.
- **Key classes:** `max-w-96 cursor-pointer text-left text-sm text-foreground hover:text-primary`, `min-w-52`, `text-xs text-muted-foreground`, `font-medium`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out pattern. The table shows an 80-character review excerpt; full body and action buttons live in `ReviewDetailDialog`. Toolbar filters are dashboard-local native selects for review status and star rating; no URL params or manual TanStack flags.

### ReviewRowActions
- **File:** `components/dashboard/reviews/review-row-actions.tsx`
- **Used on:** Feature 19 `/dashboard/reviews`.
- **Props:** `review: ReviewRow` — row being acted on.
- **Props:** `onOpen: (review: ReviewRow, mode?: ReviewActionMode) => void` — opens the review dialog from View, Approve, Reject, or Delete menu items.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn `DropdownMenu` with action entries in the table actions column. Row actions open the full review dialog so long review text is visible before moderation.

### ReviewDetailDialog
- **File:** `components/dashboard/reviews/review-detail-dialog.tsx`
- **Used on:** Feature 19 `/dashboard/reviews`.
- **Props:** `review: ReviewRow | null` — selected review, or null when closed.
- **Props:** `mode: "approve" | "reject" | "delete" | null` — optional action mode selected from the row menu.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Key classes:** `max-h-[90vh] overflow-y-auto sm:max-w-2xl`, `grid gap-4 rounded-3xl border border-border bg-card p-4 md:grid-cols-2`, `whitespace-pre-wrap text-sm leading-6 text-foreground`, `cursor-pointer`
- **Notes:** Full-body review dialog with product/customer/rating/status metadata and duplicated approve/reject/delete controls. Server actions run through `useTransition`, Sonner, and `useRouter` from `nextjs-toploader/app`.

### ReviewStatusBadge
- **File:** `components/dashboard/reviews/review-status-badge.tsx`
- **Used on:** Feature 19 `/dashboard/reviews`.
- **Props:** `status: "PENDING" | "APPROVED" | "REJECTED"` — review moderation state.
- **Key classes:** `bg-review-pending-subtle text-review-pending`, `bg-review-approved-subtle text-review-approved`, `bg-review-rejected-subtle text-review-rejected`
- **Notes:** Thin token-based wrapper around shadcn `Badge`; always use review semantic token pairs for moderation state.

### CategoriesManager
- **File:** `components/dashboard/categories/categories-manager.tsx`
- **Used on:** Feature 11 `/dashboard/categories`.
- **Props:** `categories: CategoryTreeItem[]` — nested dashboard category tree.
- **Props:** `parentOptions: CategoryParentOption[]` — Level 1 and Level 2 category options for create/edit parent selection.
- **Props:** `role: "admin" | "staff"` — controls admin-only delete affordances.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `relative sm:w-96`
- **Notes:** Orchestrates search, open/collapse controls, optimistic sibling-only drag reorder, and category dialogs. Search filters the tree while preserving matching ancestors. Drag reorder never changes parent; hierarchy changes stay in the edit dialog.

### CategoryTreeNode
- **File:** `components/dashboard/categories/category-tree-node.tsx`
- **Used on:** Feature 11 `/dashboard/categories`.
- **Props:** `item: CategoryTreeItem` — category node with children and counts.
- **Props:** `depth: number` — visual indentation depth.
- **Props:** `role: "admin" | "staff"` — admin renders delete action, staff does not.
- **Props:** `searchQuery: string` — forces branches open while searching.
- **Props:** `openIds: Set<string>` — branch disclosure state, defaulting to Level 1 and Level 2 open.
- **Props:** `dragState: DragState` — current drag category id and parent id.
- **Props:** `onToggle`, `onEdit`, `onDelete`, `onDragStart`, `onDragEnd`, `onDrop` — tree event handlers owned by `CategoriesManager`.
- **Key classes:** `relative flex flex-col gap-2`, `absolute top-8 -left-6 w-6 border-t border-border`, `flex min-h-16 items-center gap-3 rounded-3xl border border-border bg-card p-3`, `ml-6 flex flex-col gap-2 border-l border-border pl-6`, `hover:bg-muted/50`, `cursor-grab`, `text-xs text-muted-foreground`
- **Notes:** Recursive tree row component with powerline-style parent/child connectors. Native drag/drop is scoped by matching `parentId`; drops across parents are ignored by the manager with a toast.

### CategoryFormDialog
- **File:** `components/dashboard/categories/category-form-dialog.tsx`
- **Used on:** Feature 11 `/dashboard/categories`.
- **Props:** `mode: CategoryDialogMode` — create/edit/null dialog state.
- **Props:** `parentOptions: CategoryParentOption[]` — valid parent choices.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Key classes:** `overflow-y-auto sm:max-w-lg`, `flex flex-col gap-6`, `size-20`, `w-80 max-w-full`
- **Notes:** React Hook Form + Zod dialog for create/edit. Slug input stores only the leaf segment; server actions prepend parent slugs. Native select is used because shadcn Select is not installed in this repo; parent options render in Level 1 optgroups, and Level 2 labels use `Parent / Child` so hierarchy stays visible.

### DeleteCategoryDialog
- **File:** `components/dashboard/categories/delete-category-dialog.tsx`
- **Used on:** Feature 11 `/dashboard/categories`.
- **Props:** `target: CategoryTreeItem | null` — category selected for deletion.
- **Props:** `onOpenChange: (open: boolean) => void` — closes dialog.
- **Key classes:** `cursor-pointer`, `text-sm text-muted-foreground`
- **Notes:** Uses shadcn Dialog as the project has not installed AlertDialog. Server action enforces admin-only access and blocks deletion when children or products exist.

### CategoryLevelBadge
- **File:** `components/dashboard/categories/category-level-badge.tsx`
- **Used on:** Feature 11 `/dashboard/categories`.
- **Props:** `level: number` — category depth.
- **Key classes:** `text-muted-foreground`
- **Notes:** Thin wrapper around shadcn `Badge` with `variant="outline"` for tree node level display.

### BrandsManager
- **File:** `components/dashboard/brands/brands-manager.tsx`
- **Used on:** Feature 12 `/dashboard/brands`.
- **Props:** `brands: BrandRow[]` — dashboard brand rows with product counts.
- **Props:** `role: "admin" | "staff"` — controls admin-only delete affordances.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`, `w-full cursor-pointer sm:w-auto`
- **Notes:** Owns the brand action row plus create/edit and delete dialog state. Table controls remain inside the shared `DataTable`; dashboard table state is client-side only.

### BrandsTable
- **File:** `components/dashboard/brands/brands-table.tsx`
- **Used on:** Feature 12 `/dashboard/brands`.
- **Props:** `data: BrandRow[]` — full brand row array for client-side TanStack sorting, search, and pagination.
- **Props:** `role: "admin" | "staff"` — passed to row actions for admin-only delete.
- **Props:** `onEdit: (brand: BrandRow) => void` — opens the edit dialog.
- **Props:** `onDelete: (brand: BrandRow) => void` — opens the delete dialog.
- **Key classes:** `flex size-12 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted`, `font-medium`, `text-muted-foreground`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the compiler opt-out. The table passes a fully configured TanStack instance to shared `DataTable`; no manual pagination, sorting, or filtering flags.

### BrandRowActions
- **File:** `components/dashboard/brands/brand-row-actions.tsx`
- **Used on:** Feature 12 `/dashboard/brands`.
- **Props:** `brand: BrandRow` — row being acted on.
- **Props:** `role: "admin" | "staff"` — hides delete for staff.
- **Props:** `onEdit: (brand: BrandRow) => void` — edit callback.
- **Props:** `onDelete: (brand: BrandRow) => void` — delete callback.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn `DropdownMenu` with grouped items. The trigger is a ghost icon button with an accessible row-specific label; delete is rendered only for admin.

### BrandFormDialog
- **File:** `components/dashboard/brands/brand-form-dialog.tsx`
- **Used on:** Feature 12 `/dashboard/brands`.
- **Props:** `mode: BrandDialogMode` — create/edit/null dialog state.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets dialog state.
- **Key classes:** `overflow-y-auto sm:max-w-lg`, `flex flex-col gap-6`, `size-20`, `rounded-3xl border border-border bg-muted`, `w-80 max-w-full`, `w-full cursor-pointer justify-start`
- **Notes:** React Hook Form + Zod dialog for create/edit. Name auto-generates slug until the slug field is edited. Logo upload mirrors the category/settings file picker pattern and requires configured R2 storage.

### DeleteBrandDialog
- **File:** `components/dashboard/brands/delete-brand-dialog.tsx`
- **Used on:** Feature 12 `/dashboard/brands`.
- **Props:** `target: BrandRow | null` — brand selected for deletion.
- **Props:** `onOpenChange: (open: boolean) => void` — closes dialog.
- **Key classes:** `cursor-pointer`
- **Notes:** Uses shadcn Dialog as the project has not installed AlertDialog. Server action enforces admin-only access and blocks deletion when products are still assigned.

### RecentOrdersWidget
- **File:** `components/dashboard/overview/recent-orders-widget.tsx`
- **Used on:** Feature 10 `/dashboard` overview.
- **Props:** `orders: RecentOrderRow[]` — newest order rows with customer display name, status, date, and total.
- **Key classes:** `overflow-x-auto`, `font-medium`, `text-muted-foreground`, `text-right`, `h-24 text-center text-muted-foreground`
- **Notes:** Read-only overview snapshot, not a management DataTable surface. Uses shadcn Card and Table composition without search, pagination, or column visibility. Status badges use the existing `bg-order-*-subtle` and `text-order-*` semantic token pairs.

### LowStockWidget
- **File:** `components/dashboard/overview/low-stock-widget.tsx`
- **Used on:** Feature 10 `/dashboard` overview.
- **Props:** `variants: LowStockVariantRow[]` — variants at or below their low-stock threshold.
- **Key classes:** `overflow-x-auto`, `font-medium`, `text-muted-foreground`, `text-right`, `bg-stock-low-subtle text-stock-low`, `h-24 text-center text-muted-foreground`
- **Notes:** Read-only overview snapshot table inside a shadcn Card. The stock count is the only colored element and uses the stock semantic badge tokens; card surfaces remain neutral.

### AnalyticsTabs
- **File:** `components/dashboard/analytics/analytics-tabs.tsx`
- **Used on:** Feature 20 `/dashboard/analytics`.
- **Props:** `activeTab: AnalyticsTabValue` — active URL-backed analytics tab.
- **Props:** `timeframe: TimeframeValue` — preserved in tab trigger hrefs.
- **Props:** `children: ReactNode` — server-rendered content for the active tab only.
- **Key classes:** `w-full justify-start overflow-x-auto`, `mt-4 flex flex-col gap-6`
- **Notes:** Uses shadcn Tabs with Link-backed triggers for Overview, Products, Categories, Customers, Inventory, Financial, and Custom. The page branches before fetching, so the active tab owns the rendered analytics payload.

### TimeframeSelector
- **File:** `components/dashboard/analytics/timeframe-selector.tsx`
- **Used on:** Feature 20 `/dashboard/analytics` action row.
- **Props:** `value: TimeframeValue` — current timeframe.
- **Props:** `activeTab: AnalyticsTabValue` — preserved when updating the URL.
- **Key classes:** `h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm`
- **Notes:** Client component using `useRouter` from `nextjs-toploader/app`, `usePathname`, and `useSearchParams` to update `?timeframe=` while preserving `?tab=`. Native select is used because shadcn Select is not installed.

### ExportDropdown
- **File:** `components/dashboard/analytics/export-dropdown.tsx`
- **Used on:** Feature 20 `/dashboard/analytics` action row.
- **Props:** `rows: AnalyticsExportRow[]` — prepared rows for the selected tab and timeframe.
- **Props:** `tab: AnalyticsTabValue` — used in generated filenames.
- **Props:** `timeframe: TimeframeValue` — used in generated filenames.
- **Key classes:** `cursor-pointer`, `align="end"`
- **Notes:** shadcn DropdownMenu trigger with CSV and XLSX options. CSV is generated from rows in the browser; XLSX dynamically imports the `xlsx` dependency so spreadsheet code stays out of the initial page bundle.

### AnalyticsMetricCard
- **File:** `components/dashboard/analytics/analytics-metric-card.tsx`
- **Used on:** Feature 20 analytics tab metric grids.
- **Props:** `icon: LucideIcon`, `label: string`, `value: string`, `helper: string`.
- **Key classes:** `flex flex-row items-center justify-between gap-4 pb-2`, `rounded-full bg-primary/10 p-2 text-primary`, `font-heading text-2xl font-semibold`
- **Notes:** Similar to `KpiCard` but sized for analytics cards rather than management KPI strips. Use this on detailed analytics surfaces where tab-specific metrics live beside charts and tables.

### AnalyticsCharts
- **File:** `components/dashboard/analytics/analytics-charts.tsx`
- **Used on:** Feature 20 analytics tabs.
- **Props:** Chart-specific data props: `TrendPoint[]`, `RankedMetricRow[]`, `DistributionPoint[]`, or `FinancialBreakdownPoint[]`.
- **Key classes:** `h-80 w-full`
- **Notes:** Client chart set using shadcn `ChartContainer`, `ChartConfig`, `ChartTooltip`, and Recharts v3. Chart colors resolve through `var(--color-[key])`; order distribution maps to `--color-order-*`, stock distribution maps to `--color-stock-*`, and general series use `--chart-1` through `--chart-5`.

### AnalyticsTables
- **File:** `components/dashboard/analytics/analytics-tables.tsx`
- **Used on:** Feature 20 analytics tabs.
- **Props:** Table-specific row arrays for ranked metrics, customer segments, inventory risk, or financial breakdown.
- **Key classes:** `font-medium`, `h-24 text-center text-muted-foreground`
- **Notes:** Read-only analytics detail tables inside shadcn Cards. These are not management DataTable surfaces: no search, pagination, column visibility, or TanStack state.

### CustomAnalyticsBuilder
- **File:** `components/dashboard/analytics/custom-analytics-builder.tsx`
- **Used on:** Feature 20 Custom analytics tab.
- **Props:** `data: AnalyticsTabData` — prepared analytics payload for the selected timeframe.
- **Key classes:** `flex flex-col gap-6`, `rounded-3xl border border-border bg-card p-4`, `h-9 rounded-md border border-input bg-transparent`
- **Notes:** Unsaved client-side custom report builder. Users choose a metric focus and report filter, then preview cards, charts, and tables from the current timeframe's prepared analytics data. It does not persist report definitions or require schema changes.

### ManagementManager
- **File:** `components/dashboard/management/management-manager.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `staff: StaffRow[]` — full internal user rows for the client-side table.
- **Props:** `currentUserId: string` — disables self-demotion and self-deactivation affordances.
- **Key classes:** `flex flex-col gap-4`, `flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between`, `text-sm text-muted-foreground`, `w-full cursor-pointer sm:w-auto`
- **Notes:** Owns the management action row, invite dialog state, role dialog state, and deactivate/reactivate dialog state. The page remains admin-only, and table controls stay local TanStack state.

### StaffTable
- **File:** `components/dashboard/management/staff-table.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `data: StaffRow[]` — full admin/staff row array for client-side TanStack sorting, search, filtering, and pagination.
- **Props:** `currentUserId: string` — passed to row actions for self-action guards.
- **Props:** `onEditRole: (staff: StaffRow) => void` — opens the role dialog.
- **Props:** `onAction: (staff: StaffRow, mode: StaffActionMode) => void` — opens deactivate/reactivate confirmation.
- **Key classes:** `flex min-w-52 flex-col gap-1`, `text-xs text-muted-foreground`, `h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm`
- **Notes:** Uses `"use no memo"` because React Compiler is enabled and TanStack Table state updates need the same opt-out pattern as other dashboard management tables. Role and status filters are native selects beside the shared DataTable search.

### InviteStaffDialog
- **File:** `components/dashboard/management/invite-staff-dialog.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `open: boolean` — dialog visibility.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and resets the form.
- **Key classes:** `overflow-y-auto sm:max-w-lg`, `flex flex-col gap-6`, `grid gap-3 sm:grid-cols-2`, `cursor-pointer`
- **Notes:** React Hook Form + Zod dialog for staff invitations. The form accepts only Admin or Staff roles, never Customer. Server action creates the user and emails a secure password setup link.

### StaffRoleDialog
- **File:** `components/dashboard/management/staff-role-dialog.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `target: StaffRow | null` — staff account being edited.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and clears the target.
- **Key classes:** `sm:max-w-lg`, `flex flex-col gap-6`, `grid gap-3 sm:grid-cols-2`, `cursor-pointer`
- **Notes:** Radio-based Admin/Staff editor. Server action prevents self-demotion and preserves at least one active admin.

### StaffActionDialog
- **File:** `components/dashboard/management/staff-action-dialog.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `target: StaffRow | null` — staff account selected for status change.
- **Props:** `mode: "deactivate" | "reactivate" | null` — action being confirmed.
- **Props:** `onOpenChange: (open: boolean) => void` — closes and clears the target.
- **Key classes:** `cursor-pointer`, `font-medium text-foreground`
- **Notes:** Confirmation dialog for deactivation/reactivation. Server action blocks self-deactivation and preserves at least one active admin.

### StaffRoleBadge
- **File:** `components/dashboard/management/staff-role-badge.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `role: "admin" | "staff"` — displayed internal role.
- **Key classes:** `bg-role-admin-subtle text-role-admin`, `bg-role-staff-subtle text-role-staff`
- **Notes:** Thin semantic Badge wrapper for internal user roles. Match this for future staff/admin role displays.

### StaffStatusBadge
- **File:** `components/dashboard/management/staff-status-badge.tsx`
- **Used on:** Feature 21 `/dashboard/management`.
- **Props:** `isSuspended: boolean` — maps to Active vs Deactivated.
- **Key classes:** `bg-role-staff-subtle text-role-staff`, `bg-product-inactive-subtle text-product-inactive`
- **Notes:** Uses existing semantic status tokens. `User.isSuspended` is the single account deactivation flag for dashboard users.

### ProfileForm
- **File:** `components/dashboard/profile/profile-form.tsx`
- **Used on:** Feature 22 `/dashboard/profile`.
- **Props:** `profile: DashboardProfile` — current admin/staff profile data.
- **Key classes:** `pb-6`, `flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center`, `size-20`, `w-80 max-w-full`, `truncate rounded-3xl border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground`
- **Notes:** React Hook Form + Zod card form for dashboard name and avatar updates. Avatar upload matches the fixed-width button-style file picker established by settings, previews locally, stores the resulting R2 URL on `User.image`, and keeps email read-only.

### PasswordForm
- **File:** `components/dashboard/profile/password-form.tsx`
- **Used on:** Feature 22 `/dashboard/profile`.
- **Props:** None.
- **Key classes:** `pb-6`, `justify-end border-t`, `cursor-pointer`
- **Notes:** React Hook Form + Zod card form for current/new/confirm password. Calls the server action backed by Better Auth `changePassword`; it does not read or write credential rows directly.

### MediaFrame
- **File:** `components/shop/home/media-frame.tsx`
- **Used on:** Feature 23 homepage product, category, and collection media.
- **Props:** `src: string | null` — optional image URL.
- **Props:** `alt: string` — image alt text when an image is present.
- **Props:** `label: string` — fallback label when no image is present.
- **Props:** `priority?: boolean` — forwards priority to the image.
- **Key classes:** `aspect-[4/5]`, `overflow-hidden rounded-3xl border border-border bg-muted`, `object-cover transition-transform duration-300 group-hover:scale-105`, `text-xs font-medium uppercase`
- **Notes:** Shared storefront media shell for homepage cards. Uses `next/image` with `unoptimized` to match existing R2/seed-image usage, and a token-based muted fallback when images are missing.

### HomeProductCard
- **File:** `components/shop/home/home-product-card.tsx`
- **Used on:** Feature 23 homepage Trending Products, Featured Products, and New Arrivals.
- **Props:** `product: HomeProduct` — public storefront product card data.
- **Props:** `badge?: string` — optional small status badge, such as sold count or featured.
- **Props:** `priority?: boolean` — prioritizes first visible product images.
- **Key classes:** `group flex min-w-44 flex-col gap-3 sm:min-w-56`, `text-xs font-medium uppercase text-muted-foreground`, `line-clamp-2 font-heading text-base font-semibold text-foreground`, `text-sm font-medium text-foreground`
- **Notes:** Link card to the product detail URL shape `/{categorySlug}/{productSlug}`. Product cards stay compact for horizontal rows and reuse `MediaFrame` for consistent imagery and fallback states.

### HomeSectionHeader
- **File:** `components/shop/home/home-section-header.tsx`
- **Used on:** Feature 23 homepage section headers.
- **Props:** `eyebrow?: string` — optional primary-colored section label.
- **Props:** `title: string` — heading text.
- **Props:** `description?: string` — supporting muted copy.
- **Props:** `href?: string` — optional action link target.
- **Props:** `actionLabel?: string` — optional action link text.
- **Key classes:** `flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between`, `text-xs font-medium uppercase text-primary`, `font-heading text-2xl font-bold text-foreground`, `text-sm leading-6 text-muted-foreground`
- **Notes:** Shared homepage section title block. Keeps section headings below hero scale while preserving the `font-heading` storefront hierarchy.

### DealBanner
- **File:** `components/shop/home/deal-banner.tsx`
- **Used on:** Feature 23 homepage latest deal banner; public `/deals`.
- **Props:** `deal: DealBannerContent | null` — active promotion/coupon highlight or null fallback.
- **Props:** `storeName: string` — fallback badge text when no active deal exists.
- **Props:** `actionLabel?: string` — optional CTA label, defaults to `Shop Deals`.
- **Props:** `headingLevel?: "h1" | "h2"` — semantic heading level for homepage hero vs repeated deal banners.
- **Key classes:** `overflow-hidden rounded-3xl border border-border bg-card`, `p-6 md:p-8`, `font-heading text-4xl font-bold text-foreground md:text-5xl`, `rounded-3xl border border-primary/20 bg-primary/10 p-6 text-primary`
- **Notes:** Homepage hero-style deal section. Uses a neutral card surface with token-based primary accents. `/deals` maps active promotions and coupons into this component with `headingLevel="h2"` and a browse-products CTA instead of adding a product grid/filter surface.

### ProductRowSection
- **File:** `components/shop/home/product-row-section.tsx`
- **Used on:** Feature 23 homepage Trending Products and Featured Products rows.
- **Props:** `eyebrow?: string`, `title: string`, `description?: string` — section copy.
- **Props:** `products: HomeProduct[]` — horizontally scrolling product cards.
- **Props:** `emptyMessage: string` — minimal empty state copy.
- **Props:** `href?: string`, `actionLabel?: string` — optional section action.
- **Props:** `badgeKind?: "sold" | "featured"` — optional badge rendering mode.
- **Key classes:** `flex flex-col gap-4`, `flex gap-4 overflow-x-auto pb-2`, `py-8 text-center text-sm text-muted-foreground`
- **Notes:** Horizontal homepage product-row wrapper. Empty states remain text-only, and cards are not fetched client-side.

### PopularCategories
- **File:** `components/shop/home/popular-categories.tsx`
- **Used on:** Feature 23 homepage popular category grid.
- **Props:** `categories: HomeCategory[]` — top-level category cards.
- **Key classes:** `grid grid-cols-2 gap-4 lg:grid-cols-4`, `font-heading text-lg font-semibold text-foreground`, `text-sm text-muted-foreground`
- **Notes:** Uses top-level categories only and links to the compound category slug route. Category cards reuse `MediaFrame`.

### FeaturedCollectionsCarousel
- **File:** `components/shop/home/featured-collections-carousel.tsx`
- **Used on:** Feature 23 homepage featured collections row.
- **Props:** `collections: HomeCollection[]` — active collection cards with public product counts.
- **Key classes:** `flex gap-4 overflow-x-auto pb-2`, `group flex min-w-64 flex-col gap-3 sm:min-w-80`, `font-heading text-lg font-semibold text-foreground`, `text-sm leading-6 text-muted-foreground`
- **Notes:** Horizontal collection cards link to `/collections/[slug]`, keep descriptions short via `truncateText`, and use token-based image fallback through `MediaFrame`.

### NewArrivals
- **File:** `components/shop/home/new-arrivals.tsx`
- **Used on:** Feature 23 homepage new arrivals grid.
- **Props:** `products: HomeProduct[]` — newest active/published products.
- **Key classes:** `grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4`, `py-8 text-center text-sm text-muted-foreground`
- **Notes:** Fixed responsive product grid using shared homepage product cards. This is the homepage grid pattern before Feature 24 introduces filterable shop product grids.

### VideoSection
- **File:** `components/shop/home/video-section.tsx`
- **Used on:** Feature 23 homepage editorial video placeholder.
- **Props:** None.
- **Key classes:** `grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:items-center`, `text-xs font-medium uppercase text-primary`, `font-heading text-2xl font-bold text-foreground`, `aspect-video rounded-3xl border border-border bg-muted`, `size-14 rounded-full border border-border bg-background`
- **Notes:** Placeholder embed block inside full shadcn Card composition. Keeps the section ready for a future real video provider without adding a dependency or iframe integration now.

### BecomeMemberCta
- **File:** `components/shop/home/become-member-cta.tsx`
- **Used on:** Feature 23 homepage guest-only member CTA.
- **Props:** `isAuthenticated: boolean` — hides the CTA for signed-in users.
- **Key classes:** `rounded-3xl border border-border bg-card p-6 md:p-8`, `text-xs font-medium uppercase text-primary`, `font-heading text-2xl font-bold text-foreground`, `text-sm leading-6 text-muted-foreground`
- **Notes:** Guest-only storefront CTA linking to `/sign-up`. Copy acknowledges future commerce/account features without rendering unavailable account actions to authenticated staff/admin/customer users.

### FilterBar
- **File:** `components/shop/category/filter-bar.tsx`
- **Used on:** Feature 24 category browse pages; Feature 26 search page.
- **Props:** `filters: PublicProductFilters` — category-scoped brand, size, and color options for URL-backed filters.
- **Props:** `showSearch?: boolean` — hides the local search input and search pill when false.
- **Key classes:** `flex flex-col gap-3`, `flex flex-1 flex-wrap items-center gap-2`, `h-9 rounded-3xl border border-transparent bg-transparent px-3 py-1 text-sm text-foreground`, `bg-input/50`, `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30`
- **Notes:** Client component using nuqs `useQueryStates` with `shallow: false`. The horizontal filter bar is intentionally minimal: no bordered wrapper and no visible borders on search/select/price controls except focus states; search, brand, size, color, and price controls use transparent backgrounds while only the sorting select keeps the subtle `bg-input/50` treatment. Active filter pills are the only visible bordered filter elements. Search is debounced by 300ms, price inputs display dollars while URL params remain cents. On `/search`, `showSearch={false}` removes local search controls and disables local `q` synchronization so the global query stays in the page heading.

### FilterPill
- **File:** `components/shop/category/filter-pill.tsx`
- **Used on:** Feature 24 category browse pages active filter row.
- **Props:** `label: string` — visible filter summary.
- **Props:** `onRemove: () => void` — clears this URL filter and resets pagination.
- **Key classes:** `inline-flex h-8 cursor-pointer items-center gap-2 rounded-3xl border border-border bg-transparent px-3 text-xs font-medium text-foreground`, `hover:bg-muted`, `text-muted-foreground`
- **Notes:** Active filter pills are the one deliberate bordered element in the category filter UI. Future shop filter pills should match this compact pill treatment and keep the remove affordance text-based.

### ProductCard
- **File:** `components/shop/category/product-card.tsx`
- **Used on:** Feature 24 category browse product grid.
- **Props:** `product: PublicProduct` — public active/published product card data with price and stock summary.
- **Props:** `priority?: boolean` — forwards priority to the shared media frame for first visible grid items.
- **Key classes:** `group flex min-w-0 flex-col gap-3`, `truncate text-xs font-medium uppercase text-muted-foreground`, `line-clamp-2 font-heading text-base font-semibold text-foreground`, `text-sm font-medium text-foreground`, `bg-stock-out-subtle text-stock-out`, `bg-stock-low-subtle text-stock-low`
- **Notes:** Reuses the homepage `MediaFrame` image/fallback pattern, but is grid-oriented rather than row-oriented. Low/out stock badges use semantic stock tokens and transparent badge borders.

### ProductGrid
- **File:** `components/shop/category/product-grid.tsx`
- **Used on:** Feature 24 category browse pages; Feature 26 search page.
- **Props:** `products: PublicProduct[]` — current server-filtered page of products.
- **Props:** `emptyMessage?: string` — optional text-only empty state copy.
- **Key classes:** `grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4`, `py-12 text-center text-sm text-muted-foreground`
- **Notes:** Fixed responsive shop grid. Empty states stay text-only and minimal.

### SearchPagination
- **File:** `components/shop/search/search-pagination.tsx`
- **Used on:** Feature 26 search page.
- **Props:** `basePath: string` — search base URL.
- **Props:** `params: SearchSearchParams` — parsed current query state.
- **Props:** `totalItems: number` — total filtered product count.
- **Props:** `isNext: boolean` — disables the next button when no next page exists.
- **Key classes:** `flex flex-wrap items-center justify-center gap-2`, `cursor-pointer`, `pointer-events-none`
- **Notes:** Server-rendered pagination links use the search nuqs serializer. Page `1` clears the `page` param from the URL.

### CategoryPagination
- **File:** `components/shop/category/category-pagination.tsx`
- **Used on:** Feature 24 category browse pages.
- **Props:** `basePath: string` — category base URL.
- **Props:** `params: ProductSearchParams` — parsed current query state.
- **Props:** `totalItems: number` — total filtered product count.
- **Props:** `isNext: boolean` — disables the next button when no next page exists.
- **Key classes:** `flex flex-wrap items-center justify-center gap-2`, `cursor-pointer`, `pointer-events-none`
- **Notes:** Server-rendered pagination links use the nuqs serializer so URL params remain consistent with the filter parser. Page `1` clears the `page` param from the URL.

### ImageGallery
- **File:** `components/shop/product/image-gallery.tsx`
- **Used on:** Feature 25 product detail pages.
- **Props:** `product: PublicProductDetail` — product images and fallback label source.
- **Key classes:** `aspect-4/5 overflow-hidden rounded-3xl border border-border bg-muted`, `flex gap-2 overflow-x-auto`, `w-20 shrink-0 rounded-2xl`
- **Notes:** Client gallery with a large image and compact thumbnail row. It reuses the storefront media fallback language and keeps the gallery unwrapped so the PDP matches Feature 24's clean shop surface.

### ProductPurchasePanel
- **File:** `components/shop/product/product-purchase-panel.tsx`
- **Used on:** Feature 25 product detail pages; Feature 28 cart implementation.
- **Props:** `product: PublicProductDetail` — variants, price, imagery, and product identity for cart items.
- **Props:** `customerState: CustomerProductState` — initial wishlist and review state for the signed-in customer.
- **Props:** `userRole?: string` — gates guest/customer cart behavior and customer-only wishlist actions.
- **Key classes:** `flex flex-col gap-5`, `font-heading text-3xl font-bold`, `size-9 rounded-full border`, `h-9 min-w-12 rounded-3xl`, `text-stock-ok`, `text-stock-low`, `text-stock-out`
- **Notes:** Client variant picker drives selected price, stock label, SKU context, cart item payload, and wishlist button. Guests add to the Zustand cart, customers call the database `addToCart` server action, and store team accounts remain view-only. Wishlist stays customer-only.

### ProductTabs
- **File:** `components/shop/product/product-tabs.tsx`
- **Used on:** Feature 25 product detail pages.
- **Props:** `product: PublicProductDetail` — description and detail data.
- **Props:** `reviews: PublicReview[]` — approved storefront reviews.
- **Props:** `customerState: CustomerProductState` — current customer's editable review.
- **Props:** `userRole?: string` — controls review form availability.
- **Key classes:** `gap-5`, `w-full justify-start overflow-x-auto`, `grid max-w-3xl gap-3 text-sm sm:grid-cols-2`, `rounded-3xl border border-border p-4`
- **Notes:** Uses shadcn Tabs with line triggers for Description, Details, and Reviews. Details are compact bordered facts rather than a large nested card.

### ReviewList
- **File:** `components/shop/product/review-list.tsx`
- **Used on:** Feature 25 product detail Reviews tab.
- **Props:** `reviews: PublicReview[]` — approved reviews only.
- **Key classes:** `flex flex-col gap-4`, `border-b border-border pb-4`, `text-sm leading-6 text-muted-foreground`
- **Notes:** Minimal review stack with text-only empty state. Review ratings use the Lucide star icon and approved review data only.

### ReviewForm
- **File:** `components/shop/product/review-form.tsx`
- **Used on:** Feature 25 product detail Reviews tab.
- **Props:** `productId: string` — submitted product target.
- **Props:** `existingReview: CustomerProductState["review"]` — pre-fills the customer's current review for edit.
- **Props:** `userRole?: string` — gates guest/team/customer messaging.
- **Key classes:** `max-w-2xl rounded-3xl border border-border p-4`, `h-9 rounded-3xl border border-transparent bg-input/50`, `min-h-32 rounded-3xl border border-border bg-transparent`
- **Notes:** Customer-only review form. If a customer already reviewed the product, the form edits that review; every edit returns the review to pending moderation.

### CheckoutForm
- **File:** `components/shop/checkout/checkout-form.tsx`
- **Used on:** Feature 29 checkout page.
- **Props:** `checkout: CheckoutData` — authenticated cart, saved addresses, tax, and shipping tiers.
- **Props:** `publishableKey: string | null` — Stripe browser key used to load Stripe.js.
- **Key classes:** `grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]`, `h-9 cursor-pointer rounded-3xl border border-border px-3`, `bg-primary text-primary-foreground`
- **Notes:** Owns the single-page checkout wizard state for Address, Shipping, and Review & Pay. Creates the pending order before mounting Stripe Elements; the cart stays available until the Stripe webhook confirms payment and clears it.

### AddressStep
- **File:** `components/shop/checkout/address-step.tsx`
- **Used on:** Feature 29 checkout address step.
- **Props:** `addressMode: "saved" | "new"` — current address mode.
- **Props:** `addresses: CheckoutAddress[]` — saved customer addresses.
- **Props:** `control: Control<CheckoutFormValues>` — React Hook Form control.
- **Props:** `errors: FieldErrors<CheckoutFormValues>` — validation errors.
- **Props:** `savedAddressId: string` — selected saved address.
- **Props:** `onAddressModeChange: (mode) => void` — switches saved/new mode.
- **Props:** `onSavedAddressChange: (addressId) => void` — selects a saved address.
- **Key classes:** `flex flex-col gap-5`, `cursor-pointer`, `flex gap-3 p-4`, `grid gap-4 md:grid-cols-3`
- **Notes:** Uses shadcn `RadioGroup` with unique values per saved address and an inline new-address form using Field/FieldLabel/FieldError.

### ShippingStep
- **File:** `components/shop/checkout/shipping-step.tsx`
- **Used on:** Feature 29 checkout shipping step.
- **Props:** `control: Control<CheckoutFormValues>` — React Hook Form control.
- **Props:** `shippingTiers: ShippingTierInput[]` — parsed Store Settings shipping tiers.
- **Props:** `subtotalCents: number` — cart subtotal for free-shipping messaging.
- **Key classes:** `gap-3`, `flex items-center gap-3 p-4`, `size-10 rounded-full bg-muted text-muted-foreground`
- **Notes:** Radio list of settings-backed shipping tiers. Free-over thresholds are displayed in currency while tier IDs remain the submitted value.

### PaymentStep
- **File:** `components/shop/checkout/payment-step.tsx`
- **Used on:** Feature 29 checkout review/payment step.
- **Props:** `clientSecret: string` — Stripe Checkout Session client secret.
- **Props:** `isPending: boolean` — disables confirmation while work is pending.
- **Props:** `orderId: string` — used in the success return URL.
- **Key classes:** `rounded-3xl border border-border bg-card p-4`, `cursor-pointer`
- **Notes:** Must render inside Stripe `Elements`. Confirms payment with `redirect: "if_required"` and navigates to `/checkout/success?orderId=...` on success.

### CheckoutSuccessCartSync
- **File:** `components/shop/checkout/checkout-success-cart-sync.tsx`
- **Used on:** Feature 29 checkout success page.
- **Props:** `cart: CartView` — reconciled cart returned after Stripe payment sync.
- **Key classes:** None; renders `null`.
- **Notes:** Client bridge that dispatches `wardrobe-cart:updated` on the success page so the already-mounted shop shell cart badge and panel reflect the cleared customer cart.

### OrderSummary
- **File:** `components/shop/checkout/order-summary.tsx`
- **Used on:** Feature 29 checkout review/sidebar summary.
- **Props:** `cart: CartView` — current authenticated cart.
- **Props:** `shippingTier: ShippingTierInput | null` — selected shipping tier.
- **Props:** `taxRateBps: number` — Store Settings tax rate in basis points.
- **Key classes:** `flex flex-col gap-4`, `line-clamp-1 font-heading text-sm font-semibold`, `text-lg font-semibold text-foreground`
- **Notes:** Shared summary block used in both the payment step and sidebar card. Computes display-only shipping/tax/total from the selected tier; server action recalculates before writing the order.

### AccountTabs
- **File:** `components/shop/account/account-tabs.tsx`
- **Used on:** Feature 30 `/account/*` layout.
- **Props:** `children: ReactNode` — active account page content rendered below the tab bar.
- **Key classes:** `w-full justify-start overflow-x-auto`, `mt-6`
- **Notes:** Client wrapper around shadcn Tabs using pathname-derived active state. It is the account navigation surface on both desktop and mobile; no account sidebar is used.

### AccountProfileForm
- **File:** `components/shop/account/account-profile-form.tsx`
- **Used on:** Feature 30 `/account/profile`.
- **Props:** `profile: CustomerProfile` — current customer name, email, avatar, and timestamps.
- **Key classes:** `size-20`, `w-80 max-w-full`, `truncate rounded-3xl border border-border bg-muted/50`, `justify-end border-t`
- **Notes:** Mirrors the dashboard profile form pattern for customers. Uses Better Auth session-safe profile updates via `updateCustomerProfile`, R2 avatar upload, read-only email, Field/FieldLabel/FieldError, and Sonner feedback.

### AccountAddressesManager
- **File:** `components/shop/account/account-addresses-manager.tsx`
- **Used on:** Feature 30 `/account/addresses`.
- **Props:** `addresses: CustomerAddress[]` — customer-owned saved delivery addresses.
- **Key classes:** `grid gap-4 md:grid-cols-2`, `flex flex-wrap gap-2`, `max-h-[90vh] overflow-y-auto sm:max-w-lg`
- **Notes:** Customer address CRUD surface with add/edit dialog, default-address action, and delete action. Uses shadcn Dialog plus React Hook Form/Zod Field controls. The first created address becomes default, and deleting the default promotes the newest remaining address.

### AccountOrdersList
- **File:** `components/shop/account/account-orders-list.tsx`
- **Used on:** Feature 30 `/account/orders`.
- **Props:** `orders: CustomerOrderRow[]` — customer-scoped order summaries.
- **Key classes:** `grid gap-4`, `flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`, `py-12 text-center text-sm text-muted-foreground`
- **Notes:** Read-only customer order history cards with status badge, item count, total, and View link. Empty state stays text-only.

### AccountOrderItemsTable
- **File:** `components/shop/account/account-order-items-table.tsx`
- **Used on:** Feature 30 `/account/orders/[orderId]`.
- **Props:** `items: AccountOrderItem[]` — order item snapshots visible to the owning customer.
- **Key classes:** `overflow-hidden rounded-3xl border border-border bg-card`, `overflow-x-auto`, `flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted`
- **Notes:** Customer-facing line item table based on the dashboard order line item pattern, scoped to order snapshots and responsive overflow.

### AccountOrderTimeline
- **File:** `components/shop/account/account-order-timeline.tsx`
- **Used on:** Feature 30 `/account/orders/[orderId]`.
- **Props:** `status: OrderStatusValue` — current order status.
- **Props:** `createdAt: Date` — order creation timestamp.
- **Props:** `updatedAt: Date` — latest order update timestamp.
- **Key classes:** `grid gap-4 md:grid-cols-5`, `border-l border-border pl-3`, `size-2 rounded-full`
- **Notes:** Reuses the derived timeline behavior from dashboard orders. It remains schema-free until audit/status history is introduced later.

### RequestReturnButton
- **File:** `components/shop/account/request-return-button.tsx`
- **Used on:** Feature 30 delivered order detail pages.
- **Props:** `orderId: string` — customer-owned delivered order to move into return requested.
- **Key classes:** `cursor-pointer`
- **Notes:** Client server-action button that calls `requestReturn`, shows a spinner during `useTransition`, and refreshes the route after success. It is only rendered for `DELIVERED` orders.

### AccountWishlistGrid
- **File:** `components/shop/account/account-wishlist-grid.tsx`
- **Used on:** Feature 30 `/account/wishlist`.
- **Props:** `items: CustomerWishlistItem[]` — product-level wishlist items.
- **Key classes:** `grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4`, `aspect-4/5 overflow-hidden rounded-3xl border border-border bg-muted`, `line-clamp-2 font-heading text-base font-semibold text-foreground`
- **Notes:** Wishlist is product-level because `WishlistItem` references `Product`, not variants. The primary action links to the PDP to choose options; removal stays inline through `removeFromWishlist`.

### AccountReviewsList
- **File:** `components/shop/account/account-reviews-list.tsx`
- **Used on:** Feature 30 `/account/reviews`.
- **Props:** `reviews: CustomerReview[]` — current customer's submitted reviews.
- **Key classes:** `grid gap-4`, `flex items-center gap-1 text-sm font-medium`, `text-sm leading-6 text-muted-foreground`
- **Notes:** Read-only review history with semantic review status badge and PDP link for editing. The PDP remains the source of truth for review submit/edit behavior.

### AccountOrderStatusBadge
- **File:** `components/shop/account/account-order-status-badge.tsx`
- **Used on:** Feature 30 account order list/detail pages.
- **Props:** `status: OrderStatusValue` — order status to display.
- **Key classes:** `ORDER_STATUS_CLASSES[status]`
- **Notes:** Thin account-facing wrapper over existing semantic order status tokens.

### AccountReviewStatusBadge
- **File:** `components/shop/account/account-review-status-badge.tsx`
- **Used on:** Feature 30 account reviews page.
- **Props:** `status: ReviewStatusValue` — review moderation status to display.
- **Key classes:** `REVIEW_STATUS_CLASSES[status]`
- **Notes:** Thin account-facing wrapper over existing semantic review status tokens.

### TransactionalEmailTemplates
- **File:** `lib/email/templates/password-reset.tsx`
- **File:** `lib/email/templates/order-confirm.tsx`
- **File:** `lib/email/templates/order-shipped.tsx`
- **File:** `lib/email/templates/return-update.tsx`
- **Used on:** Feature 32 transactional email notifications.
- **Props:** Template-specific plain data props such as store name, customer name, order ID, totals, shipping method, and return outcome.
- **Key classes:** None; templates use React Email structural components without app Tailwind UI classes.
- **Notes:** Emails use `<Html lang="en" dir="ltr">`, specific `<title>` text in `<Head>`, a `<Preview>`, a single main heading, and direct `<Container lang="en" dir="ltr">` content for accessibility. All sending stays server-side through `sendEmail()`.

---

## Update Log

_(Agent appends one line here after each session in which a component was added or updated.)_

| Date | Component | Action | Agent note |
| ---- | --------- | ------ | ---------- |
| 2026-06-20 | None | Feature 01 reviewed | Project setup added no custom UI components. |
| 2026-06-20 | None | Feature 02 reviewed | Better Auth setup added no custom UI components. |
| 2026-06-20 | None | Features 03 and 04 reviewed | Database schema and seed script added no custom UI components. |
| 2026-06-20 | ThemeToggle | Feature 05 added | Shared Radix shadcn theme menu for light, dark, and system modes. |
| 2026-06-20 | AuthCard, SignInForm, SignUpForm, ForgotPasswordForm | Feature 06 added | Centered auth shell and Better Auth client forms for credentials, Google OAuth, and reset email requests. |
| 2026-06-20 | ShopShell, Navbar, CategoryMenu, MobileSidebar, SearchDrawer, CartPanel, Footer | Feature 07 added | Storefront shell with sticky nav, category navigation, modal search, custom non-modal cart panel, and professional placeholder footer. |
| 2026-06-20 | DashboardSidebar, DashboardSidebarNav, DashboardHeader | Feature 08 added | Dashboard shell with shadcn Sidebar, breadcrumb header, notifications, role-gated nav, and tooltip-wrapped icon controls. |
| 2026-06-20 | DashboardSidebar, DashboardSidebarNav, DashboardSidebarToggle, DashboardHeader | Feature 08 polished | Desktop sidebar trigger moved into the sidebar footer with a visible label, collapsed sidebar brand shows `W`, sidebar header height matches the dashboard header, and nav states preserve sidebar-primary transparency styling. |
| 2026-06-21 | DataTable, SettingsTabs, GeneralSettingsForm, TaxShippingForm, ShippingTierRow, AuditLogTable | Feature 09 added | Admin settings page with URL-backed lazy tabs, settings forms, reusable dashboard table wrapper, and audit-log JSON dialog. |
| 2026-06-21 | AuthCard, SignInForm, ShopShell, Navbar, MobileSidebar, SearchDrawer, Footer, DashboardSidebar, GeneralSettingsForm, TaxShippingForm | Feature 09 polished | Store settings name now drives visible shop/dashboard/auth branding, and settings form content has extra bottom padding before card footers. |
| 2026-06-21 | GeneralSettingsForm | Feature 09 polished | Logo upload now uses a fixed-width button-style file picker with a stable truncated filename line. |
| 2026-06-21 | DataTable, AuditLogTable | Feature 09 fixed | Audit log search and column visibility are explicitly wired, the audit table now includes a role filter plus reset control, and TanStack table components opt out of React Compiler memoization. |
| 2026-06-21 | KpiCard, RecentOrdersWidget, LowStockWidget | Feature 10 added | Dashboard overview with token-based KPI cards plus compact read-only recent-orders and low-stock snapshot widgets. |
| 2026-06-21 | CategoriesManager, CategoryTreeNode, CategoryFormDialog, DeleteCategoryDialog, CategoryLevelBadge, KpiCard | Feature 11 added | Dashboard categories management is a collapsible tree with Level 1 and Level 2 open by default, sibling-only drag reorder, category CRUD dialogs, admin-only delete, and category KPI cards. |
| 2026-06-21 | CategoryFormDialog | Feature 11 UI fix | Parent category selector now groups Level 2 options under their Level 1 parent and labels children as `Parent / Child`. |
| 2026-06-21 | CategoryTreeNode | Feature 11 UI fix | Category tree rows now render powerline-style parent/child connectors using token borders. |
| 2026-06-21 | BrandsManager, BrandsTable, BrandRowActions, BrandFormDialog, DeleteBrandDialog, KpiCard | Feature 12 added | Dashboard brands management with lightweight brand KPIs, client-side TanStack table using `use no memo`, brand logo CRUD dialog, and admin-only delete guard. |
| 2026-06-21 | ProductsManager, ProductsTable, ProductRowActions, ProductStatusBadge, DeleteProductDialog, ProductForm, KpiCard | Feature 13 added | Dashboard products management with product KPIs, client-side TanStack table using `use no memo`, full-page product forms, variant/image management, publish/draft footer buttons, and dirty-form cancel confirmation. |
| 2026-06-21 | InventoryManager, InventoryTable, InventoryStockCell, InventoryStockStatusBadge, KpiCard | Feature 14 added | Dashboard inventory management with inventory KPIs, client-side TanStack table using `use no memo`, stock status filters, semantic stock badges, and inline stock adjustment. |
| 2026-06-22 | CollectionsManager, CollectionsTable, CollectionRowActions, CollectionFormDialog, DeleteCollectionDialog, CollectionStatusBadge, KpiCard | Feature 15 added | Dashboard collections management with collection KPIs, client-side TanStack table using `use no memo`, active status filtering, R2 cover upload, searchable product assignment, and admin-only delete. |
| 2026-06-22 | DiscountTabs, PromotionsManager, PromotionsTable, PromotionFormDialog, PromotionRowActions, DeletePromotionDialog, CouponsManager, CouponsTable, CouponFormDialog, CouponRowActions, DeleteCouponDialog, DiscountStatusBadge, DiscountTypeBadge, KpiCard | Feature 16 added | Dashboard discounts management with Settings-style URL-backed lazy tabs, promotions before coupons, tab-specific KPI strips, client-side TanStack tables using `use no memo`, scope assignment dialogs, and semantic discount badges. |
| 2026-06-22 | OrdersManager, OrdersTable, OrderRowActions, OrderStatusBadge, OrderLineItemsTable, OrderTimeline, OrderStatusActions, KpiCard | Feature 17 added | Dashboard orders management with lightweight order KPIs before the action row, client-side TanStack table using `use no memo`, order detail cards, derived timeline, and role-scoped status actions. |
| 2026-06-22 | CustomersManager, CustomersTable, CustomerRowActions, CustomerActionDialog, CustomerStatusBadge, CustomerOrdersTable, CustomerAddressList, CustomerDetailActions, KpiCard | Feature 18 added | Dashboard customers management with lightweight customer KPIs before the action row, client-side TanStack table using `use no memo`, customer detail cards, recent orders, saved addresses, and admin-only suspend/delete guards. |
| 2026-06-22 | ReviewsManager, ReviewsTable, ReviewRowActions, ReviewDetailDialog, ReviewStatusBadge, KpiCard | Feature 19 added | Dashboard reviews moderation with lightweight review KPIs before the action row, client-side TanStack table using `use no memo`, excerpt-only table text, full-body review dialog, and approve/reject/delete actions in both table actions and dialog. |
| 2026-06-22 | AnalyticsTabs, TimeframeSelector, ExportDropdown, AnalyticsMetricCard, AnalyticsCharts, AnalyticsTables, CustomAnalyticsBuilder | Feature 20 added | Dashboard analytics workspace with URL-backed tab/timeframe controls, active-tab-only analytics, shadcn/Recharts charts, read-only detail tables, unsaved custom report builder, and CSV/XLSX export. |
| 2026-06-22 | ManagementManager, StaffTable, InviteStaffDialog, StaffRoleDialog, StaffActionDialog, StaffRoleBadge, StaffStatusBadge | Feature 21 added | Admin-only staff management with lightweight KPIs, invite email flow, client-side TanStack table using `use no memo`, role/status filters, and protected role/deactivation actions. |
| 2026-06-22 | ProfileForm, PasswordForm, StaffRoleBadge | Feature 22 added | Dashboard profile page for admin/staff with R2 avatar upload, read-only email, account summary, and Better Auth-backed password changes. |
| 2026-06-22 | MediaFrame, HomeProductCard, HomeSectionHeader, MobileHomeSearch, DealBanner, ProductRowSection, PopularCategories, FeaturedCollectionsCarousel, NewArrivals, VideoSection, BecomeMemberCta | Feature 23 added | Storefront homepage with real-data deal, trending, category, collection, featured product, video placeholder, new-arrivals, and guest member sections. |
| 2026-06-22 | FilterBar, FilterPill, ProductCard, ProductGrid, CategoryPagination | Feature 24 added | Category browse pages with minimal borderless horizontal filter controls, bordered active pills, token-based product grid cards, and nuqs-backed pagination links. |
| 2026-06-22 | ImageGallery, ProductPurchasePanel, ProductTabs, ReviewList, ReviewForm | Feature 25 added | Product detail pages with clean storefront PDP layout, variant-driven purchase state, wishlist toggle, JSON-LD support, approved review list, and one-review-per-customer edit flow. |
| 2026-06-23 | GlobalSearchInput, SearchDrawer, FilterBar, ProductGrid, SearchPagination, MobileHomeSearch | Feature 26 added | Search page with reusable global search input, product suggestions under the input, Feature 24 grid/filter reuse without local search on `/search`, search pagination, and removal of the old mobile homepage search. |
| 2026-06-23 | None | Feature 27 added | Collection landing page reused the existing storefront product grid, breadcrumb, and media styling without adding a new custom component. |
| 2026-06-23 | CartPanel, CartInitializer, ProductPurchasePanel, Navbar, ShopShell | Feature 28 added | Full cart implementation with guest Zustand cart, authenticated database cart, customer merge bridge, reactive cart badge, and store-team view-only handling. |
| 2026-06-23 | CheckoutForm, AddressStep, ShippingStep, PaymentStep, CheckoutSuccessCartSync, OrderSummary | Feature 29 added | Single-page customer checkout wizard with settings-backed shipping/tax, saved/new address selection, pending order creation, Stripe Checkout Sessions Payment Element confirmation, and cart badge clearing. |
| 2026-06-29 | AccountTabs, AccountProfileForm, AccountAddressesManager, AccountOrdersList, AccountOrderItemsTable, AccountOrderTimeline, RequestReturnButton, AccountWishlistGrid, AccountReviewsList, AccountOrderStatusBadge, AccountReviewStatusBadge | Feature 30 added | Customer account pages with tabs-only navigation, profile/avatar update, order history/detail with return request, address CRUD, product-level wishlist PDP handoff, and read-only review history. |
| 2026-06-29 | None | Feature 31 added | SEO implementation changed metadata, JSON-LD, sitemap, and robots behavior without adding or updating custom UI components. |
| 2026-06-29 | TransactionalEmailTemplates | Feature 32 added | React Email templates for password reset, order confirmation, shipped update, and return update, all routed through the shared Resend wrapper. |
| 2026-06-29 | None | Feature 33 added | Audit logging centralized backend mutation records and reused the existing Settings audit log table without adding or updating custom UI components. |
| 2026-06-29 | Navbar, CategoryMenu, MobileSidebar, DataTable | Feature 34 polished | Responsive/error audit fixed the compact desktop shop nav collision, staff/admin mobile sidebar account state, dashboard table wrapping, and shared polish states without adding new custom UI components. |
| 2026-06-29 | DealBanner | Deals page added | Public `/deals` now maps active promotions and coupons into the existing homepage deal banner component without adding a product grid or filter surface. |
| 2026-06-30 | None | Dashboard metadata added | Added browser-tab title metadata to dashboard routes without adding or changing custom UI components. |
