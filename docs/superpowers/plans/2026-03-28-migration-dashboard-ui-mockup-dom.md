# Migration dashboard UI — mockup DOM notes

**Source:** Browser DOM snapshots (Cursor) + design screenshots, 2026-03-28. **Theme:** light — `from-slate-50 to-white` gradient page background, white cards, slate borders and text.

This document is a **layout reference** for the shipped UI. It refines layout and copy relative to the older “side-by-side color bands only” description in `docs/superpowers/specs/2026-03-28-migration-dashboard-design.md`; the **data layer** (`lib/plans.ts`, `lib/diff.ts`, YAML) is unchanged.

---

## Reference images (in-repo)

| File | Shows |
|------|--------|
| [`../../assets/migration-dashboard-mockups/01-plan-comparison-and-low-risk.png`](../../assets/migration-dashboard-mockups/01-plan-comparison-and-low-risk.png) | Plan comparison card (dropdowns, billing toggle, prices, delta), **Low Risk** summary card |
| [`../../assets/migration-dashboard-mockups/02-compare-to-select-open.png`](../../assets/migration-dashboard-mockups/02-compare-to-select-open.png) | **Compare To** select open — full plan list + checkmark on active item |
| [`../../assets/migration-dashboard-mockups/03-risk-summary-legend-expand.png`](../../assets/migration-dashboard-mockups/03-risk-summary-legend-expand.png) | **RISK OF CHANGE** strip, legend pills, risk dots, **Expand All \| Collapse All** |
| [`../../assets/migration-dashboard-mockups/04-table-office-applications.png`](../../assets/migration-dashboard-mockups/04-table-office-applications.png) | Feature table — **Office Applications** expanded, badges, **Upgrade →** / **No change** |
| [`../../assets/migration-dashboard-mockups/05-table-email-calendar-teams.png`](../../assets/migration-dashboard-mockups/05-table-email-calendar-teams.png) | **Email & Calendar**, **Teams** — limits as pills, sub-rows, info icons |
| [`../../assets/migration-dashboard-mockups/06-risk-high-breaking.png`](../../assets/migration-dashboard-mockups/06-risk-high-breaking.png) | **High Risk** card — red theme, breaking / downgrade / additions counts |
| [`../../assets/migration-dashboard-mockups/07-table-analytics-downgrade-footer.png`](../../assets/migration-dashboard-mockups/07-table-analytics-downgrade-footer.png) | Downgrades, breaking-change line, disclaimer footer |

Paths are relative to this markdown file (`docs/superpowers/plans/` → `docs/assets/...`).

---

## Page shell

