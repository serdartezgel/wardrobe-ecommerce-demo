# UI Tokens

Design tokens for Wardrobe. All colors, typography, and semantic values are defined here. Use these tokens throughout the codebase — never hardcode colors or use raw Tailwind color classes in components.

---

## How to Use

This project uses **Tailwind CSS v4** with **shadcn/ui**. Tokens live in two places inside `app/globals.css`:

- shadcn tokens → `:root` and `.dark` CSS variable blocks
- Custom semantic tokens → `@theme` block (Tailwind reads these and generates utility classes)

```tsx
// Correct — shadcn token via Tailwind utility
className="bg-card text-card-foreground border-border"

// Correct — custom semantic token via generated utility
className="bg-order-delivered-subtle text-order-delivered"

// Correct — CSS variable directly
style={{ color: 'var(--color-stock-low)' }}

// Correct — canonical Tailwind class (prefer over arbitrary values)
className="h-105"          // ✓  (420px = 420/4 = 105 units)
className="h-[420px]"      // ✗  use canonical equivalent

// Never — hardcoded hex or oklch values
className="bg-[oklch(0.723_0.2_142)]"

// Never — raw Tailwind color classes
className="bg-green-500 text-red-600"
```

---

## shadcn Initialisation

Run `npx shadcn init` with these settings. The globals.css below is the correct output — if it already exists, verify it matches rather than re-running init.

| Setting     | Value  |
| ----------- | ------ |
| Style       | Luma   |
| Base color  | Mist   |
| Theme       | Orange |
| Chart color | Yellow |

These map to the `components.json` file at the project root. The relevant fields:

```json
{
  "style": "luma",
  "tailwind": {
    "baseColor": "mist"
  },
  "theme": "orange",
  "chartColor": "yellow"
}
```

If `components.json` has different values, update it before running `npx shadcn add <component>` — otherwise added components will pull the wrong base tokens.

---

## globals.css — Complete Token Definition

