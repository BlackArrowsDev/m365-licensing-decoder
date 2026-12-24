# System Overview

The **Microsoft Licensing Decoder** compares Microsoft 365 plans. It runs as a single Cloudflare Worker with no database, no login and no live Microsoft APIs. All licensing knowledge is YAML in `data/`.

The Worker serves three surfaces from that one catalog:

1. **Web app**: a Next.js static export (`out/`), pre-rendered at build time.
2. **JSON API** (`/api/*`): read-only catalog queries.
3. **MCP server** (`/mcp`): the same queries as Model Context Protocol tools for AI clients.

## Architecture diagram

```mermaid
graph TD
    subgraph Repo["Repository"]
        YAML[data/*.yaml, data/plans/*.yaml]
        Lib["lib/ (diff engine, catalog parse + queries)"]
        App["app/ + components/ (Next.js UI)"]
        Worker["worker/ (index, api, mcpServer)"]
        App --> Lib
        Worker --> Lib
    end

    subgraph Build["Build (local or CI)"]
        Validate[scripts/validate-data.ts]
        Next[next build → out/]
        Bundle[wrangler deploy]
        YAML --> Validate
        YAML --> Next
        YAML -->|Text rule| Bundle
        Next --> Bundle
    end

    subgraph Edge["Cloudflare Worker"]
        Assets[Static assets]
        Handler[worker/index.ts]
    end

    Bundle --> Edge
    Browser[Browser] -->|pages| Assets
    Browser -->|Report an issue| GH[GitHub new-issue page]
    AI[AI client: Claude, ChatGPT, Cursor, …] -->|POST /mcp| Handler
    Scripts[Scripts / tools] -->|GET /api/*| Handler
```

## Component responsibilities

| Piece | Responsibility |
|-------|----------------|
| `data/plans/*.yaml` | Plans, features, limits, pricing |
| `data/*.yaml` | Categories, tiers, families, feature impacts, transition advisories, advisor questions, frontline add-ons |
| `lib/plans.ts` | Filesystem loaders used at build time and in tests |
| `lib/catalog.ts` | Runtime-agnostic `parseCatalog` (same result in Node and the Worker) |
| `lib/catalogQueries.ts`, `lib/catalogComparison.ts` | Pure query functions behind the API and MCP tools |
| `lib/diff.ts` | Feature-level comparison of two plans (shared by UI, API and MCP) |
| `lib/migrationPresentation.ts` | Risk score V1, grouping, labels |
| `app/`, `components/` | Routes (`/`, `/compare`, `/advise`, `/visualize`, `/migrate/[from]/[to]`) and UI |
| `worker/index.ts` | Routes `/mcp` and `/api/*`; everything else is static assets |
| `worker/mcpServer.ts`, `worker/mcpHandler.ts` | Stateless Streamable HTTP MCP server (fresh server per request, JSON responses) |
| `worker/api.ts` | JSON API with permissive CORS |
| `scripts/validate-data.ts` | YAML reference integrity |

## Request paths

```mermaid
sequenceDiagram
    participant C as Client
    participant W as Worker
    participant A as Static assets

    C->>W: GET /migrate/e5/e3
    Note over W,A: Not in run_worker_first, so served directly
    A-->>C: Pre-rendered HTML

    C->>W: POST /mcp tools/call compare_plans
    W->>W: createMcpServer(catalog) + transport
    W-->>C: JSON-RPC result
```

## Design principles

- **One catalog, three surfaces.** UI, API and MCP read the same YAML through the same `lib/` functions, so they never disagree.
- **Stateless.** The MCP transport runs without sessions, so no Durable Objects, KV or storage are needed.
- **No secrets.** Nothing at runtime needs credentials. `NEXT_PUBLIC_REPO_URL` is the only build setting.
- **Read-only.** The Worker has no write paths. Data changes go through pull requests.
