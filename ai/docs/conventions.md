# Code conventions

The code should read like it was written by a careful junior developer: small functions, clear names, no clever tricks. ESLint (`eslint.config.js`) enforces the items marked 🔒.

## Structure

- Each feature lives in `src/features/<feature>/` with these folders: `components/` (one component per file), `types/`, `schemas/` (zod), `lib/` (pure functions), `data/` (Prisma repositories, server only), `server/` (`createServerFn` wrappers), `api/queries/` and `api/mutations/` (TanStack Query, one file per query or mutation, e.g. `api/queries/visits-query.ts`, `api/mutations/delete-visit-mutation.ts`; query keys in `api/queries/<thing>-keys.ts`). Code used by several features lives in `src/shared/` (`ui`, `components`, `layout`, `lib`).
- Routes in `src/routes/` stay thin: a loader and one page component.
- No barrel files (`index.ts` that only re-exports). Import from the file that defines the thing.
- 🔒 Imports always use the `@/` alias (`@tests/` inside tests), never `./` or `../`.
- 🔒 No `import * as x`; import the names you use.

## Functions

- Each function does one thing. If it starts doing two, extract a helper with a descriptive name.
- When a function takes a single object, destructure it in the parameter list: `function flagFor({ value, refLow, refHigh })`.
- Anything that does not need hooks (constants, pure helpers, lookup tables) lives **outside** the component, so it is not recreated on every render.
- 🔒 `const` only; no `let`. Compute values with expressions or small functions.
- 🔒 Array methods (`map`, `filter`, `reduce`, `find`, `some`, `flatMap`) instead of `for`, `for…of`, `for…in` or `while`.
- 🔒 No mutation: `toSorted`, `toReversed`, `with`, spread copies. Never `push`, `sort`, `splice`, or assignment to a parameter's properties.
- 🔒 `async/await` with `try…catch`, never `.then().catch()`.
- 🔒 `===` and `!==` only.
- Compare with a string literal only when the variable has a union type (`flag === 'high'`). For plain strings, use `text.length === 0` or `Boolean(text)`.

## Types

- Derive from Prisma models with `Pick` / `Omit` (`features/*/types/*.ts`). Do not write new DTO interfaces. 🔒 for `Create*Input` / `Update*Dto` interface names.
- Zod schemas use `satisfies z.ZodType<…>` against those types.
- Ids and fields are typed through the model: `userId: User['id']`, `id: Examination['id']`, `unit: ResultValue['unit']`, never bare `string`.

## Names

Readable, whole words: `useTranslation`, `LanguageSwitcher`, `translateError`, not `i18n`, `t`, `msg`. Verbs per layer are listed in [architecture.md](architecture.md#naming). Destructure hooks: `const { mutateAsync: deleteVisit, isPending } = useDeleteVisit()`.

## JSX

- 🔒 One `&&` or one ternary per expression, never nested. 🔒 Use `cond && <X />`, not `cond ? <X /> : null`.
- Compute booleans before `return` (`const isEmpty = items.length === 0`).
- Prefer semantic HTML over `<div>`: `article`, `section`, `header`, `footer`, `nav`, `ul/li`, `dl`, `p`, `small`, `time`, `data`, `meter`, `hgroup`. Use `<div>` only when nothing else fits (for example to group `dt`/`dd` inside `dl`).
- Form controls are shadcn components (`Input`, `Label`, `Textarea`, `Checkbox`, `NativeSelect`, `Button`), not bare `<input>` / `<label>`.
- Reusable looks are classes in `src/styles/app.css`, not repeated utility strings.

## Formatting

Prettier: tabs (width 4), `printWidth` 120, single quotes, no semicolons. LF line endings (`.gitattributes`, `.editorconfig`).