```css
@import "tailwindcss";

/* ─── shadcn theme ─────────────────────────────────────────── */
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.148 0.004 228.8);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.148 0.004 228.8);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.148 0.004 228.8);
  --primary: oklch(0.553 0.195 38.402);
  --primary-foreground: oklch(0.98 0.016 73.684);
  --secondary: oklch(0.967 0.001 286.375);
  --secondary-foreground: oklch(0.21 0.006 285.885);
  --muted: oklch(0.963 0.002 197.1);
  --muted-foreground: oklch(0.56 0.021 213.5);
  --accent: oklch(0.963 0.002 197.1);
  --accent-foreground: oklch(0.218 0.008 223.9);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.925 0.005 214.3);
  --input: oklch(0.925 0.005 214.3);
  --ring: oklch(0.723 0.014 214.4);
  --chart-1: oklch(0.905 0.182 98.111);
  --chart-2: oklch(0.795 0.184 86.047);
  --chart-3: oklch(0.681 0.162 75.834);
  --chart-4: oklch(0.554 0.135 66.442);
  --chart-5: oklch(0.476 0.114 61.907);
  --radius: 0.625rem;
  --sidebar: oklch(0.987 0.002 197.1);
  --sidebar-foreground: oklch(0.148 0.004 228.8);
  --sidebar-primary: oklch(0.646 0.222 41.116);
  --sidebar-primary-foreground: oklch(0.98 0.016 73.684);
  --sidebar-accent: oklch(0.963 0.002 197.1);
  --sidebar-accent-foreground: oklch(0.218 0.008 223.9);
  --sidebar-border: oklch(0.925 0.005 214.3);
  --sidebar-ring: oklch(0.723 0.014 214.4);
}

.dark {
  --background: oklch(0.148 0.004 228.8);
  --foreground: oklch(0.987 0.002 197.1);
  --card: oklch(0.218 0.008 223.9);
  --card-foreground: oklch(0.987 0.002 197.1);
  --popover: oklch(0.218 0.008 223.9);
  --popover-foreground: oklch(0.987 0.002 197.1);
  --primary: oklch(0.47 0.157 37.304);
  --primary-foreground: oklch(0.98 0.016 73.684);
  --secondary: oklch(0.274 0.006 286.033);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.275 0.011 216.9);
  --muted-foreground: oklch(0.723 0.014 214.4);
  --accent: oklch(0.275 0.011 216.9);
  --accent-foreground: oklch(0.987 0.002 197.1);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.56 0.021 213.5);
  --chart-1: oklch(0.905 0.182 98.111);
  --chart-2: oklch(0.795 0.184 86.047);
  --chart-3: oklch(0.681 0.162 75.834);
  --chart-4: oklch(0.554 0.135 66.442);
  --chart-5: oklch(0.476 0.114 61.907);
  --sidebar: oklch(0.218 0.008 223.9);
  --sidebar-foreground: oklch(0.987 0.002 197.1);
  --sidebar-primary: oklch(0.705 0.213 47.604);
  --sidebar-primary-foreground: oklch(0.98 0.016 73.684);
  --sidebar-accent: oklch(0.275 0.011 216.9);
  --sidebar-accent-foreground: oklch(0.987 0.002 197.1);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.56 0.021 213.5);
}

/* ─── Custom semantic tokens ───────────────────────────────── */
@theme {
  /* Fonts */
  --font-heading: "Noto Serif", serif;
  --font-sans: "Inter", sans-serif;

  /* ── Order status ─────────────────────────────────────────── */
  --color-order-pending: oklch(0.78 0.17 75);
  --color-order-pending-foreground: oklch(1 0 0);
  --color-order-pending-subtle: oklch(0.969 0.05 75);

  --color-order-confirmed: oklch(0.588 0.158 241.966);
  --color-order-confirmed-foreground: oklch(1 0 0);
  --color-order-confirmed-subtle: oklch(0.951 0.04 241.966);

  --color-order-processing: oklch(0.65 0.18 280);
  --color-order-processing-foreground: oklch(1 0 0);
  --color-order-processing-subtle: oklch(0.958 0.035 280);

  --color-order-shipped: oklch(0.5 0.134 242.749);
  --color-order-shipped-foreground: oklch(1 0 0);
  --color-order-shipped-subtle: oklch(0.951 0.04 242.749);

  --color-order-delivered: oklch(0.723 0.17 142.5);
  --color-order-delivered-foreground: oklch(1 0 0);
  --color-order-delivered-subtle: oklch(0.962 0.044 142.5);

  --color-order-cancelled: oklch(0.577 0.245 27.325);
  --color-order-cancelled-foreground: oklch(1 0 0);
  --color-order-cancelled-subtle: oklch(0.961 0.048 27.325);

  --color-order-return-requested: oklch(0.65 0.18 50);
  --color-order-return-requested-foreground: oklch(1 0 0);
  --color-order-return-requested-subtle: oklch(0.965 0.05 50);

  --color-order-return-approved: oklch(0.65 0.12 185);
  --color-order-return-approved-foreground: oklch(1 0 0);
  --color-order-return-approved-subtle: oklch(0.962 0.03 185);

  --color-order-return-rejected: oklch(0.577 0.245 27.325);
  --color-order-return-rejected-foreground: oklch(1 0 0);
  --color-order-return-rejected-subtle: oklch(0.961 0.048 27.325);

  --color-order-refunded: oklch(0.56 0.021 213.5);
  --color-order-refunded-foreground: oklch(1 0 0);
  --color-order-refunded-subtle: oklch(0.963 0.002 197.1);

  /* ── Stock status ─────────────────────────────────────────── */
  --color-stock-in: oklch(0.723 0.17 142.5);
  --color-stock-in-foreground: oklch(1 0 0);
  --color-stock-in-subtle: oklch(0.962 0.044 142.5);

  --color-stock-low: oklch(0.78 0.17 75);
  --color-stock-low-foreground: oklch(1 0 0);
  --color-stock-low-subtle: oklch(0.969 0.05 75);

  --color-stock-out: oklch(0.577 0.245 27.325);
  --color-stock-out-foreground: oklch(1 0 0);
  --color-stock-out-subtle: oklch(0.961 0.048 27.325);

  /* ── Review status ────────────────────────────────────────── */
  --color-review-approved: oklch(0.723 0.17 142.5);
  --color-review-approved-foreground: oklch(1 0 0);
  --color-review-approved-subtle: oklch(0.962 0.044 142.5);

  --color-review-pending: oklch(0.78 0.17 75);
  --color-review-pending-foreground: oklch(1 0 0);
  --color-review-pending-subtle: oklch(0.969 0.05 75);

  --color-review-rejected: oklch(0.577 0.245 27.325);
  --color-review-rejected-foreground: oklch(1 0 0);
  --color-review-rejected-subtle: oklch(0.961 0.048 27.325);

  /* ── Product status ───────────────────────────────────────── */
  --color-product-active: oklch(0.723 0.17 142.5);
  --color-product-active-foreground: oklch(1 0 0);
  --color-product-active-subtle: oklch(0.962 0.044 142.5);

  --color-product-inactive: oklch(0.56 0.021 213.5);
  --color-product-inactive-foreground: oklch(1 0 0);
  --color-product-inactive-subtle: oklch(0.963 0.002 197.1);

  --color-product-draft: oklch(0.78 0.17 75);
  --color-product-draft-foreground: oklch(1 0 0);
  --color-product-draft-subtle: oklch(0.969 0.05 75);

  /* ── Role badges ──────────────────────────────────────────── */
  --color-role-admin: oklch(0.553 0.195 38.402);
  --color-role-admin-subtle: oklch(0.965 0.05 38.402);

  --color-role-staff: oklch(0.588 0.158 241.966);
  --color-role-staff-subtle: oklch(0.951 0.04 241.966);

  --color-role-customer: oklch(0.723 0.17 142.5);
  --color-role-customer-subtle: oklch(0.962 0.044 142.5);

  /* ── Discount type badges ─────────────────────────────────── */
  --color-discount-coupon: oklch(0.65 0.18 280);
  --color-discount-coupon-subtle: oklch(0.958 0.035 280);

  --color-discount-promotion: oklch(0.553 0.195 38.402);
  --color-discount-promotion-subtle: oklch(0.965 0.05 38.402);
}
```

