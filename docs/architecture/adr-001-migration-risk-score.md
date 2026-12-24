# ADR-001: Migration risk score (V1 heuristic)

## Status

Accepted

## Context

The comparison UI shows a **Risk of change** band (low / medium / high) and a **0–100 score** derived from feature diffs. Microsoft does not publish a comparable numeric model for plan transitions. Product needed a **transparent, testable** rule set so contributors can reason about changes without reverse‑engineering implicit code.

## Decision

1. **Ship a project-defined V1 model** — not claimed as Microsoft-official. Qualitative licensing guidance remains in **`docs/research/`** and **`data/transition-advisories.yaml`**; the score is a **separate**, diff-count–based signal.
2. **Document the exact formula** in the product design spec (`docs/superpowers/specs/2026-03-28-migration-dashboard-design.md` § Migration risk score V1) and encode weights as **`MIGRATION_RISK_SCORING_V1`** in `lib/migrationPresentation.ts`.
3. **Research overlays** (`applyResearchRiskOverlay` from YAML) may adjust level/message/score **after** the base V1 score — that coupling stays in `MigrationComparisonPage`, not inside the pure V1 helpers.

## Consequences

- Any change to weights or bands requires **spec + ADR update** (or a new ADR superseding this one) and **test updates**.
- If product later wants alignment to Microsoft materials, treat that as **V2** with its own ADR; do not silently drift V1.
