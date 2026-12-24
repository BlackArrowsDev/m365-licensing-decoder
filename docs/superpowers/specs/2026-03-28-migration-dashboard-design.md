# Microsoft 365 Migration Dashboard — Design Spec

## Overview

A public-facing tool that helps IT admins, MSPs, and business decision makers compare Microsoft 365 plans and understand what they gain or lose when migrating between them.

**Core interaction:** "I'm on Plan X — show me what I gain and lose moving to Plan Y."

**Audience:** Both technical (IT admins, MSPs managing tenants) and non-technical (business owners, managers choosing a plan).

## Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Plan coverage | Full spectrum (Business, Enterprise, Frontline, Education, Government) | Comprehensive tool, not limited to one segment |
| Core feature | Migration path viewer (gain/lose/upgrade/downgrade) | Differentiator from Microsoft's own comparison pages |
| Data source | **Curated YAML** aligned with **[`docs/research/`](../../research/m365-licensing-research.md)** (Microsoft Modern Work Plan Comparison, SMB + Enterprise, **March 2026**), plus Microsoft Learn / MCP for ongoing verification | Single checked-in baseline for contributors; transitions and regressions summarized in **[`plan-transition-deltas.md`](../../research/plan-transition-deltas.md)** |
| Deployment | Public SaaS first, authenticated features later | Ship fast, add auth when needed |
| Framework | Next.js (static generation) | SEO for public pages, fast loads from CDN |
| Architecture | Flat data + static generation | No database, no API server. YAML files → build-time rendering. Simple, cheap, fast |
| Hosting | Cloudflare Workers (static assets) | Edge CDN, free tier, one deploy for site + API + MCP |
| Styling | Tailwind CSS | Fast iteration, no runtime overhead |
| Testing | Vitest | Native TypeScript/ESM, fast |
| Node version | 22.22.0 (pinned via `.nvmrc`) | Current LTS |

## Data Model

### Plan Structure

Each plan is a YAML file in `data/plans/`. Schema:

```yaml
id: "business-standard"
name: "Microsoft 365 Business Standard"
family: "business"          # business | enterprise | frontline | education | government
maxUsers: 300               # null for unlimited
pricePerUser: 12.50         # monthly USD
features:
  - id: "exchange-online"
    name: "Exchange Online"
    category: "email"       # email | collaboration | security | compliance | voice | analytics | management
    tier: "plan1"           # distinguishes feature level (e.g., Plan 1 vs Plan 2)
    limits:
      mailboxSize: "50GB"
```

### Feature Categories

Defined in `data/categories.yaml`:

```yaml
- id: "email"
  name: "Email & Calendar"
  sortOrder: 1
- id: "collaboration"
  name: "Collaboration"
  sortOrder: 2
- id: "security"
  name: "Security & Compliance"
  sortOrder: 3
```

### Plan Families

Defined in `data/families.yaml`:

```yaml
- id: "business"
  name: "Business"
  description: "For organizations with up to 300 users"
  color: "#4fc3f7"
- id: "enterprise"
  name: "Enterprise"
  description: "For organizations with unlimited users"
  color: "#81c784"
```

### Migration Diff (Computed at Build Time)

Given Plan A (current) and Plan B (target), the diff engine produces:

- **Gained** — Features in B but not in A (matched by `id`)
- **Lost** — Features in A but not in B
- **Upgraded** — Same `id`, higher `tier` or better `limits` in B
- **Downgraded** — Same `id`, lower `tier` or worse `limits` in B
- **Changed** — Same `id`, limits differ but cannot be compared programmatically (both values displayed for user interpretation)
- **Unchanged** — Identical `id`, `tier`, and `limits` in both
- **Price delta** — `B.pricePerUser - A.pricePerUser`

The `id` + `tier` system drives the diff. Same `id` with different `tier` = upgrade/downgrade. Present in one but absent in the other = gain/loss.

### Tier Ordering

Tiers have a canonical numeric ranking used by the diff engine to determine upgrade vs downgrade. Defined in `data/tiers.yaml`:

