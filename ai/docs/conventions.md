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
- 🔒 Cyclomatic complexity of at most 6 per function (ESLint `complexity`). Every `if`, `&&`, `||`, `??`, `?.`, ternary, `catch` and default parameter adds one. Components count too. To get under the limit, move a group of fields into its own component (`ExaminationDetailsFields`), a condition into a named helper (`isBelowRange`), or a repeated pattern into a shared piece (`SubmitButton`).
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

### Event handlers

- 🔒 A handler is named `handle<Subject><Event>`: what it is about, then the event. `handleAddExaminationClick`, `handleDeleteVisitClick`, `handleExamTypeChange`, `handleVisitSubmit`, `handleExaminationDeleted`. Not `handleClick`, `save`, `onSubmit`.
- 🔒 JSX `on…` props get a `handle…` function or an `on…` prop passed down from the parent, never inline logic. An arrow is allowed only to bind an argument: `onClick={() => handleLanguageClick(language)}`.
- 🔒 react-hook-form submits through `handleSubmit(handle<Subject>Submit)`.
- Props a component exposes are named `on<Event>` (`onDeleted`, `onCheckedChange`). Helpers a handler calls keep plain verbs (`saveVisit`, `saveExamination`).

## SOLID in this codebase

- **Single responsibility:** a component renders and reacts to events; persistence lives in `api/mutations`, rules in `lib/`, validation in `schemas/`. A form only switches between create and update (`saveVisit`, `saveExamination`).
- **Open/closed, dependency inversion:** reusable pieces get behaviour from props instead of hard-coding it. `DeleteExaminationButton` / `DeleteVisitButton` call `onDeleted` and the page decides where to go.
- **Interface segregation:** props and types take only the fields they use (`Pick<…>`), e.g. `EditableExamination`, `ExaminationFacts`.
- **Shared, not borrowed:** code several features need lives in `src/shared/` (`objectIdSchema` in `shared/lib/validation.ts`), so features do not depend on each other's schemas.

## JSX

- 🔒 One `&&` or one ternary per expression, never nested. 🔒 Use `cond && <X />`, not `cond ? <X /> : null`.
- Compute booleans before `return` (`const isEmpty = items.length === 0`).
- Prefer semantic HTML over `<div>`: `article`, `section`, `header`, `footer`, `nav`, `ul/li`, `dl`, `p`, `small`, `time`, `data`, `meter`, `hgroup`. Use `<div>` only when nothing else fits (for example to group `dt`/`dd` inside `dl`).
- Form controls are shadcn components (`Input`, `Label`, `Textarea`, `Checkbox`, `NativeSelect`, `Button`), not bare `<input>` / `<label>`.
- Reusable looks are classes in `src/styles/app.css`, not repeated utility strings.

## Formatting

Prettier: tabs (width 4), `printWidth` 120, single quotes, no semicolons. LF line endings (`.gitattributes`, `.editorconfig`).
