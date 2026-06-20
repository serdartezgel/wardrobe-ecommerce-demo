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
