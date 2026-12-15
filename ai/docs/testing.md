# Testing

| Layer       | Command                 | Where                | DB                                      |
| ----------- | ----------------------- | -------------------- | --------------------------------------- |
| Unit        | `pnpm test`             | `tests/unit/`        | none (jsdom)                            |
| Integration | `pnpm test:integration` | `tests/integration/` | `mongo-test` :27018 / `labnote_test`    |
| E2E         | `pnpm test:e2e`         | `tests/e2e/`         | `mongo-test` :27018 / `labnote_e2e`     |
| Coverage    | `pnpm test:coverage`    | unit + integration   | `mongo-test` (for the integration part) |

Start the databases first with `pnpm db:up`.

## Unit (Vitest projects: `unit`)

Pure logic plus component rendering with Testing Library. No Prisma at runtime.

- `tests/setup/render.tsx`: `await renderWithProviders(<X />, { language, path })` renders inside a memory router, a query client and the translation provider, and returns `router` so a test can assert `router.state.location`.
- `tests/setup/fixtures.ts`: examinations, visits and trends built from the Prisma-derived types.
- Server functions and the auth client are replaced with `vi.mock` + `vi.hoisted` in the test that needs them. The Claude SDK is mocked the same way, so unit tests never call the paid API.

## Coverage

`vitest.config.ts` measures `src/features/**` and `src/shared/**` and fails under **80%** for lines, statements, functions or branches. Not measured there: `src/routes/**`, `server/*-functions.ts`, the Better Auth server config and the generated `shared/ui`; they only run inside the real server, so the e2e suite covers them. CI runs `pnpm test:coverage`.

## Integration (Vitest project: `integration`)

- `tests/setup/integration-global.ts` runs `prisma db push` against the test DB.
- `tests/setup/integration.ts` points `DATABASE_URL` at the test DB **before** `@/shared/lib/db` loads and wipes collections before each test.
- `assertTestDatabase()` refuses any DB whose name lacks `test`/`e2e`, so it cannot wipe dev data.
- Files run serially (`fileParallelism: false`).

## E2E (Playwright)

`tests/setup/e2e-global.ts` pushes the schema, wipes data and seeds the catalogue in `labnote_e2e`. `pnpm test:e2e` builds first; Playwright's `webServer` then runs `.output/server/index.mjs` on :3100 against that DB. Locally, an already running :3100 server is reused.

On Windows, Playwright needs about 3 minutes to stop its own web server after the run. The faster local loop is to run `pnpm e2e:serve` (build, then serve on :3100 against `labnote_e2e`, see `tests/e2e/e2e.env`) in one terminal and `pnpm exec playwright test` in another; the running server is reused.

Override the test Mongo with `DATABASE_URL_TEST` (in CI an optional repository secret). The database name in it is replaced per suite.

## CI

`.github/workflows/ci.yml` has four jobs:

- `quality`: format, lint, typecheck, knip, unit tests, build
- `integration`: unit + integration tests with the coverage gate (`pnpm test:coverage`), against `mongo-test`
- `e2e`: Playwright against a production build and `mongo-test`; a throwaway `BETTER_AUTH_SECRET` is generated per run and `ANTHROPIC_API_KEY` is empty
- `docker`: builds the image

## Screenshots

`pnpm e2e:serve` in one terminal, then `pnpm screenshots`. `scripts/take-screenshots.ts` recreates a "Demo Patient" with dummy data in `labnote_e2e` (never the dev database), drives the build with Playwright and writes `docs/screenshots/*.png` for the README. Retake them after visible UI changes.
