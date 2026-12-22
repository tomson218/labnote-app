# UI

## Look: "Noir"

Glossy black background with a soft sheen (blue-black plus a rose glow), ivory text and a rose-lipstick accent (`--primary`). Headings use the serif _Cormorant Garamond_; body text uses _Inter_. Both are self-hosted via `@fontsource`, so fonts make no external requests.

## Where styles live: `src/styles/app.css`

1. **Tokens** (`:root`): colours, radius, flag colours (`--flag-low|high|normal`) and `--sheen`. Change the theme here.
2. **`@theme inline`**: maps tokens to Tailwind (`bg-primary`, `text-flag-high`, `font-display`, ...).
3. **`@utility surface` / `surface-pad`**: glass card surfaces. They are utilities so other classes can `@apply` them.
4. **`@layer components`**: reusable classes (`page`, `page-header`, `page-title`, `eyebrow`, `lede`, `hero`, `stat`, `card-grid`, `form-grid`, `field`, `actions`, `empty-state`, `nav-link`, `num`, `range-meter`, `page-actions`, `facts-line`, `results-section`, `results-summary`, `danger-zone`, `notice`, `route-pending`). The results table's look (row tint by flag, the stacked phone layout) is unlayered CSS keyed on `.results-table` and `data-flag`, because it must beat the shadcn table utilities.

Rule: if a utility string would appear in more than one place, make it a class here.

## Components

- `src/shared/ui/*`: shadcn (new-york, `radix-ui`). `components.json` points the CLI at `@/shared/ui` and `@/shared/lib/utils`; check the imports after `pnpm dlx shadcn@latest add <name>`.
- `features/exams/components/flag-badge.tsx`: the single map from flag to label and colour.
- `shared/components/page-header.tsx`, `empty-state.tsx`, `stat-card.tsx`: page scaffolding. `shared/layout/*`: header, navigation, footer.

## Charts

Tokens `--chart-line`, `--chart-low`, `--chart-high`, `--chart-band`, `--chart-grid`, `--chart-reference`. Low and high are blue and red-orange picked to stay apart for colour-blind readers on the dark surface; the markers also differ in shape (▲ high, ▼ low) and every chart has a table view.

## Print

The `@media print` block at the end of `app.css` turns the theme into black on white and hides `.app-header`, `.app-footer`, `.no-print` and the range meters. Use `.no-print` for any control on a printable page.

## JSX conventions

- One `&&` or one ternary per JSX expression. Compute booleans first (`const isEmpty = ...`). ESLint enforces `no-nested-ternary` and flat logical expressions.
- Prefer native HTML5: `<meter>` for ranges, `<time dateTime>`, `<data value>`, `<dl>`, `<hgroup>`, native `<select>` (shadcn `NativeSelect`), `<input type="date">`.

## Header on small screens

- From `xl` (1280px) the header is one row: logo, navigation, language, account.
- Below `xl`, `MenuToggle` (a hamburger) shows and hides `.header-menu`, a panel under the logo with the same navigation, language switch and account. The menu remembers the page it was opened on, so going to another page closes it; Escape closes it too.
