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
- **Props:** `title: string` — card heading.
- **Props:** `description: string` — muted explanatory copy below the heading.
- **Props:** `children: ReactNode` — auth form or placeholder content.
- **Key classes:** `min-h-svh`, `bg-muted/30`, `max-w-md`, `font-heading text-3xl font-bold text-foreground`, `text-center`
- **Notes:** Establishes the centered auth-page shell. Uses one shadcn `Card` per auth page and keeps all form UI inside `CardContent`; future auth pages should reuse this wrapper instead of creating a new centered card layout.

### SignInForm
- **File:** `components/shop/auth/sign-in-form.tsx`
- **Used on:** `/sign-in`.
- **Props:** `callbackUrl?: string` — safe post-auth redirect target for customer users.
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
- **Props:** `categories: ShopCategory[]` — category tree for navigation.
- **Props:** `user: ShopUser` — simplified session user for shop menus.
- **Props:** `children: ReactNode` — active shop route content.
- **Key classes:** `min-h-svh`, `bg-background text-foreground`, `max-w-screen-2xl`, `px-4 md:px-6 lg:px-8`, `py-6`
- **Notes:** Owns cart panel open state and keeps the cart panel in the content layer below the sticky navbar. Future shop pages should rely on this content wrapper rather than adding their own page-width shell.

### Navbar
- **File:** `components/shop/layout/navbar.tsx`
- **Used on:** Feature 07 shop layout.
- **Props:** `categories: ShopCategory[]` — category tree for desktop and mobile navigation.
- **Props:** `user: ShopUser` — controls guest/customer/admin menu items.
- **Props:** `isCartOpen: boolean` — cart panel state for `aria-expanded`.
- **Props:** `onCartOpenChange: (open: boolean) => void` — toggles the cart panel.
- **Key classes:** `sticky top-0 z-50 h-16`, `border-b border-border bg-background`, `absolute left-1/2 -translate-x-1/2`, `font-heading text-2xl font-bold uppercase tracking-normal text-primary`, `cursor-pointer`
- **Notes:** Three-zone shop nav. Logo is absolutely centered, uppercase, and primary-colored. Right-side icon actions use shadcn `Tooltip`; guest account icon links directly to `/sign-in`, while authenticated customers get Profile, Orders, Addresses, Wishlist, and destructive Sign Out. Account dropdown items use primary-tint focus colors to match the category menus. Theme toggle is desktop-only here and moves to `MobileSidebar` on mobile. User sign-out uses Better Auth client sign-out plus router refresh.

### CategoryMenu
- **File:** `components/shop/layout/category-menu.tsx`
- **Used on:** Desktop shop navbar.
- **Props:** `categories: ShopCategory[]` — top-level categories with nested children.
- **Key classes:** `w-120`, `grid-cols-2 gap-3`, `data-open:bg-primary/10 data-open:text-primary`, `data-popup-open:bg-primary/10 data-popup-open:text-primary`, `hover:bg-primary/10 hover:text-primary`, `rounded-2xl border border-primary/20 bg-primary/10 p-4 hover:bg-primary/15`, `font-heading text-lg font-semibold text-primary`, `text-sm text-muted-foreground`
- **Notes:** Renders static `/deals` first, then dynamic level-1 categories via shadcn `NavigationMenu`. Open category triggers, dropdown links, and the dropdown hero link use a primary-tinted treatment to make active menus feel more polished while staying token-based. Level-2 and level-3 links are shown inside dropdown panels.

### MobileSidebar
- **File:** `components/shop/layout/mobile-sidebar.tsx`
- **Used on:** Mobile shop navbar.
- **Props:** `categories: ShopCategory[]` — category tree for accordion links.
- **Props:** `user: ShopUser` — account links for guest/customer state.
- **Props:** `children: ReactNode` — hamburger trigger.
- **Key classes:** `border-b border-border p-4`, `flex flex-1 flex-col gap-5 overflow-y-auto p-4`, `rounded-2xl`, `hover:bg-muted`, `text-sm font-medium`
- **Notes:** Uses shadcn `Sheet` from the left and Radix `Accordion`; does not use the dashboard Sidebar component. Contains the mobile theme toggle.

### SearchDrawer
- **File:** `components/shop/layout/search-drawer.tsx`
- **Used on:** Shop navbar search action.
- **Props:** `children: ReactNode` — search icon trigger.
- **Key classes:** `mx-auto`, `max-w-screen-2xl`, `px-4 py-6 md:px-6 lg:px-8`, `h-12 text-base`, `cursor-pointer`
- **Notes:** Uses shadcn `Sheet` from the top because global search is a focused action. The search icon trigger is wrapped with shadcn `Tooltip`. Auto-focuses the input on open and routes to `/search?q=...`.

### CartPanel
- **File:** `components/shop/layout/cart-panel.tsx`
- **Used on:** Feature 07 shop layout cart interaction.
- **Props:** `isOpen: boolean` — controls visibility.
- **Props:** `onClose: () => void` — closes the panel from buttons and links.
- **Key classes:** `fixed inset-x-0 top-16 bottom-0`, `md:absolute md:top-4 md:right-4`, `pointer-events-none`, `pointer-events-auto`, `bg-card shadow-xl`, `md:w-105 md:rounded-3xl md:border`, `border-border`
- **Notes:** Custom non-modal panel, not shadcn `Sheet` or `Drawer`. No backdrop or focus trap; top navbar remains visible; storefront behind the panel stays usable. Reads only the guest Zustand cart in Feature 07.

### Footer
- **File:** `components/shop/layout/footer.tsx`
- **Used on:** Feature 07 shop layout.
- **Props:** None.
- **Key classes:** `bg-muted`, `max-w-screen-2xl`, `px-4 py-10 md:px-6 lg:px-8`, `font-heading text-2xl font-bold`, `text-sm leading-6 text-muted-foreground`, `grid gap-8`
- **Notes:** Professional placeholder footer with brand copy, Help/About/Policies link groups, newsletter email field, and icon buttons. Links are intentionally placeholder routes until their pages exist.

### DashboardSidebar
- **File:** `components/dashboard/layout/sidebar.tsx`
- **Used on:** Feature 08 dashboard layout.
- **Props:** `role: "admin" | "staff"` — controls admin-only navigation visibility.
- **Key classes:** `h-14`, `border-b border-sidebar-border`, `border-t border-sidebar-border p-3`, `group-data-[collapsible=icon]:p-2`, `group-data-[collapsible=icon]:hidden`, `bg-primary/10 text-primary`
- **Notes:** Composes the shadcn `Sidebar` primitive with `collapsible="icon"` and delegates nav item filtering to `DashboardSidebarNav`. The sidebar header height matches the dashboard header in expanded and icon modes, the collapsed header shows the `W` brand mark, and the footer toggle uses a visible `Collapse Sidebar` label when expanded.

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
