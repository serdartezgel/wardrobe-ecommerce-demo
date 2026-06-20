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

---

## Update Log

_(Agent appends one line here after each session in which a component was added or updated.)_

| Date | Component | Action | Agent note |
| ---- | --------- | ------ | ---------- |
| 2026-06-20 | None | Feature 01 reviewed | Project setup added no custom UI components. |
| 2026-06-20 | None | Feature 02 reviewed | Better Auth setup added no custom UI components. |
| 2026-06-20 | None | Features 03 and 04 reviewed | Database schema and seed script added no custom UI components. |
