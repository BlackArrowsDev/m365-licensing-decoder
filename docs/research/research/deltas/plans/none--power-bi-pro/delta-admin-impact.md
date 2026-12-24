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

# Admin impact: (none) → Power BI Pro

## Prerequisites / migration blockers (resolve first)

1. **Collaboration requires Pro (or PPU) on both ends.** A Pro author sharing to a free user only works if the report **and its underlying semantic model** sit in Premium or Fabric F64+ capacity; otherwise the free recipient is prompted to upgrade. Per-user license floor for collaboration — confirm both sharer and recipients are licensed (or that content lives in qualifying capacity) before relying on sharing.
2. **Free-viewer access at scale requires capacity.** Only Premium **P SKUs** and Fabric **F64 or larger** allow a Fabric-free Viewer to use Power BI apps and shared content; smaller F SKUs require Pro on the recipient. If the goal is to distribute to many free viewers, a capacity subscription (P or F64+) is the prerequisite — Pro per user does not achieve this on its own.
3. **Publishing requires Pro/PPU.** A free user cannot publish to any workspace ("Only users with Power BI Pro licenses can publish to this workspace"). Authors who must publish need the Pro license assigned.

## Reports to run before the transition

- **Power BI license inventory** — who currently holds free vs Pro vs PPU, to confirm who gains Pro and where collaboration gaps remain.
- **Workspace / sharing dependency map** — which workspaces and shared reports rely on Pro-on-both-ends vs capacity-backed distribution.
- **Capacity inventory** — whether any Premium P or Fabric F64+ capacity exists (governs free-viewer distribution independent of per-user Pro).

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Assign Pro licenses | Assign Power BI Pro (`BI_AZURE_P2`) to users who publish, share, or collaborate. | https://learn.microsoft.com/power-bi/fundamentals/service-features-license-type#power-bi-service-licenses |
| Set up app workspaces | Create app workspaces and assign workspace roles (Admin/Member/Contributor/Viewer). | https://learn.microsoft.com/power-bi/collaborate-share/service-roles-new-workspaces#licenses |
| Configure sharing | Confirm sharer + recipients hold Pro/PPU, or place content (report + semantic model) in Premium/F64+ capacity for free-viewer access. | https://learn.microsoft.com/power-bi/collaborate-share/service-share-dashboards#prerequisites |
| Subscriptions | Enable email subscriptions on dashboards/reports as needed. | https://learn.microsoft.com/power-bi/personas/business-user/end-user-faq |

## Downgrade note (loss direction: Power BI Pro → none)

Removing Power BI Pro (e.g., E5 → E3 without standalone Pro) drops the user to the **free** license: they **lose** the ability to publish to app workspaces, share, subscribe, and consume content shared in non-Premium workspaces. They retain "My workspace" authoring for their own use and can still view content that is hosted in Premium or Fabric F64+ capacity. Any content the user owns in app workspaces, and any collaboration that depended on their Pro license, must be re-sourced (re-license, or move content to qualifying capacity) before the transition or shared access lapses. Treat as a hard pre-transition check for publishers and collaborators.

## Citations

Claims derive from [[power-bi-pro]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Free vs Pro vs PPU capability boundaries (publish/share/subscribe/consume gated on Pro) | https://learn.microsoft.com/power-bi/fundamentals/service-features-license-type#power-bi-service-licenses | 2026-06-19 |
| Sharing prerequisites: sharer + recipients need Pro/PPU unless content in Premium/Fabric capacity; free-viewer access needs report + semantic model in Premium capacity | https://learn.microsoft.com/power-bi/collaborate-share/service-share-dashboards#prerequisites | 2026-06-19 |
| Workspace licensing; only P SKUs and F64+ allow free Viewer to use apps/shared content; publish requires Pro/PPU | https://learn.microsoft.com/power-bi/collaborate-share/service-roles-new-workspaces#licenses | 2026-06-19 |
| Pro = individual license; PPU includes all Pro; Premium is a capacity subscription for distribution to free recipients | https://learn.microsoft.com/power-bi/personas/business-user/end-user-faq | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
