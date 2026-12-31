# Microsoft Licensing Decoder — Claude Code Project Context

## Project Overview

@AGENTS.md

**Microsoft Licensing Decoder**: an open-source (MIT) tool that compares Microsoft 365 plans and migrations.

- **Data**: the licensing catalog lives in YAML under `data/` (plans in `data/plans/`). Research behind it lives in `docs/research/`.
- **Web app**: Next.js (App Router) with `output: 'export'`; pages are pre-rendered at build time.
- **Worker**: one Cloudflare Worker (`worker/`, `wrangler.jsonc`) serves the static export plus a read-only JSON API (`/api/*`) and an MCP server (`/mcp`) for AI clients. Both answer from the same YAML via `lib/catalog*.ts`.
- **Access**: public. No login, no database, no runtime secrets, no Microsoft Graph or other live APIs.
- **Issue reports**: "Report an issue" opens a prefilled GitHub issue (`lib/reportIssue.ts`).

## Core Principles (imported rules)

These rules apply to all work in this repo and load automatically:

@rules/clean-code.md
@rules/dry-code.md
@rules/tdd.md
@rules/twelve-factor.md
@rules/documentation-standards.md
@rules/current-docs-and-versions.md

**Repo-specific overrides — these win wherever they conflict with the general rules above:**

- **DRY / shared code** — shared TypeScript lives in the repo-root **`lib/`** directory (flat, one concept per file) plus small **`scripts/`**. Extract duplicates into `lib/`. There is **no `libs/shared` package**; the general rule's `libs/shared/` paths do not apply here.
- **Tests** — tests live in the top-level **`__tests__/`** directory, mirroring the source path (`lib/diff.ts` → `__tests__/lib/diff.test.ts`; components → `__tests__/components/`). Tests are **not** co-located with source. Run with `make test` (Vitest).
- **Twelve-Factor** — a static export plus a stateless, read-only Worker. Declare dependencies explicitly, keep build/deploy config in env (`NEXT_PUBLIC_REPO_URL`, Cloudflare credentials), keep the Worker stateless, and ship one-off scripts with the code.
- **Documentation** — keep the `docs/` tree current (see map). **`docs/research/` is read-only reference** (the licensing baseline); do not treat it as app documentation to maintain or rewrite.
- **Versions** — Node is pinned in `.nvmrc`, packages in `package.json`; Renovate proposes updates (`docs/developer/dependency-updates.md`). Never hard-code a version number in docs. `make` refuses to run on a Node that doesn't match `.nvmrc`.
- **Current Docs & Versions** — the Context7 lookup rule assumes the Context7 MCP server is registered (`claude mcp add`). If it is unavailable, fall back to web search of official docs.

## Documentation Map

| Need | Location |
|------|----------|
| User-facing copy & voice (Apple marketing prose + anti-AI quality bar) | `COPY-voice.md` (guardrail: `.cursor/rules/copywriting-voice.mdc`) |
| UI, styling, color and component work | `DESIGN.md` (guardrails: `.claude/rules/design-system.md`, `.cursor/rules/design-system.mdc`) |
| System design, diagrams, ADRs | `docs/architecture/` |
| Setup, workflows, how-to guides | `docs/developer/` |
| Debugging, error resolution | `docs/troubleshooting/` |
| Licensing research (baseline, read-only) | `docs/research/` |
| AI coding rules | `.claude/rules/` (imported above) |
| Deploying the Worker | `docs/developer/deploy-workers.md` |
| Node / dependency versions, Renovate, `make check-node` / `make outdated` | `docs/developer/dependency-updates.md` |
| MCP tools, AI client setup, JSON API | `docs/developer/ai-clients.md` |
| Fork theming from a DESIGN.md (`npm run theme`, `app/theme.css`, `app/themeFonts.ts`, component tokens) | `docs/developer/theming.md` |

**Key documents:**

- Architecture overview — `docs/architecture/system-overview.md`
- Developer getting started — `docs/developer/README.md`
- Troubleshooting index — `docs/troubleshooting/README.md`

## Shared Application Logic (`lib/`)

Reusable, framework-agnostic comparison logic and loaders live in `lib/` (flat, no barrel index):

| Area | File(s) |
|------|---------|
| Data loading | `lib/plans.ts` — YAML → typed plans |
| Diff engine | `lib/diff.ts` — feature-level migration diff |
| UX / risk | `lib/migrationPresentation.ts`, `lib/migrationRowImpact.ts`, `lib/transitionResearch.ts`, `lib/transitionAdvisoryConfig.ts` |
| Row / category display | `lib/capabilityRowFilter.ts`, `lib/categoryRowSummary.ts`, `lib/pricingDisplay.ts`, `lib/routes.ts` |
| Catalog for API / MCP | `lib/catalog.ts` (runtime-agnostic YAML parse), `lib/catalogQueries.ts`, `lib/catalogComparison.ts` |
| Types | `lib/types.ts` |

Import via the configured path alias — `@/*` maps to the repo root (e.g. `@/lib/plans`). Check `lib/` for an existing helper before writing a new one.

## Workflow

**Before writing code:**

1. Query Context7 MCP (or fall back to official docs) for any framework/library you will use.
2. Check `docs/` for architecture and data workflows.
3. Check `lib/` for existing helpers — do not reinvent.
4. Write a failing test first (TDD).

**After writing code:**

1. All tests pass — run `make ci` (lint, typecheck, test, validate-data, build) locally when possible.
2. Update `docs/` if behavior, data layout, or deploy workflow changed.
3. If you change `data/` shapes or validation rules, update `scripts/validate-data.ts` and its tests. If you change feature-impact coverage, check `scripts/check-impact-coverage.ts`.

## Environment

No `.env.local`, accounts or secrets are needed. `make dev` runs the Next.js UI on :3000; `make worker-dev` builds and runs the full Worker (site + `/api` + `/mcp`) on :8787.

`worker/` must only import from `lib/` and `data/` (no Node built-ins, no React). Adding a plan file means importing it in `worker/catalogSources.ts`; a test enforces this.
