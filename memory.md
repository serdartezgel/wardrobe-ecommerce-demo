# Memory - Feature 08 Dashboard Shell

Last updated: 2026-06-20 21:23 +03:00

## What was built

Feature 08 dashboard shell is complete. Added `app/(dashboard)/layout.tsx` and `app/(dashboard)/dashboard/page.tsx` for the protected dashboard area.

Created dashboard layout components in `components/dashboard/layout/`: `header.tsx`, `sidebar.tsx`, `sidebar-nav.tsx`, and `sidebar-toggle.tsx`. Added notification count data in `lib/db/queries/notifications.queries.ts`.

Added shadcn primitives needed by the dashboard shell: `components/ui/breadcrumb.tsx`, `components/ui/sidebar.tsx`, `components/ui/skeleton.tsx`, and `hooks/use-mobile.ts`.

Updated `context/progress-tracker.md` and `context/ui-registry.md`. The working tree also includes the user's polish edits to `components/shop/auth/auth-card.tsx` and `components/shop/layout/navbar.tsx`.

## Decisions made

Dashboard layout uses the shadcn `Sidebar` primitive with `collapsible="icon"` and a root `SidebarProvider` in the dashboard layout. Route protection remains in root `proxy.ts`; no `middleware.ts` was added.

The desktop sidebar toggle lives in the sidebar footer as a labeled `DashboardSidebarToggle`. Expanded mode shows `Collapse Sidebar`; collapsed icon mode hides the text and keeps tooltip/aria labeling.

The sidebar header is fixed to `h-14` so it matches the dashboard header height in both expanded and icon-only collapsed views. The expanded brand shows `Wardrobe` in primary text; collapsed mode shows the `W` brand mark.

Dashboard navigation uses client-side active-state detection with `usePathname()`, role-gates Management and Settings to admin users, and keeps `SidebarMenuButton` tooltips for collapsed labels. The user-adjusted nav transparency is `hover:bg-sidebar-primary/50`, `data-active:bg-sidebar-primary/50`, and `data-active:hover:bg-sidebar-primary/60`.

Header icon-only controls are tooltip-wrapped: mobile sidebar trigger, theme toggle, notifications, and account dropdown. The desktop sidebar trigger was removed from the dashboard header; the header trigger is mobile-only so the sheet sidebar can still open on small screens.

## Problems solved

Better Auth session access in the dashboard layout uses the existing server helpers and guards admin/staff access before rendering the dashboard shell.

The sidebar polish settled on footer placement for the desktop toggle, visible labeling while expanded, matching header heights, primary-colored brand treatment, and preserving the user's stronger sidebar-primary transparency values for nav hover/selected states.

No HTTP smoke tests were run because the user explicitly requested no HTTP smoke tests.

## Current state

Verification passed after the latest sidebar polish: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.

The build passed with escalated network/cache access because Next.js production builds in this repo may fetch remote font assets. The recurring PowerShell profile permission warnings appeared during commands but did not affect verification.

All current changes, including the user's auth-card and navbar edits, are ready to be committed together.

## Next session starts with

Start the next planned feature after Feature 08 from `context/build-plan.md` and `context/progress-tracker.md`. Restore memory, read the AGENTS context order, and load any relevant installed library skills before implementation.

## Open questions

No Feature 08 product decisions are open.
