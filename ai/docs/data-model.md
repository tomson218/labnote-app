# Data model

Schema: `prisma/schema.prisma`. MongoDB has no migrations. `pnpm db:push` syncs indexes and unique constraints.

## Models

- **ExamType**: catalogue entry, unique `code` (e.g. `MORF`, `LIPID`, `THYROID`). It embeds `parameters: ParameterDef[]` (key, name, unit, refLow, refHigh, aliases).
- **Examination**: one performed test, owned by a user (`userId`). It holds `examTypeId`, `takenAt`, `lab?`, `notes?`, `source` (`MANUAL | TEXT | IMAGE`) and embeds `results: ResultValue[]`.
- **DoctorVisit**: owned by a user. `visitedAt`, `doctor`, `specialty?` (a key from `visits/lib/specialties.ts`, or older free text), `notes?`, `examinationIds` (ObjectIds of the user's own examinations).
- **Attachment**: an image kept with an examination, owned by a user. `examinationId`, `fileName`, `mimeType`, `size`, `data` (the bytes, `Bytes`), `createdAt`. Deleting the examination or the user deletes its attachments (`onDelete: Cascade`, emulated by Prisma on MongoDB; covered by an integration test). Images are capped at 5 MB to stay well under MongoDB's 16 MB document limit, and lists never select `data`. `User.attachments` is hand-added like `doctorVisits`.
- **User, Session, Account, Verification, Jwks**: Better Auth tables (the field shapes follow its Prisma schema). `Account.password` holds the scrypt hash. `User.doctorVisits` is a hand-added relation: keep it if you regenerate the auth schema.

`ResultValue` is a **snapshot**: name, unit and reference range are copied from the catalogue at entry time, or taken from the lab report. Later catalogue edits never change history.

## Types

Never hand-write model shapes. Derive them in `src/features/<feature>/types/*.ts`:

```ts
export type ExaminationInput = Omit<Examination, 'id' | 'createdAt' | 'updatedAt'>
export type RangeInput = Pick<ResultValue, 'value' | 'refLow' | 'refHigh'>
```

Zod schemas use `satisfies z.ZodType<...>` against these types so they cannot drift.

## Catalogue

`src/features/exams/lib/catalog.ts` lists common Polish lab tests, the kind offered by diag.pl and similar labs. Reference ranges are generic adult values. The range printed on the user's own report wins and can be edited per result. Seed with `pnpm db:seed`; it is idempotent and upserts by `code`. Use the `add-exam-type` skill to extend it.

The blood count comes in two types to pick from: `MORF` (basic: WBC, RBC, HGB, HCT, MCV, MCH, MCHC, PLT) and `MORF5` (the same plus RDW, PDW, MPV, P-LCR, PCT and the 5-part white cell differential: neutrophils, lymphocytes, monocytes, eosinophils, basophils, each as a count `NEUT` and a percentage `NEUT_PCT`). They share keys like `WBC`; trends are drawn per type, so the two never mix.

The catalogue is not scraped from diag.pl. It is maintained in code, which avoids depending on a third-party site's markup and terms.

## MongoDB specifics

- Prisma needs a **replica set** (it uses transactions for writes). docker-compose runs single-node `rs0` replica sets, initiated by the healthcheck.
- URLs need `?replicaSet=rs0&directConnection=true`.
- **Prisma 7 does not support MongoDB.** Stay on 6.19.x and the `prisma-client-js` generator. `pnpm audit` reports issues in Prisma 6's CLI config loader (dev-only); its only "fix" is Prisma 7.