```yaml
- id: "basic"
  rank: 1
- id: "plan1"
  rank: 2
- id: "standard"
  rank: 3
- id: "plan2"
  rank: 4
- id: "premium"
  rank: 5
- id: "e3"
  rank: 6
- id: "e5"
  rank: 7
```

Every `tier` value referenced in a plan file must exist in `tiers.yaml`. The diff engine compares `rank` values: higher rank in the target plan = upgrade, lower = downgrade, equal = check `limits`.

For `limits` comparison, each limit key is compared numerically where possible (e.g., `"50GB"` < `"100GB"`). String values like `"Unlimited"` are treated as greater than any numeric value. If limits cannot be compared programmatically, the feature is classified as "changed" and displayed with both values for the user to interpret.

### Feature Identity

Features are matched across plans by their `id` field. Curators must use canonical IDs: the same product in different plan families must use the same `id` (e.g., `exchange-online` whether it appears in Business Basic or Enterprise E3). The validation script checks for duplicate `id` values within a single plan file.

## Architecture

### Project Structure

```
microsoft-dashboard/
├── data/
│   ├── plans/                       # One YAML file per Microsoft 365 plan
│   ├── categories.yaml              # Feature category metadata
│   ├── families.yaml                # Plan family metadata
│   └── tiers.yaml                   # Tier ranking for upgrade/downgrade comparison
├── lib/
│   ├── types.ts                     # TypeScript types: Plan, Feature, MigrationDiff
│   ├── plans.ts                     # Load and parse plan YAML files
│   └── diff.ts                      # Compute migration diff between two plans
├── app/
│   ├── layout.tsx                   # Root layout, nav, branding
│   ├── page.tsx                     # Landing page
│   ├── plans/[planId]/page.tsx      # Plan detail + migration picker
│   └── migrate/[from]/[to]/page.tsx # Migration diff view
├── components/
│   ├── PlanSelector.tsx
│   ├── MigrationDiff.tsx
│   ├── FeatureCard.tsx
│   ├── PriceDelta.tsx
│   ├── PlanFamilyFilter.tsx
│   └── CategoryGroup.tsx
├── __tests__/
│   ├── lib/
│   │   ├── plans.test.ts
│   │   └── diff.test.ts
│   ├── data/
│   │   └── plans.test.ts
│   └── components/
│       ├── MigrationDiff.test.tsx
│       └── PlanSelector.test.tsx
├── scripts/
│   └── validate-data.ts
├── .github/workflows/
│   └── ci.yml                       # PR + main: lint → typecheck → test → validate-data → build
├── .nvmrc
├── Makefile
├── next.config.ts
├── vitest.config.ts
├── tailwind.config.ts
├── wrangler.toml
└── package.json
```

### Key Architectural Decisions

- **Static generation via `generateStaticParams`** — Next.js pre-renders every `/migrate/[from]/[to]` route at build time. ~15 plans produces ~210 migration pages, all served as static HTML from Cloudflare's edge.
- **YAML data files** — More readable than JSON for hand-editing. Parsed at build time only, zero runtime cost.
- **`lib/` as pure logic** — No framework coupling. Plan loading and diff computation are pure functions, easy to test.
- **Components are presentational** — Receive data as props. All data loading happens in Next.js page files.

### CI/CD Pipeline

**CI (`ci.yml`):** `npm ci` → `npm run lint` → `npm run typecheck` → `npm test` → `npm run validate-data` → `npm run build` on PRs and pushes to `main`.

**Production:** a Cloudflare Worker serves the static export plus `/api` and `/mcp` (see `docs/developer/deploy-workers.md`).

### Makefile

Common tasks available via `make`:

| Command | Action |
|---------|--------|
| `make install` | Install dependencies |
| `make dev` | Start dev server |
| `make build` | Production build |
| `make test` | Run all tests |
| `make test-watch` | Tests in watch mode |
| `make test-coverage` | Tests with coverage |
| `make lint` / `make lint-fix` | ESLint |
| `make typecheck` | TypeScript checking |
| `make validate-data` | Validate YAML plan files |
| `make ci` | Full CI pipeline locally |
| `make clean` | Remove build artifacts |
| `make deploy` | Deploy the Cloudflare Worker |

