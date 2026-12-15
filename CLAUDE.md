# Labnote

Personal lab-results notebook: store examination results (blood work etc.) in a local MongoDB, compare with reference ranges, import from files.

**Stack:** TanStack Start (React 19, file routes, server functions) · Prisma 6 + MongoDB (replica set) · shadcn/ui + Tailwind v4 · Vitest · Playwright.

## Commands

- `npm run db:up`: dev Mongo (:27017) and test Mongo (:27018) in Docker
- `npm run db:push && npm run db:seed`: sync the schema and seed the exam catalogue
- `npm run dev`: app on :3000
- `npm run check`: format, lint, typecheck, knip, unit tests (run before finishing)
- `npm run test:integration` / `npm run test:e2e`: need `db:up`

## Rules

- **Types:** derive from Prisma models with `Pick`/`Omit` (`src/features/exams/types.ts`). Don't declare new DTO shapes.
- **JSX:** flat. Use one `cond && <X/>` or one `a ? <A/> : <B/>` per expression. Move logic into consts or child components. Prefer semantic HTML5 (`<time>`, `<data>`, `<meter>`, `<dl>`, `<hgroup>`).
- **Styles:** reusable looks live in `src/styles/app.css` (tokens and component classes). Don't repeat long utility strings.
- **Data access:** UI → `features/*/server.ts` (server fns) → `repository.ts` → Prisma. Never import `repository`/`db` in components.
- **Prisma:** stay on 6.19.x; Prisma 7 has no MongoDB support.
- **Python edits on Windows:** set `PYTHONUTF8=1`, otherwise files get written as cp1250.

## Deeper docs (read when touching that area)

- [ai/docs/architecture.md](ai/docs/architecture.md): folders, data flow, routes
- [ai/docs/data-model.md](ai/docs/data-model.md): Prisma/Mongo models, catalogue, replica set
- [ai/docs/import.md](ai/docs/import.md): file importers, text parser, OCR roadmap
- [ai/docs/ui.md](ai/docs/ui.md): Noir theme, global classes, shadcn
- [ai/docs/testing.md](ai/docs/testing.md): unit / integration (second DB) / e2e
- Skills: `.claude/skills/` (add-exam-type, add-importer, testing)
