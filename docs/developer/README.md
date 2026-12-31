# Developer Guide

Everything you need to work in this codebase — setup, workflows, and conventions.

## Contents

| Document | Description |
|----------|-------------|
| [Getting Started](#getting-started) | Prerequisites and first-run setup |
| [Development Workflow](#development-workflow) | Branching, testing, and deployment |
| [Project Structure](#project-structure) | Where things live and why |
| [Configuration](#configuration) | Environment variables and config |
| [Deploy to Cloudflare Workers](deploy-workers.md) | Wrangler deploy, Git-connected builds, custom domains, routing |
| [Keeping dependencies current](dependency-updates.md) | Renovate update PRs, where versions live, `make check-node` / `make outdated` |
| [Connect an AI client](ai-clients.md) | MCP tools, client setup (Claude, ChatGPT, Cursor, VS Code, …), JSON API |
| [Report an issue](report-issue.md) | In-app form that opens a prefilled GitHub issue |
| [Theming with DESIGN.md](theming.md) | `npm run theme`: rebrand colors, fonts and radii from a DESIGN.md |
| [Coding Standards](#coding-standards) | Conventions enforced in this project |
| [**Licensing research**](../research/README.md) | Research notes behind the `data/` catalog |
| [**Data & MCP handbook**](data-and-mcp-handbook.md) | **Updating YAML plan data**, `validate-data`, **Cursor MCP** (Microsoft Learn, verifying tools) |
| [**Pricing display**](pricing-display.md) | Three NCE purchase options: annual upfront, annual billed monthly (+5%), month-to-month (+20%) (`lib/pricingDisplay.ts`) |
| [**Comparison sticky headers**](comparison-sticky-headers.md) | Pinned site header + table column labels, height CSS variables, horizontal scroll sync |
| [**Solid status pills**](solid-pills.md) | Solid fill treatment for inclusion badges, savings chips, and impact tags |

## Getting Started

### Prerequisites

- **Git** — [git-scm.com](https://git-scm.com/downloads)
- **Node.js** — version pinned in [`.nvmrc`](../../.nvmrc); install via **[nvm](https://github.com/nvm-sh/nvm)** using the **[nvm installation guide](https://github.com/nvm-sh/nvm#installing-and-updating)** (`nvm install` / `nvm use` from repo root). See the root **[README.md](../../README.md#prerequisites)** for full install steps (Windows, Make, etc.).
- **Cloudflare account**: only needed to deploy (see [Deploy to Cloudflare Workers](deploy-workers.md))

### First-Run Setup

```bash
git clone https://github.com/BlackArrowsDev/m365-licensing-decoder.git
cd m365-licensing-decoder
nvm install      # install Node version from .nvmrc if needed
nvm use          # use that version in this shell
make install
make dev         # Next.js on http://localhost:3000 (UI only)
```

No accounts, secrets or `.env.local` are needed. To run the Worker with `/api` and `/mcp` as well:

```bash
make worker-dev  # build, then wrangler dev on http://localhost:8787
```

### Makefile Commands

All common tasks are available via `make`. Run `make help` to see the full list.

| Command | Description |
|---------|-------------|
| `make check-node` | Fail unless the active Node matches `.nvmrc` (every target below runs it first) |
| `make install` | Install npm dependencies |
| `make dev` | Next.js dev server on :3000 (UI only) |
| `make worker-dev` | Build, then run the Worker on :8787 (site + `/api` + `/mcp`) |
| `make build` | Static export to `out/` |
| `make test` | Run all tests once |
| `make test-watch` | Run tests in watch mode |
| `make test-coverage` | Run tests with coverage report |
| `make lint` | Run ESLint |
| `make lint-fix` | Run ESLint with auto-fix |
| `make typecheck` | Type-check the app and the Worker |
| `make validate-data` | Validate plan YAML files for integrity |
| `npm run theme -- <DESIGN.md>` | Apply a brand theme to `app/theme.css` and `app/themeFonts.ts` (`--reset` to undo) |
| `make ci` | Full CI locally (lint → typecheck → test → validate-data → build) |
| `make clean` | Remove build artifacts and caches |
| `make outdated` | List dependencies with newer versions (see [dependency updates](dependency-updates.md)) |
| `make deploy` | Build and deploy the Worker (`wrangler login` first) |

## Development Workflow

### Branching Strategy

```mermaid
gitGraph
    commit id: "main"
    branch feature/my-feature
    commit id: "write failing test"
    commit id: "implement feature"
    commit id: "refactor"
    checkout main
    merge feature/my-feature
```

1. Create a feature branch from `main`: `feature/<description>`
2. Follow TDD — write the test first, then implement.
3. Keep commits small and focused.
4. Open a PR when ready. CI must pass (lint, typecheck, test, build).
5. Squash-merge into `main`. If your Worker is Git-connected, Cloudflare deploys it.

### Testing

Tests use [Vitest](https://vitest.dev/) for native TypeScript/ESM support.

```bash
npm test              # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

### Test Categories

| Category | Location | What it covers |
|----------|----------|----------------|
| Logic tests | `__tests__/lib/` | Diff engine, plan loading/parsing |
| Data validation | `__tests__/data/` | YAML integrity, no broken feature refs |
| Component tests | `__tests__/components/` | Rendering, user interactions |
| Worker tests | `__tests__/worker/` | JSON API routing, MCP handshake and tool calls (Node environment) |

### Test-Driven Development Cycle

Every change follows Red-Green-Refactor:

1. **Red** — Write a failing test for the new behavior.
2. **Green** — Write the minimum code to pass.
3. **Refactor** — Clean up while tests stay green.

## Project Structure

```
m365-licensing-decoder/
├── data/                  # Licensing catalog (YAML): plans/, categories, tiers, families,
│                          #   feature-impacts, transition-advisories, license-advisor, add-ons
├── lib/                   # Framework-free logic shared by the app and the Worker
├── app/                   # Next.js App Router (static export)
├── components/            # React UI
├── worker/                # Cloudflare Worker: index (routing), api, mcpServer, mcpHandler
├── public/                # Static files, including _redirects
├── __tests__/             # Vitest: lib, data, components, worker, deploy
├── scripts/               # validate-data, check-impact-coverage
├── docs/                  # See docs/README.md (research/ holds the licensing research)
├── wrangler.jsonc         # Worker + static assets config
└── Makefile
```

### Key Directories Explained

| Directory | Purpose |
|-----------|---------|
| `data/` | The catalog. Parsed at build time for the site and bundled as text into the Worker. |
| `lib/` | Pure TypeScript with no React or Next.js imports, so the Worker can import it. `catalog.ts` parses YAML from any runtime; `catalogQueries.ts` / `catalogComparison.ts` back the API and MCP tools. |
| `app/` | Thin pages: they load data via static params and pass props to components. Every `/migrate/[from]/[to]` pair is pre-rendered. |
| `worker/` | Worker entry. `/mcp` and `/api/*` run here; everything else is served from `out/` as static assets. Has its own `tsconfig.json` (Workers types). |
| `__tests__/` | Mirrors the source tree. |
| `.github/workflows/` | CI: lint, typecheck, test, validate-data, build and a Worker dry-run bundle on every PR and push to `main`. |

## CI/CD Pipeline

### CI (`ci.yml`)

Every **pull request** and every **push to `main`** runs these steps in order:

1. `npm ci` — Install dependencies
2. `npm run lint` — ESLint
3. `npm run typecheck` — `tsc --noEmit`
4. `npm test` — Vitest
5. `npm run validate-data` — YAML plan integrity (`scripts/validate-data.ts`)
6. `npm run build`: Next.js static export (catches generation errors)
7. `wrangler deploy --dry-run`: bundles the Worker without deploying

### Deployment

See [Deploy to Cloudflare Workers](deploy-workers.md). CI never deploys.

### Static Generation

Next.js pre-renders every `/migrate/[from]/[to]` route at build time using `generateStaticParams`. With **8 plans** this produces **64** migration pair pages, plus `/`, `/compare` and the other tool routes.

## Configuration

| File | Purpose |
|------|---------|
| `next.config.ts` | Next.js build settings (`output: "export"`) |
| `wrangler.jsonc` | Worker name, static assets, routing, YAML bundling rule |
| `worker/tsconfig.json` | Type-checking for Worker code |
| `tailwind.config.ts` | Theme, colors, custom utilities |
| `vitest.config.ts` | Test runner settings |

### Environment Variables

| Variable | When | Purpose |
|----------|------|---------|
| `NEXT_PUBLIC_REPO_URL` | Build (optional) | Repository for **Report an issue**. Defaults to upstream |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | Deploy from CI (optional) | Replace `wrangler login` on headless machines |

## Coding Standards

This project enforces standards through Cursor rules (`.cursor/rules/`):

- **Clean Code** — Small functions, clear names, early returns, no dead code.
- **TDD** — Tests before implementation, always.
- **DRY** — Shared code in `lib/`, no duplication.
- **12-Factor** — Config in committed files; no runtime secrets.
- **Documentation** — Updated docs with every significant change.