---

## Semantic Token Usage Guide

### Order Status

| Status           | Badge background                   | Badge text                    |
| ---------------- | ---------------------------------- | ----------------------------- |
| pending          | `bg-order-pending-subtle`          | `text-order-pending`          |
| confirmed        | `bg-order-confirmed-subtle`        | `text-order-confirmed`        |
| processing       | `bg-order-processing-subtle`       | `text-order-processing`       |
| shipped          | `bg-order-shipped-subtle`          | `text-order-shipped`          |
| delivered        | `bg-order-delivered-subtle`        | `text-order-delivered`        |
| cancelled        | `bg-order-cancelled-subtle`        | `text-order-cancelled`        |
| return_requested | `bg-order-return-requested-subtle` | `text-order-return-requested` |
| return_approved  | `bg-order-return-approved-subtle`  | `text-order-return-approved`  |
| return_rejected  | `bg-order-return-rejected-subtle`  | `text-order-return-rejected`  |
| refunded         | `bg-order-refunded-subtle`         | `text-order-refunded`         |

### Stock Status

| Status       | Badge background      | Badge text       | Threshold                                 |
| ------------ | --------------------- | ---------------- | ----------------------------------------- |
| In stock     | `bg-stock-in-subtle`  | `text-stock-in`  | above low-stock threshold                 |
| Low stock    | `bg-stock-low-subtle` | `text-stock-low` | at or below variant's `lowStockThreshold` |
| Out of stock | `bg-stock-out-subtle` | `text-stock-out` | `stock === 0`                             |

### Review Status

| Status   | Badge background            | Badge text             |
| -------- | --------------------------- | ---------------------- |
| approved | `bg-review-approved-subtle` | `text-review-approved` |
| pending  | `bg-review-pending-subtle`  | `text-review-pending`  |
| rejected | `bg-review-rejected-subtle` | `text-review-rejected` |

### Product Status

| Status   | Badge background             | Badge text              | Meaning                                    |
| -------- | ---------------------------- | ----------------------- | ------------------------------------------ |
| active   | `bg-product-active-subtle`   | `text-product-active`   | `isActive: true` — visible on storefront   |
| inactive | `bg-product-inactive-subtle` | `text-product-inactive` | `isActive: false` — hidden from storefront |
| draft    | `bg-product-draft-subtle`    | `text-product-draft`    | `isPublished: false` — not yet live        |

### Role Badges

| Role     | Badge background          | Badge text           |
| -------- | ------------------------- | -------------------- |
| admin    | `bg-role-admin-subtle`    | `text-role-admin`    |
| staff    | `bg-role-staff-subtle`    | `text-role-staff`    |
| customer | `bg-role-customer-subtle` | `text-role-customer` |