## Migration risk score (V1)

**Scope:** A numeric **0–100** score and **low / medium / high** band for the **Risk of change** card. This is **the project's** heuristic over diff counts — **not** a Microsoft licensing or risk model. Qualitative guidance (e.g. Premium → E3) is layered separately via **`data/transition-advisories.yaml`** and **`applyResearchRiskOverlay`**.

**Normative definition** (must match `lib/migrationPresentation.ts`: `MIGRATION_RISK_SCORING_V1`, `computeMigrationRiskScoreV1`, `migrationRiskLevelFromScoreV1`):

1. Let `breaking` = count of features with diff status **`lost`**, `downgrades` = **`downgraded`**, `changed` = **`changed`**, `additions` = **`gained`**. (Statuses **`upgraded`** / **`unchanged`** do not enter the score.)
2. **Raw score** (before cap):  
   `breaking × W_lost + downgrades × W_down + changed × W_chng`  
   with `W_lost = 25`, `W_down = 18`, `W_chng = 5`.
3. **Rounded score** = `min(100, round(raw))`.
4. **Pure-gain cap:** If `breaking === 0` and `downgrades === 0` and `additions > 0`, set **score** = `min(roundedScore, 15)` so “only additions” stays in the low band unless research overlays change it later in the page.
5. **Band** from **score** and counts:
   - **high** if `score ≥ 60` **or** `breaking ≥ 3`
   - else **medium** if `score ≥ 35` **or** `breaking ≥ 1` **or** `downgrades ≥ 2`
   - else **low**

**User-visible copy** for the three bands is fixed in `assessMigrationRisk` (breaking vs downgrade–led high, etc.).

**Architecture record:** [`docs/architecture/adr-001-migration-risk-score.md`](../../architecture/adr-001-migration-risk-score.md).

---

## UI/UX Design

**Mockup alignment:** The team’s **light-theme** implementation reference (plan summary card, legend + risk + expand/collapse, **12-column feature table** with Service / current / target / Difference) is captured in [`docs/superpowers/plans/2026-03-28-migration-dashboard-ui-mockup-dom.md`](../plans/2026-03-28-migration-dashboard-ui-mockup-dom.md). Where this spec describes a purely side-by-side color-band diff, prefer the mockup for layout and component structure; keep the **data model and diff semantics** here as the source of truth.

### Page Flow

1. **User lands on `/`** → Sees all plan families grouped (Business, Enterprise, Frontline, Education, Government) with clickable plan cards showing name and price.
2. **User clicks their current plan** → Navigates to `/plans/[planId]` showing that plan's features and a grid to pick a target plan.
3. **User clicks a target plan** → Navigates to `/migrate/[from]/[to]` showing the side-by-side diff.

### Landing Page (`/`)

Full overview layout. All plan families visible at once, grouped by color-coded sections. Each plan is a clickable card showing name and monthly per-user price. Users who don't know their plan family can scan all options.

### Migration Picker (`/plans/[planId]`)

Selected plan's key features displayed at the top. Below, the same full-overview grid with the current plan highlighted and disabled. User clicks a target plan to see the diff.

### Migration Diff View (`/migrate/[from]/[to]`)

Side-by-side layout. Current plan on the left, target plan on the right. Features aligned row-by-row with color coding:

| Color | Meaning |
|-------|---------|
| Green | Gained — in target, not in current |
| Blue | Upgraded — same feature, better tier/limits in target |
| Red | Lost — in current, not in target |
| Orange | Downgraded — same feature, worse tier/limits in target |
| Yellow | Changed — same feature, limits differ but cannot be compared programmatically. Both values displayed for the user to interpret |
| Gray | Unchanged — identical in both |

