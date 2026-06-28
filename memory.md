# Memory - Feature 31 SEO Implementation

Last updated: 2026-06-29 02:30 +03:00

## What was built

Feature 31 SEO Implementation is complete.

Root metadata in `app/layout.tsx` now uses Store Settings branding with `metadataBase`, `applicationName`, Open Graph site data, and a dynamic title template.

SEO helpers were refined in `lib/seo/metadata.ts` so page helpers return page-specific titles only while descriptions and Open Graph `siteName` still use dynamic Store Settings branding. `lib/seo/jsonld.ts` now includes `stringifyJsonLd()` to escape `<` in JSON-LD payloads.

Added shared URL helpers in `lib/seo/url.ts` and a focused sitemap query layer in `lib/db/queries/seo.queries.ts`.

Replaced the placeholder `app/sitemap.ts` with a database-backed sitemap for home, all categories, active/published canonical product URLs, and active collections. `app/robots.ts` now uses the shared absolute URL helper.

Added noindex metadata to customer-only account and checkout surfaces, and added page titles to account subpages.

Updated `context/progress-tracker.md` and `context/ui-registry.md` for Feature 31.

## Decisions made

Root metadata owns the dynamic store-name title suffix. Page metadata and `lib/seo/metadata.ts` helpers do not append the store name to titles, which prevents duplicated titles such as `Product | Store | Store`.

The sitemap intentionally lists only routes that exist and are public/indexable. `/deals` was not added because there is no `app/(shop)/deals/page.tsx` route in the current tree.

Sitemap reads live in `lib/db/queries/seo.queries.ts` instead of expanding storefront UI DTOs just to expose `updatedAt`.

Account and checkout pages are protected customer surfaces and are marked noindex. Search remains noindex.

No UI components were added for this feature.

## Problems solved

Feature 31 fixed the metadata ownership issue where dynamic store names could be rendered twice if both page metadata and layout metadata added the store suffix.

The product JSON-LD script now follows the installed Next.js guidance to escape `<` during serialization.

Lint initially warned that `branding` was unused after removing page-title suffixes; the helper now uses dynamic branding as Open Graph `siteName`.

## Current state

Feature 31 is implemented and verified.

Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`. The diff check reports only CRLF warnings.

The user asked to save memory and commit all workspace changes with "yes to all." Memory has been saved; commit is the next step.

## Next session starts with

Start Feature 32 Email Notifications.

Restore memory, read `AGENTS.md` order, then architect Feature 32 before building. Feature 32 should use the Resend, React Email, and email best-practices skills before touching email code.

## Open questions

None.
