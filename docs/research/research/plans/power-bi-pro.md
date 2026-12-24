# Power BI Pro

**Exact Microsoft name:** Power BI Pro — service plan `BI_AZURE_P2` (GUID `70d33638-9c74-4d01-bfd3-562de28bd4ba`).
**Type:** Component plan (canonical). Authoritative feature set for the Power BI Pro per-user license wherever it appears (Microsoft 365 / Office 365 E5, A5, G5; and the standalone Power BI Pro SKU). **Included at E5 tier; not in Business Basic/Standard/Premium, E1, or E3** (those users have only the Power BI / Fabric free license unless Pro is purchased separately).
**Classification reference:** [[feature-classification]] — primarily user-facing: an individual self-service BI license whose capabilities (publish, share, collaborate, consume) are experienced directly by the licensed user. Tenant-level Power BI/Fabric administration is separate from this per-user plan.

> **Scope notes — delta axes.**
> 1. **Downward: Power BI (free) / Fabric free → Power BI Pro.** Free users can connect to data and create reports/dashboards for their own use in "My workspace," but cannot publish to app workspaces, share, or consume content others share (unless that content sits in Premium/Fabric F64+ capacity). Pro adds publish/share/collaborate and consuming shared Pro content. This is the headline E3/Business → E5 gain for self-service BI.
> 2. **Upward: Power BI Pro → Premium Per User (PPU).** PPU adds most Premium-capacity features (larger models, higher refresh, advanced AI/dataflows, etc.) on a per-user basis; PPU includes all Pro capabilities. Sharing from a PPU workspace requires recipients to also hold PPU unless the content is in Premium capacity. Documented under "Not included."
> 3. **Capacity nuance:** Pro users sharing content to *free* recipients requires that content to live in a Premium capacity or Fabric **F64 or larger** capacity; smaller F SKUs require recipients to hold Pro.

---

## Features INCLUDED in Power BI Pro (gained over the free license)

### Self-service BI — user-facing
- **Publish content to app workspaces** (beyond personal "My workspace"). Free cannot.
- **Create and save content in app workspaces** (reports, dashboards, semantic models, apps) in shared (non-Premium) capacity.
- **Share dashboards and reports** with other users, and **collaborate** with other Pro users in shared-capacity workspaces. Free cannot share.
- **Subscribe to dashboards and reports** (email subscriptions).
- **Consume content shared by other Pro users** in non-Premium workspaces (free users cannot view shared content unless it is in Premium/F64+ capacity).
- **Workspace roles** (Admin / Member / Contributor / Viewer) in workspaces the user can access; a Pro user can be a member of up to **1,000 workspaces** (limit).
- **View shared content in Premium capacity** (also available to free) and, when a workspace is in Premium capacity, **distribute content to free and PPU users**.

### Authoring tooling (not licensed by this plan, noted for completeness)
- **Power BI Desktop** is a free download usable by anyone; it is not gated by the Pro license. Publishing the resulting `.pbix` to a workspace, however, requires Pro or PPU ("Only users with Power BI Pro licenses can publish to this workspace").

---

## Power BI free baseline (defines the downward delta)

The free per-user license lets a user connect to data and create reports/dashboards **for their own use** in "My workspace," and view content shared with them **only if it is hosted in Premium or Fabric F64+ capacity**. Free users **cannot** publish to app workspaces, share content, subscribe, or consume content shared in non-Premium workspaces. Those are the free → Pro gains above.

## Features NOT included (define the Power BI Pro → Premium Per User delta)

| Feature | Where it lives | Classification |
|---|---|---|
| **Most Premium-capacity features per user** (larger model sizes, higher refresh frequency, advanced dataflows, paginated reports, advanced AI, XMLA endpoint, deployment pipelines, etc.) | Premium Per User (PPU) — includes all Pro capabilities + per-user Premium features | user-facing |
| **Distribute content to free recipients without per-recipient Pro** | Requires Power BI Premium **capacity** (P SKUs) or Microsoft Fabric **F64+** capacity (a capacity subscription, not a per-user license) | admin-facing |
| **Sharing across organizations / advanced enterprise distribution at capacity scale** | Power BI Premium / Fabric capacity | admin-facing |

> Sharing from a PPU workspace requires recipients to hold PPU too, unless the content is in Premium capacity. Moving to a P/F64+ capacity is what lets Pro/PPU authors distribute to free viewers.

## Prerequisites / migration blockers

- **Sharing/consuming requires Pro (or PPU) on both ends** unless the content is in Premium or Fabric F64+ capacity. A Pro author sharing to a free user only works if the report **and its underlying semantic model** are in qualifying capacity; otherwise the free user is prompted to upgrade. Per-user license floor for collaboration.
- **Publishing to any workspace requires Pro or PPU.** A free user attempting to publish from Power BI Desktop receives "Only users with Power BI Pro licenses can publish to this workspace."
- **Free-viewer access at scale requires capacity.** Only P SKUs and F SKUs **F64 or larger** allow a Fabric-free Viewer to use Power BI apps and shared content; smaller F SKUs require Pro.
- **Included at E5 tier only.** Business Basic/Standard/Premium, E1, and E3 do not include Power BI Pro; users there hold the free license unless Pro is bought standalone. A Business/E3 → E5 transition gains Pro per user.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| `BI_AZURE_P2` GUID `70d33638-9c74-4d01-bfd3-562de28bd4ba` = "Power BI Pro"; included in M365 E5 bundle | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Free vs Pro vs PPU: free = own use only, no share/publish/consume (unless content in Premium/F64+); Pro = create/read/interact + publish + share + collaborate with Pro users; PPU = all Pro + most Premium features, share only with PPU unless content in Premium capacity | https://learn.microsoft.com/power-bi/fundamentals/service-features-license-type#power-bi-service-licenses | 2026-06-19 |
| Pro is individual license allowing publish to other workspaces, share dashboards, subscribe; PPU includes all Pro; Premium is a capacity subscription allowing distribution to free recipients | https://learn.microsoft.com/power-bi/personas/business-user/end-user-faq | 2026-06-19 |
| Capability table: free can create in My workspace only; Pro/PPU can publish to app workspaces and share; PPU-only features need PPU | https://learn.microsoft.com/power-bi/fundamentals/end-user-license#licenses | 2026-06-19 |
| Sharing prerequisites: sharer and recipients need Pro/PPU unless content in Premium/Fabric capacity; free-viewer access needs report + semantic model in Premium capacity | https://learn.microsoft.com/power-bi/collaborate-share/service-share-dashboards#prerequisites | 2026-06-19 |
| Workspace licensing: everyone in a shared-capacity workspace needs Pro/PPU; Viewer in Premium capacity can access without Pro; publish requires Pro/PPU; a Pro user can be member of max 1,000 workspaces; only P SKUs and F64+ allow free Viewer to use apps/shared content | https://learn.microsoft.com/power-bi/collaborate-share/service-roles-new-workspaces#licenses | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
