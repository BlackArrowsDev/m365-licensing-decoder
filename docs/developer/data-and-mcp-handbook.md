# Plan data, validation, and Cursor MCP

This handbook is for **contributors who update Microsoft 365 plan data** in this repo—especially when using **Cursor** with **MCP (Model Context Protocol) servers** to pull accurate information from official docs.

The dashboard has **no runtime database**. Everything users see is built from **YAML** at **build time**.

---

## 1. Where the data lives

| Path | Role |
|------|------|
| `data/plans/*.yaml` | One file per plan (`id`, `name`, `family`, `pricePerUser`, `pricePerUserAnnualBilledMonthly`, `pricePerUserMonthlyTerm`, `features[]` with `id`, `name`, `category`, `tier`, optional `limits`, optional `asymmetric: true` when the capability is one-direction and must not be flattened to yes/no) |
| `data/catalog-manifest.yaml` | Catalog `version`, `lastUpdated`, and `pricing` provenance (`sourceUrl`, `effectiveDate`, `verifiedDate`, plus billing-plan premium source/date) |
| `data/categories.yaml` | Allowed `category` values on features (must match references in plan files) |
| `data/tiers.yaml` | Allowed `tier` values and **rank**. Includes `read-only` (0.5) for view-only entitlements such as F1 Office for the web. `_rank` on a feature’s `limits` overrides catalog rank when both sides of a comparison set it; `limits.note` is commentary and does not classify. |
| `data/families.yaml` | Plan family metadata (`business`, `enterprise`, `frontline`, …). **Order in this file** is the family order used by comparison dropdowns (`lib/planOrdering.ts`). |
| `data/transition-advisories.yaml` | **Licensing callouts** and per-pair **`goodFor`** for **every** directed plan pair (8×7 = 56), plus E3 landing rule, **risk overlays**, and **breaking row cues** (drives `lib/transitionResearch.ts`; `from` / `to` must match plan `id`s) |

**Canonical feature identity:** The same logical product should use the **same `feature.id`** across plans so the diff engine can compare apples to apples. See [`../superpowers/specs/2026-03-28-migration-dashboard-design.md`](../superpowers/specs/2026-03-28-migration-dashboard-design.md) for the full data model and diff semantics.

**Office apps:** Microsoft 365 SKUs that include **desktop** Microsoft 365 Apps also include **Office for the web**. Plans with **`office-desktop`** should therefore also list **`office-web`** (typically `tier: standard` alongside desktop; web-only plans such as Business Basic or E1 keep **`office-web`** only, often `tier: basic`). Tests in `__tests__/data/plans.test.ts` require desktop ⇒ web so migrations do not show a fake “loss” of browser apps.

**Licensing research (baseline for edits):** Before adding or changing features, cross-check the research under **[`../research/`](../research/README.md)** for the plans and transition you are touching. MCP and Microsoft Learn are for **verification** and **updates**; the research folder is the **compiled baseline** checked into this repo.

---

## 2. Edit workflow (required)

1. Edit YAML (or add a new plan file under `data/plans/` and register family/tier/category as needed).
2. Run **`npm run validate-data`** (or **`make validate-data`**).  
   - This runs `scripts/validate-data.ts`, which checks duplicate IDs, required fields, valid category/family/tier references, etc.
3. Run **`npm test`** — data integrity tests live under `__tests__/data/`.
4. Run **`npm run build`** — ensures static generation still succeeds for all `/migrate/[from]/[to]` routes.
5. Prefer **`make ci`** before opening a PR (lint → typecheck → test → validate-data → build).

If validation fails, fix the reported lines before committing. **CI runs `validate-data` on every PR** (see `.github/workflows/ci.yml`).

---

## 3. Using MCP in Cursor while updating data

MCP lets the AI assistant call **tools** (e.g. search official docs) instead of guessing. For this project, the most relevant tools are:

| MCP / tool | When to use it |
|------------|----------------|
| **Microsoft Learn** (e.g. `microsoft_docs_search`, `microsoft_docs_fetch`) | Verify **Microsoft 365 feature names**, SKUs, limits, and marketing copy against **official Microsoft documentation**. Use this when adding or changing features in YAML. |
| **Context7** (`resolve-library-id`, `query-docs`) | When changing **application code** (Next.js, React, Vitest, etc.) — confirm APIs against current library docs. |

Exact **server names and tool names** depend on your Cursor version and which MCP integrations your organization enabled. In Cursor, open **Settings → MCP** (or **Features → Model Context Protocol**) and ensure the servers you need are **enabled** and **connected** (healthy status).

### How to verify MCP is working

Do **one** of the following after enabling servers:

1. **Settings check** — MCP servers show as connected / running (no error state).
2. **Chat test** — In Cursor Chat or Composer, ask something that **requires** a tool, for example:  
   - *“Search Microsoft Learn for Exchange Online mailbox storage limits for Microsoft 365 E3.”*  
   If MCP is wired correctly, the assistant should invoke the docs search/fetch tool and cite a **learn.microsoft.com** URL.
3. **Explicit tool use** — If your UI lists available MCP tools, trigger a **docs search** manually and confirm you get structured results.

If tools never run, check: VPN/firewall, MCP server process errors in Cursor’s logs, and that the Microsoft Learn / Context7 integration is installed for your account.

### What MCP does *not* replace

- MCP helps **research and cite** documentation. It does **not** write to your repo automatically.
- You still must **edit YAML**, run **`validate-data`**, and **commit** changes through Git.

---

## 4. Suggested prompts for data work (examples)

- *“Using Microsoft Learn, list features included in Microsoft 365 E5 that are not in E3, then suggest YAML `feature.id` keys consistent with existing `data/plans/` naming.”*
- *“Cross-check `data/plans/e3.yaml` feature limits against current Microsoft documentation and flag mismatches.”*

Always reconcile suggestions with **`validate-data`** output.

---

## 5. Related docs

| Document | Content |
|----------|---------|
| [../research/README.md](../research/README.md) | Licensing research index |
| [../superpowers/specs/2026-03-28-migration-dashboard-design.md](../superpowers/specs/2026-03-28-migration-dashboard-design.md) | Schema intent, diff types, tier ordering |
| [../architecture/gaps-and-future-work.md](../architecture/gaps-and-future-work.md) | Known limitations (e.g. risk score heuristic, automation not built) |
| [README.md](./README.md) | General developer setup and CI |

---

## 6. Troubleshooting

| Symptom | What to check |
|---------|----------------|
| `validate-data` exits with duplicate or invalid category | Feature `category` must exist in `data/categories.yaml` |
| `invalid tier` | Tier must exist in `data/tiers.yaml`; ranks drive upgrade/downgrade |
| Build fails on `generateStaticParams` | Likely malformed YAML or missing plan file — run `validate-data` first |
| `tsx` / validate-data errors in sandboxed environments | Run locally on your machine; some sandboxes block IPC used by `tsx` |

For more, see [../troubleshooting/README.md](../troubleshooting/README.md).
