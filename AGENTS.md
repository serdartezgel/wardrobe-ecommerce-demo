---
description: Instructions for building Wardrobe
globs: *
alwaysApply: true
---

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

## Read Before Anything Else

Read in this exact order before any implementation:

1. context/project-overview.md
2. context/architecture.md
3. context/ui-tokens.md
4. context/ui-rules.md
5. context/ui-registry.md
6. context/code-standards.md
7. context/library-docs.md
8. context/build-plan.md
9. context/progress-tracker.md

## Rules That Never Change

- Never use hardcoded hex values or raw Tailwind color classes
- Update `progress-tracker.md` and `ui-registry.md` after every feature
- Before any third-party library — load its installed skill first, then read `context/library-docs.md` for project-specific rules
- Dashboard tables use TanStack Table with **client-side** sort/filter/search/pagination — never `manualPagination`, `manualSorting`, or `manualFiltering`
- Shop pages use **nuqs** with `shallow: false` for server-side filtering via URL search params — never use nuqs in dashboard components
- Never use `middleware.ts` — route protection lives in `proxy.ts` at the project root
- Never import from `@prisma/client` — always import from `@/generated/prisma/client` (Prisma v7)
- If the same problem persists after one corrective prompt — stop immediately and run `/recover`

## Available Skills

- `/architect` — before any complex feature. Think before building.
- `/imprint` — after any new UI component. Capture patterns.
- `/review` — before demo or when something feels off.
- `/recover` — when something breaks after one failed correction.
- `/remember save` — when a feature spans multiple sessions.
- `/remember restore` — when returning after a multi-session feature.

---

## Installed Library Skills

Always load the relevant skill before implementing any feature that touches these libraries. Skills take priority over general training knowledge and `context/library-docs.md`.

### TailwindCSS v4

TailwindCSS v4 is a major rewrite with breaking changes from v3. The configuration model, plugin API, and CSS variable system are all different. Always load the skill before writing any Tailwind styles.

```
# tailwind-css
# tailwind-css-patterns
# tailwind-utility-classes
# tailwind-best-practices
```

### shadcn/ui

shadcn components may have changed since training data. Always load the skill before using any shadcn component — especially Sidebar, Form Field, Chart, Dialog, and NavigationMenu which have known API changes.

```
# shadcn
```

### Better-auth

Better-auth is not in most training data. Always load the skill before implementing any auth feature — credential setup, Google OAuth, session helpers, Prisma adapter, role configuration, callbackUrl redirect pattern.

```
# better-auth-best-practices
# create-auth-skill
# better-auth-security-best-practices
# email-and-password-best-practices
```

### Prisma v7

Prisma v7 has breaking changes from earlier versions. Always load the skill before writing any schema, query, migration, or relation code. Pay particular attention to the driver adapter and generated client path.

```
# prisma-cli
# prisma-client-api
# prisma-database-setup
# prisma-driver-adapter-implementation
```

### Additional Skills

Add new skill entries here as more skills are installed during the build.

### Resend Skills

```
# - resend
# - react-email
# - email-best-practices
```

### Stripe Skills

```
# - stripe-best-practices
```

---

## Project Stack Reference

| Layer       | Library                                | Notes                                                                      |
| ----------- | -------------------------------------- | -------------------------------------------------------------------------- |
| Framework   | Next.js 16                             | App Router, Turbopack, `proxy.ts` (not `middleware.ts`)                    |
| Language    | TypeScript                             | Strict mode, no `any`                                                      |
| Database    | PostgreSQL + Prisma v7                 | Singleton in `lib/db/index.ts`, import from `@/generated/prisma/client`    |
| Auth        | Better-auth v1.6                       | Credentials + Google OAuth, 3 roles (admin/staff/customer), Prisma adapter |
| Styling     | TailwindCSS v4 + shadcn/ui             | CSS variables in `globals.css`, never raw color classes                    |
| Forms       | React Hook Form + Zod                  | `Controller` + shadcn `Field`/`FieldLabel`/`FieldError` pattern            |
| Tables      | TanStack React Table v8                | Dashboard: client-side sort/filter/pagination. Never `manual*` flags.      |
| Charts      | Recharts v3 + shadcn ChartContainer    | CSS variable colors only, always `ChartContainer` wrapper                  |
| State       | Zustand v5                             | Guest cart + localStorage. `useShallow` required for object selectors.     |
| URL Params  | nuqs v2                                | Shop pages only. `shallow: false` always. `null` to clear params.          |
| Storage     | Cloudflare R2 via `@aws-sdk/client-s3` | S3-compatible, `region: "auto"`, swap endpoint for real S3                 |
| Email       | Resend + React Email                   | Transactional only. Always via `sendEmail()` wrapper.                      |
| Payments    | Stripe (test mode)                     | Never live keys. Verify webhook signature always.                          |
| Icons       | Lucide React                           | Only source for icons                                                      |
| Toasts      | Sonner                                 | `richColors`, always check `result.success` before toast type              |
| Theming     | next-themes                            | `useSyncExternalStore` mount guard — never `useState`+`useEffect`          |
| Transitions | nextjs-toploader                       | `useRouter` from `nextjs-toploader/app`                                    |
| Logging     | pino + pino-pretty                     | Never `console.log`                                                        |
| Seeding     | Faker.js                               | `faker.seed(42)`, seed in dependency order, `Promise.all` for batches      |
