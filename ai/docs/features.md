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
- Catalogue names: the catalogue is stored in Polish. `useCatalogNames()` (`exams/lib/catalog-names.ts`) gives English exam, parameter and category names by `code` / `key` when the UI is English; anything not listed keeps its stored name. Add an English name there when you add a catalogue entry.

## Results (`features/exams`)

- `flagFor` gives low / normal / high / unknown against the result's own range. `percentBeyondRange` says how far outside: in % of the crossed limit (120 with ≤ 100 is 20% above). The result, report and trend tables show it in a "Beyond the norm" column.
- Create, read, update and delete: `/results/new` (or `/import`) creates, `/results/$id` shows and deletes, `/results/$id/edit` reuses `ExaminationForm` with the saved examination (`editExamination` → `updateExamination`, filtered by `userId`). Editing keeps stored values whose parameter the catalogue no longer lists (`draftsForEditing`).
- Value and range inputs keep only digits and one decimal separator (`keepDecimalText` in `shared/lib/format.ts`) while typing or pasting; `parseDecimal` reads `12,5` and `12.5`.

## Attachments (`features/attachments`)

- Images kept with an examination: the photo an import was read from, or images added later on `/results/$id/edit` (changes there save straight away). `/results/$id` shows them read-only; nothing is shown when there are none.
- PNG, JPEG, WebP, GIF, BMP and AVIF, up to 5 MB each and 10 per examination (`lib/attachment-rules.ts`). The browser checks first for a clear message; the server checks again and takes the type from the file's first bytes (`detectImageType`), never from the name or the browser. SVG is refused: it can carry scripts.
- Uploads are `FormData` to the `addAttachment` server function. Images are served by `GET /api/attachments/$id` (`?download=1` to save), only to their owner: 401 without a session, 404 for anyone else's id. Responses are `Cache-Control: private`, `nosniff` and a `sandbox` CSP.

## Trends (`features/trends`)

- `buildParameterTrends` turns examinations into one series per parameter. `projectNextPoint` fits a straight line (`linearFit`) through at least 3 values and projects one average gap ahead (never below 0).
- `outlookFor`: `outOfRange` (latest value is), `leavingRange` (projection will be), `stable`. `buildWatchList` collects the first two.
- Chart (Recharts): reference band and dashed limits, solid history, dashed projection, ▲/▼ markers for high/low so colour is never the only signal, a tooltip, and a table view of the same numbers. Axis ticks are round steps (`chartScale`). Low/high colours (`--chart-low`, `--chart-high`) were checked for colour-blind separation on the dark surface.
- It is a straight line, not a prediction of health; the page says so.

## Doctor visits (`features/visits`)

- `DoctorVisit`: `visitedAt`, `doctor`, `specialty?`, `notes?`, `examinationIds`. The server keeps only ids of the user's own examinations.
- Type of doctor: a select of `specialties` (`visits/lib/specialties.ts`). The key (`cardiologist`) is stored and `text.specialties` names it. Free text saved before the select existed is still shown and stays selectable.
- Doctor: an input with a `<datalist>` of every doctor from earlier visits (`knownDoctors`), so you pick one or type a new full name.
- `/visits` splits into upcoming and past. Each card links to edit, delete, and "Print for the doctor" (opens `/report` with the visit and its examinations picked). The edit page (`/visits/$id`) can delete the visit too.

## Report / PDF (`features/report`)

- `/report?ids=…&visit=…`: the picker writes its choice into the URL (validated search params), so a report can be bookmarked or reloaded.
- Changes over time (`report/lib/comparison.ts`): every examination type picked at least twice gets a table, parameters in rows and dates oldest → newest in columns, out-of-range values coloured, and the change first → last in units and %. "Compare one examination over time" in the picker ticks all results of one type.
- Printing uses the browser (`window.print()` → "Save as PDF"). `@media print` in `app.css` switches to black on white and hides everything with `.no-print`, the header and the footer.

## AI explanation (`features/explanation`)

- Off unless `ANTHROPIC_API_KEY` is set; the button is not rendered when it is off.
- `explainExamination` (POST, signed-in, own examination only) sends the examination name, date, values, units and reference ranges (no user name or e-mail) to Claude (`claude-opus-5-5`, low effort, server-side refusal fallbacks on).
- The system prompt: plain words, under 250 words, no diagnosis, no medication or dose advice, always ends by pointing to a doctor. It is not a medical referee, and the UI says so above the button.
- Errors map to codes: `explanationRefused`, `explanationBusy` (rate limit), `explanationFailed`.

## Import (`features/import`)

Paste a report's text or choose a text file, photo or scan. Photos are read by OCR in the browser (tesseract.js, no AI), with a progress bar. See [import.md](import.md).
