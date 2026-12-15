# Architecture

## Folders

```
src/
  routes/                 file-based routes (TanStack Router); routeTree.gen.ts is generated, committed
  router.tsx              getRouter(): default error / not-found components
  features/
    exams/
      types.ts            Pick/Omit types derived from Prisma models (single source of truth)
      schema.ts           zod validation (`satisfies z.ZodType<PrismaType>`)
      catalog.ts          built-in exam catalogue (codes, parameters, reference ranges)
      seed-catalog.ts     idempotent upsert of the catalogue (no @/ aliases, so Node can run it)
      flags.ts            low/normal/high logic, <meter> bounds, range formatting
      drafts.ts           form rows <-> ResultValue conversion
      repository.ts       Prisma queries (server only)
      server.ts           createServerFn wrappers: the only API the UI calls
    import/parsers/       file importers + free-text lab report parser
  components/
    ui/                   shadcn components (generated; ok to restyle)
    exam/                 domain components (forms, tables, badges)
  lib/                    db client, formatting, cn()
  styles/app.css          theme tokens + global component classes
prisma/                   schema.prisma, seed.ts
tests/                    unit/, integration/, e2e/, setup/
```

## Data flow

`route loader` → `server fn` (validated with zod) → `repository` → Prisma → MongoDB.
Mutations call server fns from components, then `navigate()` to fresh routes so loaders run again.

## Routes

| Path           | Purpose                                            |
| -------------- | -------------------------------------------------- |
| `/`            | overview: stats + recent examinations              |
| `/results`     | list, `?type=<examTypeId>` filter                  |
| `/results/new` | manual entry form, `?type=` preselects exam        |
| `/results/$id` | detail: values, reference ranges, flags, delete    |
| `/import`      | paste text or upload file → parsed → review → save |
| `/catalog`     | exam catalogue grouped by category                 |

## Build and run

`vite build` with the `nitro()` plugin outputs `.output/server/index.mjs`, a standalone Node server that also bundles the Prisma engine. Docker runs it (`docker compose --profile app up`).
