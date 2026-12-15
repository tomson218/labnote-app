# Import from files

Everything runs in the browser. Nothing is uploaded until the user saves.

1. **Importer** (`src/features/import/lib/file-importers.ts`) turns a `File` into plain text:
   - `TEXT`: `.txt`, `.csv`, `text/*` → `file.text()`
   - `IMAGE`: `image/*`, a placeholder that rejects with "not available yet"
2. **Parser** (`lib/text-parser.ts`, `lib/detect-exam-type.ts`):
   - `parseLabText(text, parameters)`: one parameter per line. The line starts with the name, key or an alias, followed by the value, an optional unit and an optional range (`12,0 - 16,0`, `< 190`, `> 45`). A printed range overrides the catalogue range. Polish decimal commas are supported.
   - `detectExamType(text, examTypes)`: picks the type with the most recognised parameters.
3. `/import` prefills `ExaminationForm` with the parsed results (`source: 'TEXT'`). The user reviews, then saves.

## Adding a format (PDF, OCR, ...)

Use the `add-importer` skill. In short, add a `FileImporter` to the `importers` array that implements `accepts` and `extractText`, and extend `acceptedFileTypes`.

OCR plan: implement `imageImporter.extractText` with `tesseract.js` (`lang: 'pol'`), loaded via dynamic `import()` so it stays out of the main bundle, and return the recognised text. The existing parser then handles it. Tune aliases in the catalogue if OCR output differs.

Test every parser change in `tests/unit/text-parser.test.ts` with real-looking report lines.
