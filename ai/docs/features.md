# Features

## Auth (`features/auth`)

- Better Auth with the Prisma adapter (MongoDB). E-mail + password: Better Auth hashes passwords with **scrypt** before they reach the database; the `Account.password` field never holds plain text.
- Google login is on when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set (redirect URI `/api/auth/callback/google`).
- The `jwt` plugin issues signed JWTs (`/api/auth/token`, keys in `Jwks`) for future API clients; the browser uses the session cookie.
- `_authed.tsx` guards the pages; `authMiddleware` guards the server functions. `safeRedirect` allows only internal `?redirect=` paths.
- Required env: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.

## Language (`features/language`)

- English (default) and Polish. `translations/en.ts` is the source of truth; `pl.ts` must have the same shape (`Translations = typeof en`).
- The choice is stored in the `labnote-language` cookie; without it, `Accept-Language` decides. Root `beforeLoad` reads it, so the server renders the right language.
- In components: `const { text, language } = useTranslation()`. Server errors are short codes (`saveFailed`) that `translateError(text, code)` turns into a message.
- Dates and numbers go through `formatDate` / `formatNumber` with the language (`11.2` vs `11,2`).

## Trends (`features/trends`)

- `buildParameterTrends` turns examinations into one series per parameter. `projectNextPoint` fits a straight line (`linearFit`) through at least 3 values and projects one average gap ahead (never below 0).
- `outlookFor`: `outOfRange` (latest value is), `leavingRange` (projection will be), `stable`. `buildWatchList` collects the first two.
- Chart (Recharts): reference band and dashed limits, solid history, dashed projection, ▲/▼ markers for high/low so colour is never the only signal, a tooltip, and a table view of the same numbers. Axis ticks are round steps (`chartScale`). Low/high colours (`--chart-low`, `--chart-high`) were checked for colour-blind separation on the dark surface.
- It is a straight line, not a prediction of health; the page says so.

## Doctor visits (`features/visits`)

- `DoctorVisit`: `visitedAt`, `doctor`, `specialty?`, `notes?`, `examinationIds`. The server keeps only ids of the user's own examinations.
- `/visits` splits into upcoming and past. Each card links to edit, delete, and "Print for the doctor" (opens `/report` with the visit and its examinations picked).

## Report / PDF (`features/report`)

- `/report?ids=…&visit=…`: the picker writes its choice into the URL (validated search params), so a report can be bookmarked or reloaded.
- Printing uses the browser (`window.print()` → "Save as PDF"). `@media print` in `app.css` switches to black on white and hides everything with `.no-print`, the header and the footer.

## AI explanation (`features/explanation`)

- Off unless `ANTHROPIC_API_KEY` is set; the button is not rendered when it is off.
- `explainExamination` (POST, signed-in, own examination only) sends the examination name, date, values, units and reference ranges (no user name or e-mail) to Claude (`claude-opus-5-5`, low effort, server-side refusal fallbacks on).
- The system prompt: plain words, under 250 words, no diagnosis, no medication or dose advice, always ends by pointing to a doctor. It is not a medical referee, and the UI says so above the button.
- Errors map to codes: `explanationRefused`, `explanationBusy` (rate limit), `explanationFailed`.

## Import (`features/import`)

Paste a report's text or choose a text file, photo or scan. Photos are read by OCR in the browser (tesseract.js, no AI), with a progress bar. See [import.md](import.md).
