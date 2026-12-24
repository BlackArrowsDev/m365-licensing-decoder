---
delta_type: plan
workload: Business intelligence (Power BI)
from_key: none
from_sku: ""
to_key: power-bi-pro
to_sku: BI_AZURE_P2
direction: upgrade
source_plan_files:
  - research/plans/power-bi-pro.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: (none) → Power BI Pro

**What this is:** the self-service BI diff where the lower bundle has no Power BI Pro license (users hold only the Power BI / Fabric free license) and the higher bundle adds Power BI Pro (`BI_AZURE_P2`). This is the headline self-service-BI gain at the E5 tier (Power BI Pro is not in Business Basic/Standard/Premium, E1, or E3 — those users have only the free license unless Pro is purchased standalone). It is the reusable building block the app joins to whenever a bundle pair has `none` on one side and `power-bi-pro` on the other — most importantly the E3 → E5 transition.

> **`from_key: none` modeling note.** The floor below Power BI Pro is the **Power BI / Fabric free per-user license** — connect to data and create reports/dashboards for own use in "My workspace," and view content shared with them only if it is hosted in Premium or Fabric F64+ capacity. The free license is the baseline that persists on both sides; the **Pro** per-user entitlement (`BI_AZURE_P2`) is genuinely **absent** below E5 (confirmed: `SPE_E3` contains no `BI_AZURE_P2`; `SPE_E5` adds it), so `from_key` is `none`. Power BI Desktop (free download, usable by anyone) is not gated by Pro and is not part of this delta — though publishing its output to a workspace requires Pro/PPU.

Feature definitions are not restated — see [[power-bi-pro]].

## Capabilities gained (free → +Power BI Pro)

| Capability | Classification |
|---|---|
| Publish content to app workspaces (beyond personal "My workspace") | user-facing |
| Create and save content in app workspaces (reports, dashboards, semantic models, apps) in shared (non-Premium) capacity | user-facing |
| Share dashboards and reports with other users; collaborate with other Pro users in shared-capacity workspaces | user-facing |
| Subscribe to dashboards and reports (email subscriptions) | user-facing |
| Consume content shared by other Pro users in non-Premium workspaces | user-facing |
| Workspace roles (Admin / Member / Contributor / Viewer) in accessible workspaces | user-facing |
| When a workspace is in Premium capacity, distribute content to free and PPU users | user-facing |

## Limits / thresholds (exact)

- **Per-user license model:** Power BI Pro is an individual per-user license. Sharing/collaboration generally requires Pro (or PPU) on **both ends** unless the content is in Premium or Fabric **F64+** capacity.
- **Workspace membership cap:** a Pro user can be a member of up to **1,000 workspaces**.
- **Free-viewer-at-scale capacity floor:** only Premium **P SKUs** and Fabric **F64 or larger** allow a Fabric-free Viewer to use Power BI apps and shared content; smaller F SKUs require recipients to hold Pro.
- **Publish gate:** publishing to any workspace requires Pro or PPU. A free user attempting to publish from Power BI Desktop receives "Only users with Power BI Pro licenses can publish to this workspace."

## Not affected / boundary

- **Premium Per User (PPU) features are NOT included.** Larger model sizes, higher refresh frequency, advanced dataflows, paginated reports, advanced AI, XMLA endpoint, deployment pipelines, etc. require **PPU** (which includes all Pro capabilities) — the upward boundary, tracked separately. Sharing from a PPU workspace requires recipients to hold PPU unless the content is in Premium capacity.
- **Capacity-scale distribution** (distribute to free recipients without per-recipient Pro; cross-org enterprise distribution at scale) requires a **Power BI Premium capacity (P SKUs)** or **Fabric F64+ capacity** subscription — not a per-user license.
- **Power BI Desktop** authoring is free for anyone and not part of this per-user delta (publishing the output requires Pro/PPU).

## Citations

Derived from [[power-bi-pro]]; underlying Microsoft sources are cited there. Primary:

| Claim | Source | Accessed |
|---|---|---|
| `BI_AZURE_P2` = "Power BI Pro"; included in M365 E5 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Free = own use only, no share/publish/consume (unless content in Premium/F64+); Pro = create/read/interact + publish + share + collaborate with Pro users; PPU = all Pro + most Premium features | https://learn.microsoft.com/power-bi/fundamentals/service-features-license-type#power-bi-service-licenses | 2026-06-19 |
| Pro = individual license: publish to other workspaces, share dashboards, subscribe; PPU includes all Pro; Premium is a capacity subscription for distribution to free recipients | https://learn.microsoft.com/power-bi/personas/business-user/end-user-faq | 2026-06-19 |
| Sharing prerequisites: sharer + recipients need Pro/PPU unless content in Premium/Fabric capacity; free-viewer access needs report + semantic model in Premium capacity | https://learn.microsoft.com/power-bi/collaborate-share/service-share-dashboards#prerequisites | 2026-06-19 |
| Pro user can be member of max 1,000 workspaces; only P SKUs and F64+ allow free Viewer to use apps/shared content; publish requires Pro/PPU | https://learn.microsoft.com/power-bi/collaborate-share/service-roles-new-workspaces#licenses | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
