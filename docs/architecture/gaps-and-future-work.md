# Known gaps and future work

This document lists **intentional limits**, **deferred product ideas**, and **documentation drift** so new contributors know what is *not* a bug. For UI polish items, see the follow-up checklist linked below.

---

## Product / UX

| Gap | Notes |
|-----|--------|
| **Risk score** | **V1 formula** is documented (**[`ADR-001`](./adr-001-migration-risk-score.md)**, design spec § Migration risk score V1) and implemented as **`MIGRATION_RISK_SCORING_V1`** in `lib/migrationPresentation.ts`. It remains **project-defined**, not Microsoft-official. A future **V2** (e.g. weights tied to research severity) would need a new ADR and tests. |
| **Three-year (`P3Y`) term** | NCE also sells a triennial term for some SKUs. The catalog exposes those rows; prices are not yet verified. The comparison UI models the three purchase options documented in **[`docs/developer/pricing-display.md`](../developer/pricing-display.md)** — annual upfront, annual billed monthly, and monthly term. |
| **Partial / Add-on / Not Included badges** | Table cells use checks, dashes, and limit pills; full **legend badge mapping** from YAML is incomplete (see UI follow-up). |
| **Category summary rows** | Category headers do not yet show aggregate Partial/Included/Upgrade cells like the high-fidelity mockups. |
| **Native `<select>` for plans** | Replaced by combobox in mockups; still `<select>` in code for accessibility and simplicity. |
| **Optional `/plans/[planId]` route** | Not implemented. Comparison is fully available from `/compare` and `/migrate/[from]/[to]`. |

---

## Data

| Gap | Notes |
|-----|--------|
| **Coverage** | V1 includes **8 plans** (Business ×3, Enterprise ×3, Frontline ×2). Education/Government families are deferred per original scope. |
| **Research baseline** | Compiled licensing research lives under **[`docs/research/`](../research/README.md)**. YAML and migration UX (warnings, regressions) should stay aligned with it, especially for counterintuitive moves (e.g. Business Premium → E3). |
| **Freshness** | Feature lists are **curated YAML**, not live Graph/API. A “last updated” line uses **build-time date** in the UI footer. |
| **Automated refresh** | No scheduled job pulls Microsoft Learn into YAML; updates are **manual** (or future pipeline). |

---

## Documentation drift

| Item | Reality |
|------|---------|
| **`CLAUDE.md` / `libs/shared/`** | Project uses **`lib/`** at the repo root for shared logic, not a separate `libs/shared/` package. |
| **`CLAUDE.md` Graph API** | The shipped app is a **static** comparison tool; **Microsoft Graph** integration is not part of the current codebase. |
| **Older architecture diagrams** | Some diagrams may still imply a database/API layer—**static YAML + static export** is the actual architecture. |

---

## Follow-up checklists

- **UI fidelity & semantics:** [`../superpowers/plans/2026-03-28-migration-dashboard-ui-followup-todo.md`](../superpowers/plans/2026-03-28-migration-dashboard-ui-followup-todo.md)
- **Data model reference:** [`../superpowers/specs/2026-03-28-migration-dashboard-design.md`](../superpowers/specs/2026-03-28-migration-dashboard-design.md)
- **Licensing transitions & regressions:** [`../research/`](../research/README.md)

---

## MCP / AI-assisted data updates

Teams using **Cursor + MCP** should read **[Data & MCP handbook](../developer/data-and-mcp-handbook.md)** for validation steps and how to confirm Microsoft Learn (and other) MCP tools are working.
