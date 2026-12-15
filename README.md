# labnote.

Your personal lab notebook. Keep examination results (blood work, hormones, vitamins…) in your own MongoDB, see what is out of range, follow trends, prepare doctor visits and print a report for your doctor. English and Polish.

> Not medical advice. Reference ranges are generic; always use the ones on your lab report and talk to your doctor.

## Features

- **Results**: enter by hand, paste a report's text, or pick a photo or scan of a printed report (read by OCR in the browser, no AI); values are checked against reference ranges (low / normal / high), with how many % a value is above or below its norm. Value fields take numbers only.
- **Trends**: a chart and a table per parameter, with a straight-line projection and a list of values that are, or are heading, out of range.
- **Doctor visits**: date, type of doctor (a list), the doctor (pick one from earlier visits or type a full name), notes and the examinations to discuss.
- **Report / PDF**: pick examinations (and a visit), then print or "Save as PDF". Pick one examination over time to get a side-by-side table of its values and how they changed.
- **AI explanation** (optional): Claude explains the values in plain words. It is not a doctor and the app says so. Off unless `ANTHROPIC_API_KEY` is set.
- **Accounts**: e-mail + password (hashed with scrypt by Better Auth) or Google. Every page except login and register needs a session.
- **Languages**: English and Polish, switch in the header. Examination and parameter names follow the language.
- **Coming next**: doctor visits in Google Calendar, with its e-mail and phone reminders (see the [roadmap](ai/docs/roadmap.md)).

## Screenshots

Dummy data for a demo patient, taken from the production build with `pnpm screenshots`.

| Overview                                                                                             | Trends                                                                             |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ![Overview: stats and recent examinations](docs/screenshots/02-overview.png)                         | ![Trends: values that need attention](docs/screenshots/05-trends.png)              |
| **Glucose trend with a projection**                                                                  | **Result detail with reference ranges**                                            |
| ![Glucose chart with reference band and projected next value](docs/screenshots/06-trend-glucose.png) | ![Blood count with range meters and flags](docs/screenshots/04-result-detail.png)  |
| **Report for the doctor (print / PDF)**                                                              | **Doctor visits**                                                                  |
| ![Printable report with visit notes](docs/screenshots/08-report.png)                                 | ![Upcoming and past visits](docs/screenshots/07-visits.png)                        |
| **Import from report text**                                                                          | **Form validation**                                                                |
| ![Parsed values ready to save](docs/screenshots/09-import.png)                                       | ![Visit form showing a field error](docs/screenshots/10-visit-form-validation.png) |
| **Results**                                                                                          | **Polish**                                                                         |
| ![All examinations](docs/screenshots/03-results.png)                                                 | ![Overview in Polish](docs/screenshots/11-overview-polish.png)                     |

![Sign-in page](docs/screenshots/01-login.png)

## Quick start

```bash
pnpm install
cp .env.example .env          # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
pnpm db:up                    # MongoDB for dev (:27017) and tests (:27018), bound to 127.0.0.1
pnpm db:push && pnpm db:seed  # schema + exam catalogue
pnpm dev                      # http://localhost:3000
```

Optional:

- Google login: set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
- AI explanations: set `ANTHROPIC_API_KEY` (a key from the Claude Console). Without it the button is hidden.

Production build in Docker: `cp .env.docker.example .env.docker`, fill it in (use the **same** `BETTER_AUTH_SECRET` as in `.env`, because both use the `labnote` database), then `docker compose --profile app up -d app`. Stop it before `pnpm dev`; both use port 3000. No secrets live in `docker-compose.yml` or the CI workflow.

## Scripts

| Script                          | What it does                                                        |
| ------------------------------- | ------------------------------------------------------------------- |
| `pnpm check`                    | prettier, eslint, tsc, knip, unit tests                             |
| `pnpm test:coverage`            | unit + integration tests with the 80% coverage gate (needs `db:up`) |
| `pnpm test:integration`         | repository tests against the second MongoDB                         |
| `pnpm test:e2e`                 | Playwright against a production build and the test DB               |
| `pnpm lint:fix` / `pnpm format` | auto-fix                                                            |

## Tests and coverage

| Suite       | Tests | Runs against                               |
| ----------- | ----: | ------------------------------------------ |
| Unit        |   152 | jsdom; server functions and SDKs mocked    |
| Integration |     9 | second MongoDB (`labnote_test`)            |
| E2E         |    14 | production build + `labnote_e2e`, Chromium |

Coverage of `src/features` and `src/shared` (unit + integration, `pnpm test:coverage`). CI fails under **80%** on any column.

| Area                 | Statements |  Branches | Functions |     Lines |
| -------------------- | ---------: | --------: | --------: | --------: |
| features/auth        |      96.7% |     94.4% |    100.0% |     98.1% |
| features/exams       |      98.9% |     94.3% |     98.9% |     99.4% |
| features/explanation |      97.0% |     88.9% |    100.0% |     96.7% |
| features/import      |      98.8% |     89.6% |    100.0% |    100.0% |
| features/language    |      87.7% |     90.5% |     78.1% |     86.5% |
| features/report      |     100.0% |    100.0% |    100.0% |    100.0% |
| features/trends      |      98.1% |     94.0% |     96.8% |     98.5% |
| features/visits      |     100.0% |    100.0% |    100.0% |    100.0% |
| shared/components    |     100.0% |     90.0% |    100.0% |    100.0% |
| shared/layout        |     100.0% |    100.0% |    100.0% |    100.0% |
| shared/lib           |     100.0% |     87.5% |    100.0% |    100.0% |
| **Total**            |  **97.8%** | **93.6%** | **96.9%** | **98.1%** |

Not in that table: routes, server functions, the Better Auth server config and the generated shadcn components. They run only inside the real server, so the e2e suite covers them. Measured on 2026-12-15.

## Docs

For contributors and AI agents: [CLAUDE.md](CLAUDE.md) and [ai/docs](ai/docs). The plan for PDF import and Google Calendar reminders is in [ai/docs/roadmap.md](ai/docs/roadmap.md).
