---
name: add-exam-type
description: Add a new examination type (lab test) or new parameters to the Labnote catalogue. Use when the user wants to support a new test like "ferrytyna", "HbA1c", "lipidogram" or a test code from diag.pl.
---

# Add an exam type

1. Read `ai/docs/data-model.md` (catalogue section).
2. Edit `src/features/exams/lib/catalog.ts` and append an entry built with `param(key, name, unit, refLow, refHigh, aliases)`:
   - `code`: short, uppercase, unique (it is the upsert key; never rename an existing one).
   - `name`: as Polish labs print it (e.g. "Hemoglobina glikowana (HbA1c)").
   - `category`: reuse an existing one (Hematologia, Biochemia, Hormony, Witaminy, Stan zapalny) if it fits.
   - Use the generic adult reference range from a reputable lab; `null` for a one-sided range.
   - `aliases`: lowercase variants seen on reports (abbreviations, English names). The text importer matches them at the start of a line.
3. Add the English names to `src/features/exams/lib/catalog-names.ts`: the exam type by `code`, each parameter by `key` (skip names that are the same in both languages, like `TSH`), and a new category if there is one.
4. Add a parser test in `tests/unit/text-parser.test.ts` with a realistic report line for the new parameter.
5. Run `pnpm check`. If Mongo is up, run `pnpm db:seed` and open `/catalog`.

Do not change existing `key`s. Stored results reference them.
