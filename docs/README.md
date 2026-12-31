# Documentation index

All project documentation lives under `docs/`, organized by purpose.

## Start here

| Document | Description |
|----------|-------------|
| [developer/README.md](developer/README.md) | **Getting started** — prerequisites, `make` commands, tests, CI, accurate folder layout |
| [developer/data-and-mcp-handbook.md](developer/data-and-mcp-handbook.md) | **Data maintenance** — YAML sources, validation, **Cursor MCP** setup and verification for teams updating plans with AI assistance |
| [developer/pricing-display.md](developer/pricing-display.md) | Three NCE purchase options and how the compare UI shows them |
| [developer/comparison-sticky-headers.md](developer/comparison-sticky-headers.md) | Pinned site header and table column labels on `/migrate` |
| [developer/solid-pills.md](developer/solid-pills.md) | Solid fill treatment for inclusion badges and savings chips |
| [developer/deploy-workers.md](developer/deploy-workers.md) | **Deploy** your own Cloudflare Worker (site + API + MCP) |
| [developer/dependency-updates.md](developer/dependency-updates.md) | **Update** Node and dependencies (Renovate, version checks) |
| [developer/ai-clients.md](developer/ai-clients.md) | **Connect an AI client** over MCP, or call the JSON API |
| [developer/report-issue.md](developer/report-issue.md) | Report an issue → prefilled GitHub issue |
| [developer/theming.md](developer/theming.md) | **Rebrand** a fork from a DESIGN.md (Awesome DESIGN.md by VoltAgent) |

## Architecture

| Document | Description |
|----------|-------------|
| [architecture/README.md](architecture/README.md) | Architecture docs index |
| [architecture/system-overview.md](architecture/system-overview.md) | High-level system view (update if the architecture changes materially) |
| [architecture/gaps-and-future-work.md](architecture/gaps-and-future-work.md) | **Known gaps**, deferred features, and pointers to follow-up work |
| [architecture/adr-001-migration-risk-score.md](architecture/adr-001-migration-risk-score.md) | **ADR-001** — V1 migration risk score (heuristic, documented weights) |
| [architecture/adr-005-worker-api-mcp.md](architecture/adr-005-worker-api-mcp.md) | **ADR-005** — One Worker serves the site, JSON API and MCP server |

## Troubleshooting

| Document | Description |
|----------|-------------|
| [troubleshooting/README.md](troubleshooting/README.md) | Symptom-based debugging |

## Licensing research

The research notes the `data/` catalog is built from live in [research/](research/README.md). Use them when updating `data/plans/*.yaml`, validating diffs, or deciding what the UI should warn about.

## Design & planning artifacts

| Location | Description |
|----------|-------------|
| [superpowers/specs/2026-03-28-migration-dashboard-design.md](superpowers/specs/2026-03-28-migration-dashboard-design.md) | **Data model**, diff semantics, YAML schema intent |
| [superpowers/plans/2026-03-28-migration-dashboard-ui-mockup-dom.md](superpowers/plans/2026-03-28-migration-dashboard-ui-mockup-dom.md) | UI mockup notes (layout reference) |
| [superpowers/plans/2026-03-28-migration-dashboard-ui-followup-todo.md](superpowers/plans/2026-03-28-migration-dashboard-ui-followup-todo.md) | Optional **UI polish** checklist |
| [assets/migration-dashboard-mockups/](assets/migration-dashboard-mockups/) | Reference screenshots (PNG) |

The original **implementation plan** document was removed after V1 shipped; this index and [gaps-and-future-work.md](architecture/gaps-and-future-work.md) replace it for “what’s left.”

## Conventions

- **Markdown only** — one topic per file; use Mermaid in architecture docs where diagrams help.
- Update **developer** docs when workflows or commands change; update **architecture** when behavior or data flow changes; add **troubleshooting** entries for non-obvious failures.