Additional elements:
- **Price delta badge** at the top showing cost difference per user/month
- **Swap button** to reverse comparison direction
- **"Change plans" link** to return to the picker
- **Collapsible unchanged section** (collapsed by default)
- **Responsive** — stacks vertically on mobile (< 768px), current plan on top

## Edge Cases & Error Handling

### Data Integrity (Build Time)

- **Invalid YAML** — `validate-data.ts` runs during CI. Build fails on malformed plan files.
- **Broken feature references** — Categories referenced in plans must exist in `categories.yaml`. Validation catches mismatches.
- **Missing required fields** — Every plan must have `id`, `name`, `family`, `pricePerUser`, and at least one feature. Enforced by validation script and TypeScript types.

### Route Edge Cases

- **Invalid plan ID** — All routes are statically generated. Unknown paths return 404.
- **Same plan to same plan** — Included in `generateStaticParams` as statically generated pages. Renders an editorial `SamePlanComparisonPrompt` plus plan dropdowns only (no research/risk/table) until the user picks two different plans. This avoids a 404 on static hosting where there is no dynamic fallback.
- **Cross-family comparisons** — Allowed. Users may want to compare Frontline F1 to Enterprise E3.

### UI Edge Cases

- **Empty diff sections** — If nothing is gained (e.g., downgrade), the section shows "None" rather than hiding. All sections always render.
- **Long feature lists** — Categories with 10+ features show first 5 with a "Show all" toggle.
- **Mobile viewport** — Side-by-side stacks to top/bottom below 768px.

### Data Freshness

- **Research lineage** — Plan capability and boundary behavior should follow **[`docs/research/m365-licensing-research.md`](../../research/m365-licensing-research.md)** (index) and domain / bundle-map files in the same folder. Use **[`docs/research/plan-transition-deltas.md`](../../research/plan-transition-deltas.md)** when implementing risk text, “breaking change” patterns, or copy for counterintuitive upgrades (e.g. security posture when moving **Business Premium → E3**).
- **Shipped implementation** — Transition-specific callouts, risk-score overlays, and table cues are **`data/transition-advisories.yaml`** (edit here first), loaded by **`lib/transitionAdvisoryConfig.ts`** and exposed via **`lib/transitionResearch.ts`** to **`MigrationComparisonPage`**, **`RiskOfChangeCard`**, and **`FeatureComparisonTable`**. Keep YAML aligned with **`plan-transition-deltas.md`**; run **`npm run validate-data`** after edits (`from` / `to` must match `data/plans/*.yaml` IDs).
- **Last updated timestamp** — Displayed in the page footer, set to the build date.
- **Disclaimer** — Footer copy states that comparisons use curated data aligned with **Microsoft Modern Work Plan Comparison (March 2026)**; prices are MSRP USD; users must **verify with Microsoft** before purchasing (see shipped `MigrationFooter` component).

## Testing Strategy

Three test categories:

| Category | Location | What it covers |
|----------|----------|----------------|
| Logic | `__tests__/lib/` | Diff engine (gain/loss/upgrade/downgrade/changed computation), plan loading and parsing |
| Data validation | `__tests__/data/` | All YAML is valid, no broken category refs, required fields present |
| Components | `__tests__/components/` | Rendering, all six color states (gain/loss/upgrade/downgrade/changed/unchanged), interactions (swap, collapse, filter) |

## V1 Scope

V1 covers Business (Basic, Standard, Premium), Enterprise (E1, E3, E5), and Frontline (F1, F3) — 8 plans total. Education and Government families are deferred to a follow-up. Adding them is purely additive: new YAML files in `data/plans/` and entries in `families.yaml`.

## Future Considerations (Out of Scope for V1)

- **Authentication** — Saved comparisons, client management for MSPs
- **Guided recommendation** — Answer questions, get a plan recommendation
- **Side-by-side matrix** — Pick 2-3 plans and compare in a feature grid
- **Data refresh automation** — Scheduled pipeline to pull latest data from Microsoft Learn
- **PDF export** — Generate migration reports for client presentations
