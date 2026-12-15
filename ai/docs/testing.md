# Testing

| Layer       | Command                    | Where                | DB                                   |
| ----------- | -------------------------- | -------------------- | ------------------------------------ |
| Unit        | `npm test`                 | `tests/unit/`        | none (jsdom)                         |
| Integration | `npm run test:integration` | `tests/integration/` | `mongo-test` :27018 / `labnote_test` |
| E2E         | `npm run test:e2e`         | `tests/e2e/`         | `mongo-test` :27018 / `labnote_e2e`  |

Start the databases first with `npm run db:up`.

## Unit (Vitest projects: `unit`)

Pure logic: flags, parser, drafts, schema, importers, plus component rendering with Testing Library. No Prisma at runtime.

## Integration (Vitest project: `integration`)

- `tests/setup/integration-global.ts` runs `prisma db push` against the test DB.
- `tests/setup/integration.ts` points `DATABASE_URL` at the test DB **before** `@/lib/db` loads and wipes collections before each test.
- `assertTestDatabase()` refuses any DB whose name lacks `test`/`e2e`, so it cannot wipe dev data.
- Files run serially (`fileParallelism: false`).

## E2E (Playwright)

`tests/setup/e2e-global.ts` pushes the schema, wipes data and seeds the catalogue in `labnote_e2e`. `npm run test:e2e` builds first; Playwright's `webServer` then runs `.output/server/index.mjs` on :3100 against that DB. Locally, an already running :3100 server is reused.

On Windows, Playwright needs about 3 minutes to stop its own web server after the run. The faster local loop is to run `npm run e2e:serve` (build, then serve on :3100 against `labnote_e2e`, see `tests/e2e/e2e.env`) in one terminal and `npx playwright test` in another; the running server is reused.

Override the test Mongo with `DATABASE_URL_TEST`. The database name in it is replaced per suite.

## CI

`.github/workflows/ci.yml` has four jobs:

- `quality`: format, lint, typecheck, knip, unit tests, build
- `integration` and `e2e`: each starts `mongo-test` via docker compose
- `docker`: builds the image
