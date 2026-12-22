# Labnote

Personal lab-results notebook: store examination results (blood work etc.) in a local MongoDB, compare them with reference ranges, follow trends, prepare doctor visits and print reports. English and Polish.

**Stack:** TanStack Start (React 19, file routes, server functions) · TanStack Query · Better Auth · Prisma 6 + MongoDB (replica set) · shadcn/ui + Tailwind v4 · Recharts · Claude API (optional) · Vitest · Playwright.

## Commands

- `pnpm db:up`: dev Mongo (:27017) and test Mongo (:27018) in Docker
- `pnpm db:push && pnpm db:seed`: sync the schema and seed the exam catalogue
- `pnpm dev`: app on :3000 (needs `.env`, see `.env.example`)
- `pnpm check`: format, lint, typecheck, knip, unit tests (run before finishing)
- `pnpm test:coverage` / `pnpm test:integration` / `pnpm test:e2e`: need `db:up`

## Rules

- **Folders:** `src/shared/{ui,components,layout,lib}` for shared code; `src/features/<feature>/{components,api,server,data,lib,schemas,types}`. `api/queries/` and `api/mutations/` hold one file per TanStack Query query or mutation (`visits-query.ts`, `delete-visit-mutation.ts`), keys in `api/queries/<thing>-keys.ts`.
- **Types:** derive from Prisma models with `Pick`/`Omit` (`features/*/types/`); type ids as `User['id']`, `Examination['id']`. Don't declare new DTO shapes.
- **Names:** readable whole words (`useTranslation`, not `i18n`/`t`). Destructure hooks: `const { mutateAsync: deleteVisit } = useDeleteVisit()`.
- **JSX:** flat. One `cond && <X/>` or one `a ? <A/> : <B/>` per expression. Semantic HTML5 (`<time>`, `<data>`, `<meter>`, `<dl>`, `<hgroup>`); shadcn `Input`/`Label`/`Checkbox` for form controls.
- **Styles:** reusable looks live in `src/styles/app.css`. Don't repeat long utility strings.
- **Data access:** UI → `features/*/api/{queries,mutations}` → `features/*/server` (server fns, `authMiddleware`, zod) → `data/*-repository` → Prisma. Never import a repository or `db` in components. Every query filters by `userId`.
- **Secrets:** only in `.env` / `.env.docker` (git-ignored) or CI secrets; never in compose, workflows or code.
- **Prisma:** stay on 6.19.x; Prisma 7 has no MongoDB support.
- **Python edits on Windows:** set `PYTHONUTF8=1`, otherwise files get written as cp1250.

## Deeper docs (read when touching that area)

- [ai/docs/architecture.md](ai/docs/architecture.md): folders, data flow, naming, routes, protection
- [ai/docs/features.md](ai/docs/features.md): auth, language, trends, visits, report, AI explanation
- [ai/docs/conventions.md](ai/docs/conventions.md): code style the linters enforce
- [ai/docs/data-model.md](ai/docs/data-model.md): Prisma/Mongo models, catalogue, replica set
- [ai/docs/import.md](ai/docs/import.md): file importers, text parser, OCR plan
- [ai/docs/ui.md](ai/docs/ui.md): Noir theme, global classes, charts, print
- [ai/docs/testing.md](ai/docs/testing.md): unit / integration (second DB) / e2e / coverage
- [ai/docs/roadmap.md](ai/docs/roadmap.md): OCR, PDF, Google Calendar reminders
- Skills: `.claude/skills/` (add-exam-type, add-importer, testing)
- Design: the third-party [Impeccable](https://impeccable.style) skill (`.claude/skills/impeccable`, Apache-2.0). Use `/impeccable critique`, `audit`, `polish` etc. for UI work so pages don't fall back on generic AI defaults. Update with `npx impeccable update`; don't edit its files. Its hooks live in each developer's `.claude/settings.local.json` (git-ignored).
