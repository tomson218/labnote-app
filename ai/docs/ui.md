# UI

## Look: "Noir"

Glossy black background with a soft sheen (blue-black plus a rose glow), ivory text and a rose-lipstick accent (`--primary`). Headings use the serif _Cormorant Garamond_; body text uses _Inter_. Both are self-hosted via `@fontsource`, so fonts make no external requests.

## Where styles live: `src/styles/app.css`

1. **Tokens** (`:root`): colours, radius, flag colours (`--flag-low|high|normal`) and `--sheen`. Change the theme here.
2. **`@theme inline`**: maps tokens to Tailwind (`bg-primary`, `text-flag-high`, `font-display`, ...).
3. **`@utility surface` / `surface-pad`**: glass card surfaces. They are utilities so other classes can `@apply` them.
4. **`@layer components`**: reusable classes (`page`, `page-header`, `page-title`, `eyebrow`, `lede`, `hero`, `stat`, `card-grid`, `form-grid`, `field`, `actions`, `empty-state`, `nav-link`, `num`, `range-meter`).

Rule: if a utility string would appear in more than one place, make it a class here.

## Components

- `src/components/ui/*`: shadcn (new-york, `radix-ui`). Add more with `pnpm dlx shadcn@latest add <name>`. The CLI may write `from "cn"`; fix it to `@/lib/utils`.
- `components/exam/flag-badge.tsx`: the single map from flag to label and colour.
- `components/page-header.tsx`, `empty-state.tsx`: page scaffolding.

## JSX conventions

- One `&&` or one ternary per JSX expression. Compute booleans first (`const isEmpty = ...`). ESLint enforces `no-nested-ternary` and flat logical expressions.
- Prefer native HTML5: `<meter>` for ranges, `<time dateTime>`, `<data value>`, `<dl>`, `<hgroup>`, native `<select>` (shadcn `NativeSelect`), `<input type="date">`.
