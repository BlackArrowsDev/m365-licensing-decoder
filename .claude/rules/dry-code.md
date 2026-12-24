# DRY — Don't Repeat Yourself

Duplicated logic is a bug waiting to diverge. Extract shared code ruthlessly.

## Where shared code lives

All reusable, framework-agnostic logic lives in the repo-root **`lib/`** directory. This is
the single source of truth for cross-cutting concerns. Import from here rather than copying
code between modules.

- `lib/` is **flat** — one concept per file (per Clean Code), no `src/` nesting, no
  category subdirectories, no barrel `index.ts`.
- Import via the path alias: `@/*` maps to the repo root, so shared modules are imported as
  `@/lib/<module>` (e.g. `import { buildDiff } from '@/lib/diff'`).
- Every shared module has tests in **`__tests__/lib/<module>.test.ts`** (tests mirror the
  source path; they are not co-located).
- Shared code must have zero knowledge of consuming features — no feature-specific imports
  flowing into `lib/`.

> This repo does **not** use a `libs/shared/` package. Ignore any `libs/shared/` paths from
> the generic version of this rule.

## Rules

- **If logic appears in 2+ places, extract it into `lib/`** as a focused module.
- Name the module after what it does, not where it came from.
- Keep it pure where possible — same inputs produce same outputs, no side effects.

## When to Extract

| Signal | Action |
|---|---|
| Copy-pasting a function | Extract to a `lib/<name>.ts` module |
| Same type/interface defined in 2+ files | Move it to `lib/types.ts` |
| Same validation in 2+ places | Extract a `lib/` helper; reflect data rules in `scripts/validate-data.ts` |
| Repeated presentation/row logic | Extract to a `lib/` module (see `migrationPresentation.ts`, `categoryRowSummary.ts`) |
| Magic numbers/strings repeated | Promote to a named constant in the owning `lib/` module |

## When NOT to Extract

- Code used in exactly one place — premature abstraction is worse than duplication.
- Feature-specific logic that happens to look similar — similar is not the same.
- If extracting requires passing 5+ parameters, the code may need a different design.

## Abstraction Quality

- Extracted code must be more readable than the duplicated version.
- Name abstractions after what they do, not where they came from.
- Good: `formatCurrency()`. Bad: `helperFromDashboardPage()`.