| Element | Classes / notes |
|--------|------------------|
| Root wrapper | `min-h-screen bg-gradient-to-b from-slate-50 to-white` |
| **Header (sticky)** | `header` — `bg-white border-b border-slate-200 sticky top-0 z-10` |
| Header inner | `div.max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6` |
| Header copy | **Title:** “Microsoft 365 License Comparison” — **Subtitle:** “Compare features and services across licensing tiers” |
| Main | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8` — primary scroll column (long comparison content). |

---

## 1. Plan comparison card (header card)

**Container:** `bg-white rounded-2xl shadow-sm border border-slate-200` with comfortable padding (`p-6` / `p-8`).

**Layout:** Two columns — **Current Plan** | **transition arrow** | **Compare To** (see `01-plan-comparison-and-low-risk.png`).

| Area | Behavior |
|------|----------|
| Labels | Small grey: “Current Plan” / “Compare To” |
| Plan selection | **Select** / combobox — full plan names (e.g. “Microsoft 365 Business Basic”, “Microsoft 365 E3”). Open state: floating list, checkmark on selected (`02-compare-to-select-open.png`). |
| Billing | Segmented control: **Annual** \| **Monthly** — selected segment reads as white on light grey track |
| Promo | Green **Save 16%** badge adjacent to Annual when applicable |
| Price | Large bold **$6.00** / **$36.00** with subtext `/user/month, billed annually` |
| Delta | Orange parenthetical after target price: **`(+$30.00)`** — per user / month increase (from `pricePerUser` diff) |
| Center | Light grey circle with **→** between the two columns |

Pricing and labels must come from **`lib/plans.ts`** + diff math, not hardcoded demo numbers.

---

## 2. Risk of change card

Separate card **below** the plan comparison (same page flow as `01` / `03` / `06`).

### Low risk (green)

- Light green border + very faint green tint background
- Row: solid **green** dot · **RISK OF CHANGE** (uppercase, muted) · pill **Low Risk** (light green bg, dark green text) · **Score: 0/100** (grey)
- Body: e.g. “Gains outweigh losses. This transition is low risk.”
- Bullet line in green: e.g. “• 24 additions”

### High risk (red)

See `06-risk-high-breaking.png`:

- `bg-red-50`, `border-red-200`, rounded-xl
- **High Risk** badge, score e.g. **87/100**
- Warning line for breaking changes
- Footer stats with colored dots: **breaking** (red), **downgrade** (amber), **additions** (green)

**Implementation:** Derive score, counts, and band (low / high) from `MigrationDiff` + policy (exact formula TBD — mockup shows 0 vs 87).

---

## 3. Legend, risk key, and table controls

**Row** below risk (see `03-risk-summary-legend-expand.png`):

| Section | Content |
|---------|---------|
| **Legend:** | Pill badges — **Included** (green), **Partial** (amber), **Add-on** (blue), **Not Included** (grey) |
| **Risk:** | Toggle filters — **Breaking** (red), **Downgrade** (yellow/amber), **Addition** (green), **No change** (grey). Click to show/hide matching rows; off state is dimmed (`opacity ~0.55`). |
| Actions | **Expand All \| Collapse All** — link style (e.g. blue), right-aligned in mockup |

Risk toggles filter feature sub-rows via `lib/riskProfileFilter.ts` (`lost` → Breaking, `downgraded` → Downgrade, `gained`/`upgraded` → Addition, `unchanged`/`changed` → No change). Categories with no remaining visible children are hidden entirely; when every category is filtered out, the table shows an empty-state message.

---

## 4. Comparison table (feature matrix)

**Outer card:** `bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden`

**Body:** `divide-y divide-slate-100` between rows.

### Header row

**Classes:** `grid grid-cols-12 gap-4` with `px-4 py-3` (`sm:px-5 sm:py-3`); `bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-600`. Plan columns **centered**; Difference **right-aligned**.

**Narrow viewports:** Table sits in `overflow-x-auto` with `min-w-[44rem] sm:min-w-[52rem]` so the four columns stay one row (horizontal scroll) instead of stacking.

| Column | Label |
|--------|--------|
| 1 | **Service** |
| 2 | **{Current plan short name}** (e.g. Business Basic) |
| 3 | **{Target plan short name}** (e.g. E3) |
| 4 | **Difference** |

### Category rows (collapsible)

- Left: **chevron** (down = expanded) · **status dot** matching the rolled-up Difference risk profile (Breaking red / Downgrade amber / Addition green / No change grey — same as `RISK_PROFILE_DOT_CLASS`)
- **Bold** category title (+ grey **description** line — optional future)
- Summary cells: **Included** / **Partial** / **Add-on** / **Not Included** pills per plan — from `lib/categoryRowSummary.ts` (`summarizeCategoryInclusionForPlan`: `basic` tier in category → Partial; empty category → Not Included)
- **Difference:** Rolled-up worst transition in subtree — `rollupCategoryDiffStatus` + same presentation rules as feature rows (**Upgrade →**, **No change**, etc.)

### Sub-feature rows

- Indented under category
- **Lead status dot** uses the same risk-profile colors as the legend (`matchesRiskProfile` + `riskProfileDotClass`) — never default green for No change
- **Info** (`i` in circle) on some rows for tooltips (future)
- Cells: **Included / Partial / Add-on / Not Included** pills per plan (`summarizeFeatureInclusion` + tier catalog); **limit pills** (e.g. `50 GB`) stack under the badge when `limits` exist in YAML
- **Difference:** **Upgrade →** (green + arrow), **No change** (grey)

### Breaking change pattern

From `07-table-analytics-downgrade-footer.png`: sub-row lead dot + Difference text share one risk-profile palette (`riskStatusClasses` / `lib/riskProfileFilter.ts`). **Breaking** = red; **Downgrade** = amber (never red text with amber dot). Limit regressions stay **Downgrade** (do not remap to Limits differ). **See impact** is text-only under the feature name — no second decorative risk dot. YAML **`breakingRowCues.rowNote`** still drives tooltip/drawer copy when set.

---

## 5. Footer disclaimer

Centered grey text at bottom of table/card area. **Shipped copy** (`MigrationFooter`) states that comparisons use curated data aligned with **Microsoft Modern Work Plan Comparison (March 2026)**, that prices are **MSRP in USD** (may vary by region), and that users must **verify with Microsoft** before purchasing, plus **Last updated {build date}**.

Align **Last updated** with build-time date as per design spec; the **March 2026** cohort matches **[`docs/research/`](../research/m365-licensing-research.md)**.

---

## Mapping to existing code

| Mockup | Code / data |
|--------|-------------|
| Sticky header | `app/layout.tsx` or migrate page layout — static marketing copy |
| Current / Compare selects | Plan list from `getAllPlans()` / routes `/migrate/[from]/[to]` |
| Billing toggle | UI state — may affect displayed annual vs monthly price strings |
| Price + delta | `plan.pricePerUser`, `computeDiff` price delta |
| Risk card | Aggregate diff: gains, losses, breaking, downgrades → score + band |
| Legend + Risk row | Feature presentation + `MigrationDiff` kinds |
| Table | Features by category, nested rows, expand/collapse state |
| Difference column | Map diff engine output to **Upgrade →** / **Downgrade →** / **No change** / warnings |

---

## Related docs

- Design spec (data model + older UI narrative): [`../specs/2026-03-28-migration-dashboard-design.md`](../specs/2026-03-28-migration-dashboard-design.md)
- UI follow-up checklist: [`2026-03-28-migration-dashboard-ui-followup-todo.md`](./2026-03-28-migration-dashboard-ui-followup-todo.md)
- Known gaps: [`../../architecture/gaps-and-future-work.md`](../../architecture/gaps-and-future-work.md)
