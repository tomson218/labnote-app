# labnote.

Your personal lab notebook. Keep examination results (blood work, hormones, vitamins…) in your own MongoDB, see what is out of range, follow trends, prepare doctor visits and print a report for your doctor. English and Polish.

> Not medical advice. Reference ranges are generic; always use the ones on your lab report and talk to your doctor.

## Features

- **Results**: enter by hand, paste a report's text, or pick a photo or scan of a printed report (read by OCR in the browser, no AI); values are checked against reference ranges (low / normal / high), with how many % a value is above or below its norm. Value fields take numbers only.
- **Attachments**: keep the photo a result was read from, or add images later (PNG, JPG, WebP, GIF, BMP, AVIF, up to 5 MB). They are stored with the examination and shown only to you.
- **Trends**: a chart and a table per parameter, with a straight-line projection and a list of values that are, or are heading, out of range.
- **Doctor visits**: date, type of doctor (a list), the doctor (pick one from earlier visits or type a full name), notes and the examinations to discuss.
- **Report / PDF**: pick examinations (and a visit), then print or "Save as PDF". Pick one examination over time to get a side-by-side table of its values and how they changed.
- **AI explanation** (optional): Claude explains the values in plain words. It is not a doctor and the app says so. Off unless `ANTHROPIC_API_KEY` is set.
- **Accounts**: e-mail + password (hashed with scrypt by Better Auth) or Google. Every page except login and register needs a session.
- **Languages**: English and Polish, switch in the header. Examination and parameter names follow the language.
- **Coming next**: doctor visits in Google Calendar, with its e-mail and phone reminders (see the [roadmap](ai/docs/roadmap.md)).

## Architecture

![Labnote architecture: routes and components use TanStack Query, which calls server functions over RPC; server functions check the session with Better Auth, validate with zod and call repositories, which reach MongoDB through Prisma, always filtered by userId](docs/architecture.svg)

- **Browser:** file routes prefetch data in their loaders; components read it with TanStack Query (`api/queries`) and change it with mutations (`api/mutations`), which refresh the cache afterwards. Import and OCR run in the browser.
- **Server:** server functions are the only API. Each one checks the session (`authMiddleware`), validates input with zod and calls a repository; every repository query filters by the signed-in user's id.
- **Data:** Prisma 6.19 on a MongoDB replica set. The optional Claude API is called only from the server.

More in [ai/docs/architecture.md](ai/docs/architecture.md).

## Screenshots

Dummy data for a demo patient, taken from the production build with `pnpm screenshots`, in the order you would use the app: create an account, sign in, then add and follow results.

|                                                                                                                               |                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **1. Create an account**                                                                                                      | **2. Sign in**                                                                                                |
| ![Registration form filled in](docs/screenshots/01-register.png)                                                              | ![Sign-in form filled in](docs/screenshots/02-login.png)                                                      |
| **3. Overview**                                                                                                               | **4. All results**                                                                                            |
| ![Overview: stats and recent examinations](docs/screenshots/03-overview.png)                                                  | ![All examinations with out-of-range counts](docs/screenshots/04-results.png)                                 |
| **5. Result with % beyond the norm**                                                                                          | **6. Add a result (numbers only)**                                                                            |
| ![Blood count with range meters, flags and how far each value is beyond its norm](docs/screenshots/05-result-detail.png)      | ![Result form where the value field accepted only the number 104,5](docs/screenshots/06-add-result.png)       |
| **7. Import from a photo (OCR)**                                                                                              | **8. Trends**                                                                                                 |
| ![Values read from a photo of a printed report, ready to check and save](docs/screenshots/07-import-photo.png)                | ![Trends: values that need attention](docs/screenshots/08-trends.png)                                         |
| **9. Glucose trend with a projection**                                                                                        | **10. Doctor visits**                                                                                         |
| ![Glucose chart with reference band and projected next value](docs/screenshots/09-trend-glucose.png)                          | ![Upcoming and past visits](docs/screenshots/10-visits.png)                                                   |
| **11. Visit: type of doctor and doctor**                                                                                      | **12. Form validation**                                                                                       |
| ![Visit form with the type of doctor picked from a list and a doctor from earlier visits](docs/screenshots/11-visit-form.png) | ![Visit form showing a field error](docs/screenshots/12-visit-form-validation.png)                            |
| **13. Report for a visit (print / PDF)**                                                                                      | **14. Report: one examination over time**                                                                     |
| ![Printable report with visit notes](docs/screenshots/13-report-visit.png)                                                    | ![Report comparing four glucose results side by side with the change](docs/screenshots/14-report-compare.png) |
| **15. Polish**                                                                                                                |                                                                                                               |
| ![Overview in Polish](docs/screenshots/15-overview-polish.png)                                                                |                                                                                                               |

### On a phone

Below the `xl` breakpoint the navigation, language switch and account fold into a hamburger menu. Taken at 390 × 844 (iPhone 13 / 14 size).

<table>
	<tr>
		<th>16. Overview</th>
		<th>17. Menu open</th>
		<th>18. Result</th>
		<th>19. Trend</th>
		<th>20. Visits</th>
	</tr>
	<tr>
		<td><img src="docs/screenshots/16-phone-overview.png" width="180" alt="Overview on a phone, with the hamburger button in the header"></td>
		<td><img src="docs/screenshots/17-phone-menu-open.png" width="180" alt="Hamburger menu open: pages, language switch and sign out"></td>
		<td><img src="docs/screenshots/18-phone-result-detail.png" width="180" alt="Blood count on a phone with See trends, Edit and Delete"></td>
		<td><img src="docs/screenshots/19-phone-trend-glucose.png" width="180" alt="Glucose trend chart with its projection on a phone"></td>
		<td><img src="docs/screenshots/20-phone-visits.png" width="180" alt="Upcoming visit card on a phone, its actions wrapped onto two lines"></td>
	</tr>
</table>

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
