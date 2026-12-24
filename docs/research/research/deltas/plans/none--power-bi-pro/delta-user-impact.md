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
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Power BI Pro

Power BI Pro is **primarily user-facing** — an individual self-service BI license whose capabilities (publish, share, collaborate, subscribe, consume) are experienced directly by the licensed user. Severity is stated for the **removal** direction (Pro → free). The license removal itself loses no user data, but the user loses the ability to publish, share, subscribe, and consume shared Pro content — a substantial capability reduction for anyone who collaborates in shared workspaces.

| User-facing change | Gain (free → +Pro) | Removal (Pro → free) | Severity (on removal) |
|---|---|---|---|
| **Publish to app workspaces** | User can publish reports/dashboards/models to shared app workspaces. | Publishing blocked — limited to personal "My workspace"; "Only users with Power BI Pro licenses can publish." | **disruptive** — capability lost |
| **Share & collaborate** | User shares dashboards/reports and collaborates with other Pro users in shared-capacity workspaces. | Sharing/collaboration stops in non-Premium workspaces. | **disruptive** — capability lost |
| **Consume shared Pro content** | User can view content others share in non-Premium workspaces. | Can no longer view shared content unless it sits in Premium/F64+ capacity. | **disruptive** — access lost |
| **Email subscriptions** | User subscribes to dashboards/reports. | Subscriptions unavailable. | **disruptive** — capability lost |
| **My workspace authoring** | Available (also in free). | Retained — unchanged on free. | **transparent** — no change |

## Notes for the classifier

- This is a genuine `none → present` net-new per-user entitlement; on the **upgrade** direction the publish/share/collaborate/subscribe/consume rows are new user-facing capabilities (rate as a clear gain). The "My workspace authoring" row is unchanged (free baseline) and is transparent in both directions.
- All capability rows are **disruptive** on removal (loss of capability/access), not **destructive** — the license removal does not delete the user's content. Content the user authored in app workspaces persists in those workspaces (subject to capacity/ownership), and the user retains free "My workspace" use.
- **Both-ends dependency (project-critical):** Pro's collaboration value depends on the *other* party also holding Pro/PPU unless content is in Premium/F64+ capacity. The app should not treat a one-sided Pro gain as full collaboration value if the counterparties or capacity aren't present.

## Citations

Claims derive from [[power-bi-pro]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Free vs Pro: free = own use only, no share/publish/consume (unless content in Premium/F64+); Pro = publish + share + collaborate + subscribe + consume | https://learn.microsoft.com/power-bi/fundamentals/service-features-license-type#power-bi-service-licenses | 2026-06-19 |
| Pro = individual license: publish to other workspaces, share dashboards, subscribe | https://learn.microsoft.com/power-bi/personas/business-user/end-user-faq | 2026-06-19 |
| Sharing requires Pro/PPU on both ends unless content in Premium/Fabric capacity | https://learn.microsoft.com/power-bi/collaborate-share/service-share-dashboards#prerequisites | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