### Discount Type Badges

| Type      | Badge background               | Badge text                |
| --------- | ------------------------------ | ------------------------- |
| Coupon    | `bg-discount-coupon-subtle`    | `text-discount-coupon`    |
| Promotion | `bg-discount-promotion-subtle` | `text-discount-promotion` |

### Chart Colors

| Analytics series               | Token                                 |
| ------------------------------ | ------------------------------------- |
| Revenue trend (primary line)   | `var(--chart-1)`                      |
| Order volume                   | `var(--chart-2)`                      |
| Average order value            | `var(--chart-3)`                      |
| Returns / refunds              | `var(--chart-4)`                      |
| New customers                  | `var(--chart-5)`                      |
| Top products bar               | `var(--chart-1)`                      |
| Top brands bar                 | `var(--chart-2)`                      |
| Stock breakdown — in stock     | `var(--color-stock-in)`               |
| Stock breakdown — low stock    | `var(--color-stock-low)`              |
| Stock breakdown — out of stock | `var(--color-stock-out)`              |
| Order status distribution      | use matching `--color-order-*` tokens |

---

## Typography

| Element               | Font       | Size | Weight |
| --------------------- | ---------- | ---- | ------ |
| Page headings (h1)    | Noto Serif | 30px | 700    |
| Section headings (h2) | Noto Serif | 24px | 700    |
| Card headings (h3)    | Noto Serif | 18px | 600    |
| Body text             | Inter      | 14px | 400    |
| Labels                | Inter      | 14px | 500    |
| Table headers         | Inter      | 12px | 600    |
| Badges / status       | Inter      | 12px | 500    |
| Muted / timestamps    | Inter      | 12px | 400    |
| Price display         | Inter      | 16px | 600    |
| Product name (PDP)    | Noto Serif | 24px | 700    |

Font loading — always use `next/font/google`, never a `<link>` tag:

```ts
// app/fonts.ts
import { Inter, Noto_Serif } from "next/font/google";

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const notoSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-heading",
});
```

```tsx
// app/layout.tsx
import { inter, notoSerif } from "@/app/fonts";

<body className={`${inter.variable} ${notoSerif.variable} font-sans`}>
```

---

## shadcn Token Quick Reference

| Token                  | Light value           | Usage                                         |
| ---------------------- | --------------------- | --------------------------------------------- |
| `--background`         | white                 | Page background                               |
| `--foreground`         | near-black            | Default text                                  |
| `--card`               | white                 | Card backgrounds                              |
| `--card-foreground`    | near-black            | Card text                                     |
| `--primary`            | warm orange           | Primary buttons, active states, brand accents |
| `--primary-foreground` | warm off-white        | Text on primary                               |
| `--secondary`          | light gray            | Secondary buttons                             |
| `--muted`              | light teal-gray       | Muted backgrounds, input fills                |
| `--muted-foreground`   | medium gray           | Muted text, placeholders, timestamps          |
| `--accent`             | light teal-gray       | Hover states                                  |
| `--destructive`        | red                   | Delete actions, error states                  |
| `--border`             | light blue-gray       | All borders                                   |
| `--input`              | light blue-gray       | Input borders                                 |
| `--sidebar`            | near-white            | Sidebar background                            |
| `--sidebar-primary`    | warm orange (lighter) | Active sidebar items                          |

---

## Invariants

- Never hardcode oklch, hex, rgb, or hsl values in components — always use tokens
- Never use raw Tailwind color classes (`bg-green-500`, `text-red-600`) — use semantic tokens
- Headings (h1/h2/h3, product names) always use `font-heading` (Noto Serif) — never Inter
- Body and UI text always use `font-sans` (Inter)
- Both fonts must be loaded via `next/font/google` with their CSS variable set
- Always use the `-subtle` variant for badge backgrounds, the base token for badge text
- Order status badges always use `--color-order-*` tokens — never generic colors
- Stock status display always uses `--color-stock-*` tokens — never approximate with shadcn defaults
- Chart colors follow the table above — never hardcode chart colors in components
- Prefer canonical Tailwind classes over arbitrary values: `h-105` not `h-[420px]`, `w-64` not `w-[256px]`, `p-6` not `p-[24px]`; only use bracket notation when no canonical class exists
- Interactive elements (buttons, icon buttons, clickable cards, links styled as buttons) always include `cursor-pointer`
