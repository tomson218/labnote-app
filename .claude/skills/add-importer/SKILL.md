---
name: add-importer
description: Add or extend a file importer for lab results (PDF, photo/OCR, CSV, lab-specific exports) or improve the free-text report parser in Labnote.
---

# Add an importer

1. Read `ai/docs/import.md`.
2. In `src/features/import/parsers/index.ts`, add a `FileImporter`:
   - `source`: an `ExamSource` other than `MANUAL`. For a new source, add it to the `ExamSource` enum in `prisma/schema.prisma`, to `examSources` in `src/features/exams/schema.ts` and to `sourceLabels` in `src/routes/results/$id.tsx`. Then run `pnpm exec prisma generate`.
   - `accepts(file)`: match on MIME type or extension.
   - `extractText(file)`: return plain text, one parameter per line if possible. Load heavy libraries (tesseract.js, pdfjs) with dynamic `import()`.
   - Register it in `importers` and extend `acceptedFileTypes`.
3. Keep parsing in `parsers/text.ts`. Importers only produce text. If the format has a strict structure (e.g. CSV columns), add a dedicated parser that returns `ResultValue[]`, and unit test it.
4. Tests: add cases to `tests/unit/importers.test.ts`; extend `tests/e2e/results.spec.ts` if the UI flow changes.
5. Run `pnpm check`.
