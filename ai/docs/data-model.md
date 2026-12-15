# Data model

Schema: `prisma/schema.prisma`. MongoDB has no migrations. `npm run db:push` syncs indexes and unique constraints.

## Models

- **ExamType**: catalogue entry, unique `code` (e.g. `MORF`, `LIPID`, `THYROID`). It embeds `parameters: ParameterDef[]` (key, name, unit, refLow, refHigh, aliases).
- **Examination**: one performed test. It holds `examTypeId`, `takenAt`, `lab?`, `notes?`, `source` (`MANUAL | TEXT | IMAGE`) and embeds `results: ResultValue[]`.

`ResultValue` is a **snapshot**: name, unit and reference range are copied from the catalogue at entry time, or taken from the lab report. Later catalogue edits never change history.

## Types

Never hand-write model shapes. Derive them in `src/features/exams/types.ts`:

```ts
export type ExaminationInput = Omit<Examination, 'id' | 'createdAt' | 'updatedAt'>
export type RangeInput = Pick<ResultValue, 'value' | 'refLow' | 'refHigh'>
```

Zod schemas use `satisfies z.ZodType<...>` against these types so they cannot drift.

## Catalogue

`src/features/exams/catalog.ts` lists common Polish lab tests, the kind offered by diag.pl and similar labs. Reference ranges are generic adult values. The range printed on the user's own report wins and can be edited per result. Seed with `npm run db:seed`; it is idempotent and upserts by `code`. Use the `add-exam-type` skill to extend it.

The catalogue is not scraped from diag.pl. It is maintained in code, which avoids depending on a third-party site's markup and terms.

## MongoDB specifics

- Prisma needs a **replica set** (it uses transactions for writes). docker-compose runs single-node `rs0` replica sets, initiated by the healthcheck.
- URLs need `?replicaSet=rs0&directConnection=true`.
- **Prisma 7 does not support MongoDB.** Stay on 6.19.x and the `prisma-client-js` generator. `npm audit` reports issues in Prisma 6's CLI config loader (dev-only); its only "fix" is Prisma 7.
