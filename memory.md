# Memory - Features 03 and 04 Prisma Schema and Seed

Last updated: 2026-06-20 14:45 +03:00

## What was built

Features 03 and 04 are complete. Added `prisma.config.ts`, replaced the placeholder `lib/db/index.ts` with a real Prisma v7 `PrismaClient` plus `PrismaPg` singleton, created `prisma/schema.prisma`, generated the Prisma client under `generated/prisma`, and created/applied migration `prisma/migrations/20260620002836_init/migration.sql`.

Added reset-first deterministic seed data in `prisma/seed.ts`. The seed uses Faker with `faker.seed(42)` and creates Better Auth-compatible credential accounts, store settings, brands, categories, collections, products, variants, product images, orders, reviews, coupons, promotions, wishlists, and authenticated carts.

Updated `context/progress-tracker.md`, `context/ui-registry.md`, `context/library-docs.md`, and `context/code-standards.md`. Installed `@prisma/client` because the generated Prisma v7 client needs that runtime package, while app code still imports Prisma only from `@/generated/prisma/client`.

## Decisions made

Deals is static navigation only and is not a `Category`. Active coupons and promotions provide deal data for `/deals`.

The seed script is intentionally destructive for demo data: it deletes known tables in dependency order, then reseeds a deterministic dataset.

Reviews include both `Review.status` (`PENDING`, `APPROVED`, `REJECTED`) and `Review.isApproved` so later moderation can support approve and reject without a schema rework.

Prisma CLI config and the seed script explicitly load `.env.local` before `.env`, matching the project's ignored local environment file.

## Problems solved

Prisma v7 CLI needed network access in this environment to download/use the schema engine. The production build also still requires network access for Google Fonts via `next/font`.

The generated Prisma client requires the `@prisma/client` runtime package even though the project must never import from `@prisma/client` in application code.

`tsx` seed execution needed escalated execution because esbuild spawning was blocked by the sandbox.

Prisma v7 selected row inference was weak inside the seed runtime, so `prisma/seed.ts` uses one narrow `selectedRows<T>()` helper around selected `findMany` results.

## Current state

Verification passed: `npx prisma validate`, `npx prisma migrate status`, `npx prisma generate`, `npx tsx prisma/seed.ts`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` with network access for Google Fonts.

Seed output was: 33 users, 10 brands, 56 categories, 80 products, 245 variants, 8 collections, 50 orders, 40 reviews, 5 coupons, and 4 promotions.

Smoke check confirmed `admin@wardrobe.test` has a credential account, `deals` is not a category, and active coupons/promotions exist for the static Deals route. Seeded demo credential accounts use the planned shared demo password documented in the build plan.

`.gitignore` was kept with `generated/` ignored per the user's requested setup, so the generated Prisma client remains a local generated artifact.

## Next session starts with

Start Feature 05 Root Layout and Providers. Read the required context files first, load the Tailwind and shadcn skills before UI work, then update `app/globals.css`, `app/fonts.ts`, `app/layout.tsx`, `components/shared/theme-toggle.tsx`, `app/error.tsx`, `app/not-found.tsx`, `app/robots.ts`, and `app/sitemap.ts` according to the build plan.

## Open questions

No product decisions are open. Feature 05 may still need network access during `npm run build` because `next/font` fetches Google Fonts.
