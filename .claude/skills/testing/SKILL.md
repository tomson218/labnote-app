---
name: testing
description: Run or write Labnote tests (unit, integration against the second MongoDB, Playwright e2e) and diagnose failures. Use before finishing any code change or when tests fail.
---

# Testing

Read `ai/docs/testing.md` for details.

## Run

1. Always: `npm run check` (format, lint, types, knip, unit).
2. Data or repository changes: `npm run db:up`, then `npm run test:integration`.
3. UI flow changes: `npm run db:up`, then `npm run test:e2e`.

If Docker is not running, say so; do not skip silently.

## Write

- Pure logic goes in `tests/unit/*.test.ts`; components go in `*.test.tsx` with Testing Library (query by role or label).
- Repository behaviour goes in `tests/integration/*.test.ts`. Import from `@/features/...`. The DB is wiped before each test, so seed with `seedCatalog(db)`.
- User flows go in `tests/e2e/*.spec.ts`. Use accessible locators (`getByLabel`, `getByRole`) and `data-testid` only for table rows.
- Build test data with the Prisma-derived types (`ExaminationInput`, ...), never ad-hoc interfaces.
