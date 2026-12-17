# Import from files

Everything runs in the browser. Nothing is uploaded until the user saves.

1. **Importer** (`src/features/import/lib/file-importers.ts`) turns a `File` into plain text:
   - `TEXT`: `.txt`, `.csv`, `text/*` → `file.text()`
   - `IMAGE`: `image/*` → OCR with `tesseract.js` (`lib/image-text.ts`), Polish LSTM model, reporting progress (0–1) to the page. Failures become the `ocrFailed` error.
2. **Parser** (`lib/text-parser.ts`, `lib/detect-exam-type.ts`):
   - `parseLabText(text, parameters)`: one parameter per line. The line starts with the name, key or an alias, followed by the value, an optional unit and an optional range (`12,0 - 16,0`, `< 190`, `> 45`). A printed range overrides the catalogue range. Polish decimal commas are supported. When several labels fit a line, the longest wins (`Neutrofile %` beats `Neutrofile`); on a tie, the parameter whose unit the line uses wins. That is how `Neutrofile 3,48 tys/µl` and `Neutrofile 57,6 %` become the count and the percentage.
   - `detectExamType(text, examTypes)`: picks the type with the most recognised parameters. On a tie it takes the smaller panel, so a report with only the basic blood count lines gets `MORF`, and one with the differential gets `MORF5`.
3. `/import` prefills `ExaminationForm` with the parsed results. A chosen file is read straight away; the saved `source` is the importer's (`TEXT` or `IMAGE`), and typing in the text box switches it back to `TEXT`. The user reviews, then saves.

## Keeping the photo (attachments)

When the chosen file was an image, the page shows **Keep the photo with the examination** (ticked by default). `usePhotoToKeep` (`features/attachments/hooks`) passes an `onSaved` callback to `ExaminationForm`: after the examination is saved, it uploads the photo as an attachment and opens the result. If the upload fails, the examination stays saved and the result page says so (`?attachment=failed`). See [features.md](features.md#attachments-featuresattachments).

## Adding a format (PDF, OCR, ...)

Use the `add-importer` skill. In short, add a `FileImporter` to the `importers` array that implements `accepts` and `extractText`, and extend `acceptedFileTypes`.

## OCR (photos and scans)

- No AI and no outside service: `tesseract.js` runs in a Web Worker in the browser, and the image never leaves the computer.
- The library is loaded with a dynamic `import()`, so it stays out of the main bundle.
- The engine is self-hosted. The `labnote-ocr-assets` plugin in `vite.config.ts` copies the worker, the WebAssembly cores and `pol.traineddata.gz` (`@tesseract.js-data/pol`, best_int model, 2.6 MB) into `public/ocr` (git-ignored) in its `config` hook. It must run that early, because nitro skips a `public/` folder that is missing when it is configured.
- Recognition quality: sharp, straight, well-lit photos work best. OCR may misread units (`µl` as `ul`); only names and numbers matter to the parser. If a name is misread often, add an alias in the catalogue.
- Tests: `tests/unit/importers.test.ts` mocks `tesseract.js`; the e2e test `imports results from a photo of a printed report` runs real OCR in Chromium on a report it draws and screenshots.

Test every parser change in `tests/unit/text-parser.test.ts` with real-looking report lines.
