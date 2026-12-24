# Architecture Documentation

This folder contains system design documentation, architecture diagrams, and Architecture Decision Records (ADRs) for the Microsoft Licensing Decoder.

## Contents

| Document | Description |
|----------|-------------|
| [System Overview](./system-overview.md) | High-level architecture and component diagram |
| [Gaps & future work](./gaps-and-future-work.md) | Known limitations, deferred features, MCP/data handoff pointers |
| [ADR-001: Migration risk score](./adr-001-migration-risk-score.md) | V1 heuristic score: project-defined, documented weights; not a Microsoft model |
| [ADR-005: One Worker, three surfaces](./adr-005-worker-api-mcp.md) | Static site, JSON API and MCP server served from one Cloudflare Worker |
| [Licensing research](../research/README.md) | Research notes the catalog is built from |

## Conventions

- All diagrams use **Mermaid** syntax for version-controlled, diffable visuals.
- Major design decisions are recorded as ADRs using the format in `adr-template.md`.
- Diagrams are updated whenever services, data flows, or integrations change.

## High-Level Architecture

One Cloudflare Worker: **YAML → `next build` → `out/`** for the site, plus **`/api`** and **`/mcp`** answered from the same YAML. Details: **[System Overview](./system-overview.md)**.

```mermaid
graph LR
    Y[data/*.yaml] --> N[next build]
    Y --> W[Worker bundle]
    N -->|out/| W
    W --> U[Browser]
    W --> AI[AI clients via /mcp]
    W --> S[Scripts via /api]
```

## Adding New Documentation

1. Create a new `.md` file in this directory with a descriptive name.
2. Add mermaid diagrams for any visual concepts.
3. Update this README's contents table.
4. For significant design decisions, create an ADR file: `adr-NNN-<title>.md`.

## ADR Template

When recording architecture decisions, use this structure:

```markdown
# ADR-NNN: Title

## Status
Proposed | Accepted | Deprecated | Superseded

## Context
What is the issue or decision that needs to be made?

## Decision
What was decided and why?

## Consequences
What are the trade-offs and implications?
```
