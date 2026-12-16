# Architecture

## Folders

```
src/
  routes/                  file routes (TanStack Router); routeTree.gen.ts is generated and committed
    __root.tsx             loads { user, language }, <html lang>, TranslationProvider, header/footer
    _authed.tsx            guard: redirects to /login?redirect=… when there is no session
    _authed/…              every signed-in page
    login.tsx, register.tsx, api/auth/$.ts   the only public routes
  router.tsx               getRouter(): query client, router context, default error / not-found
  shared/
    ui/                    shadcn components (generated, ok to restyle)
    components/            page-header, empty-state, stat-card, route-error, route-not-found, …
    layout/                app-header, main-nav, app-footer
    lib/                   db (Prisma client), format, query-client, router-context, validation (objectIdSchema), utils
  features/<feature>/
    components/            one component per file
    api/
      queries/             one file per query: <thing>-keys.ts, <things>-query.ts, <thing>-query.ts (queryOptions)
      mutations/           one file per mutation: create-/update-/delete-<thing>-mutation.ts (useCreate…/useUpdate…/useDelete…)
    server/                createServerFn wrappers: the only server API the UI calls
    data/                  Prisma repositories (server only)
    lib/                   pure functions
    schemas/               zod
    types/                 Pick/Omit types from the Prisma models
    hooks/, translations/  only where a feature needs them (language)
  styles/app.css           theme tokens and global component classes
prisma/                    schema.prisma, seed.ts
tests/                     unit/, integration/, e2e/, setup/
ai/docs/                   these docs
```

Features: `auth`, `exams`, `attachments`, `import`, `language`, `trends`, `visits`, `report`, `explanation`. A feature may import from another feature's `lib`, `types`, `components` or `api`, never from its `data`.

## Data flow

```
route loader ──queryClient.query(options)──────────▶ api/queries/* ─▶ server fn ─▶ data/*-repository ─▶ Prisma ─▶ MongoDB
component     ──useSuspenseQuery(options)───────────▶ (same cache, no second request)
component     ──useCreateX().mutateAsync(payload)───▶ api/mutations/* ─▶ server fn ─▶ repository
                                                     └─ onSuccess: invalidate the feature's query keys
```

- Server functions use `authMiddleware`, validate input with zod and always pass the session's `userId` to the repository. Every repository query filters by `userId`, so users never see each other's data.
- Server functions are `GET` (reads) or `POST` (writes): `createServerFn` supports only these two methods. They are RPC calls, not a REST API, so there is no `PUT`/`DELETE`.

## Naming

| Layer          | Verbs                                                      |
| -------------- | ---------------------------------------------------------- |
| repository     | `listX`, `getX`, `createX`, `updateX`, `deleteX`           |
| server fn      | `fetchX`, `fetchXs`, `addX`, `editX`, `removeX`            |
| mutation hooks | `useCreateX`, `useUpdateX`, `useDeleteX`                   |
| in components  | `const { mutateAsync: createX, isPending } = useCreateX()` |

## Routes

| Path                   | Purpose                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `/login`, `/register`  | public; e-mail + password or Google                                                   |
| `/`                    | overview: stats and recent examinations                                               |
| `/results`             | list, `?type=<examTypeId>` filter                                                     |
| `/results/new`         | manual entry, `?type=` preselects the examination                                     |
| `/results/$id`         | values, ranges, flags, edit, delete, AI explanation (when enabled)                    |
| `/results/$id/edit`    | the entry form filled with a saved examination (`$id_.edit.tsx`), and its attachments |
| `/trends`              | watch list (out of range / heading out of range) and groups                           |
| `/trends/$examTypeId`  | one chart + table per parameter, with a projection                                    |
| `/visits`              | upcoming and past doctor visits                                                       |
| `/visits/new`, `/$id`  | visit form: date, doctor, notes, linked examinations; delete on `/$id`                |
| `/report`              | pick examinations (and a visit), print or save as PDF                                 |
| `/import`              | paste text or upload a file → parsed → review → save                                  |
| `/catalog`             | the exam catalogue by category                                                        |
| `/api/attachments/$id` | an attachment's image, owner only (`?download=1` saves it)                            |

Everything except `/login`, `/register` and `/api/auth/*` sits under `_authed`, and every server function that touches data also checks the session itself.

## Build and run

`vite build` with the `nitro()` plugin writes `.output/server/index.mjs`, a standalone Node server that bundles the Prisma engine. Docker runs it (`docker compose --profile app up app`, configuration in the git-ignored `.env.docker`).
