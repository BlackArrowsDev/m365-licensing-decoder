# Migration dashboard UI — follow-up pass (todo)

**Created:** 2026-03-28  
**Depends on:** Initial UI shipped (`app/migrate/[from]/[to]`, `components/migration/*`, `lib/migrationPresentation.ts`).  
**References:** [`2026-03-28-migration-dashboard-ui-mockup-dom.md`](./2026-03-28-migration-dashboard-ui-mockup-dom.md), mockup PNGs under [`../../assets/migration-dashboard-mockups/`](../../assets/migration-dashboard-mockups/).

Use this checklist for a **second pass** focused on visual fidelity, richer semantics, and tests—without changing the core data pipeline (`data/`, `lib/plans.ts`, `lib/diff.ts`) unless a gap is explicitly called out.

---

## Visual & interaction

- [ ] **Plan selectors** — Replace native `<select>` with an accessible combobox/listbox (e.g. Radix + Tailwind) to match open-panel + checkmark behavior in mockups (`02-compare-to-select-open.png`).
- [x] **Single billing control** — One shared **Billing** row (`Annual` / `Monthly` + promo) on `PlanComparisonControls`; applies to both plan prices and delta.
- [x] **Pricing** — **Save X%** and monthly amounts come from `lib/pricingDisplay.ts`; documented in [`docs/developer/pricing-display.md`](../../developer/pricing-display.md). Per-plan monthly list still optional future work.
- [x] **Table density** — Four-column grid with `gap-4`, plan columns centered, Difference right-aligned; horizontal scroll below ~`44rem` via `overflow-x-auto` + `min-w-*`. See `FeatureComparisonTable` + mockup DOM notes.
- [x] **Category rows** — Category header row shows **Included / Partial / Add-on / Not Included** pills per plan (`summarizeCategoryInclusionForPlan`) and rolled-up **Difference** (`rollupCategoryDiffStatus`). See `lib/categoryRowSummary.ts`.
- [x] **Status badges** — Feature rows use **`summarizeFeatureInclusion`** + legend pills; limit values stay as green pills under the badge when present (`FeatureInclusionCell`).
- [x] **Risk & breaking** — **`lost`** / **`downgraded`** rows get under-title callouts (`getRowImpactPresentation`); YAML **`breakingRowCues`** override copy; link to **`#licensing-disclaimer`** for default strings. See mockup `07` + `MigrationFooter` id.

---

## Logic & copy

- [x] **Risk score (V1)** — Formula is **documented** (design spec § Migration risk score V1, [`ADR-001`](../../architecture/adr-001-migration-risk-score.md)) and implemented via **`MIGRATION_RISK_SCORING_V1`** + **`computeMigrationRiskScoreV1`** in `lib/migrationPresentation.ts`. A future **V2** (e.g. research-weighted) is optional.
- [x] **Difference column** — `gained` → **New**; `changed` → **Limits differ**; limit-improvement rows stay **Upgrade** (`getDifferencePresentation` in `lib/migrationPresentation.ts`).
- [x] **Last updated** — `data/catalog-manifest.yaml` + `loadCatalogManifest` / `formatCatalogLastUpdated` in `lib/plans.ts`; validated in `scripts/validate-data.ts`.

---

## Quality

- [x] **Tests** — `PlanComparisonControls` and `RiskOfChangeCard` covered in `__tests__/components/` (expand/collapse still optional to extend).
- [x] **a11y** — Skip link to `#comparison-start`; polite live region on route change (`MigrationRouteAnnouncer`). Category toggles already use `aria-expanded`.
- [ ] **Performance** — If combobox/virtualization is added, verify static export + client bundle size.

---

## Done when

Mockups are matched for **select interaction**, **category summary rows**, and **badge vocabulary**; risk scoring is **documented and test-covered**; CI still green (`lint`, `typecheck`, `test`, `validate-data`, `build`).
