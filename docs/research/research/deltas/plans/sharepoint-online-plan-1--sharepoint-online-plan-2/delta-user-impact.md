---
delta_type: plan
workload: SharePoint & content services
from_key: sharepoint-online-plan-1
from_sku: SHAREPOINTSTANDARD
to_key: sharepoint-online-plan-2
to_sku: SHAREPOINTENTERPRISE
direction: upgrade
source_plan_files:
  - research/plans/sharepoint-online-plan-1.md
  - research/plans/sharepoint-online-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: SharePoint (Plan 1) → SharePoint (Plan 2)

The Plan 1 → Plan 2 move is nearly invisible to end users. The full modern SharePoint and OneDrive experience (sites, lists, search, sync, sharing) is identical across both tiers. The only user-perceptible difference is **OneDrive storage headroom**, and even that is gated behind an admin raising the default OneDrive storage. InfoPath Forms Services is a legacy admin/developer capability with no general end-user surface.

The severity table rates the **upgrade (Plan 1 → Plan 2)**. Because the upgrade adds rather than removes, user-facing severity is transparent or positive; the destructive risk sits on the reverse direction (see note).

| User-facing change | On upgrade (Plan 1 → Plan 2) | Severity |
|---|---|---|
| **OneDrive storage headroom** | Included allocation is 1 TB on both tiers, but Plan 2 bundles (E3/E5/A3/A5) can have the admin-set default **raised up to 5 TB/user** (free, ≥5 users). Heavy OneDrive users get more headroom — but only after an admin raises the default. Positive and user-perceptible once enabled. | **transparent** (beneficial; no loss) |
| **InfoPath Forms Services** | Legacy admin/developer capability; no general end-user surface. Users interacting with an existing InfoPath form would see it continue to work. | **transparent** |
| **All other SharePoint/OneDrive features** | Identical across tiers — sites, lists, pages, search, sync, sharing, mobile. No change. | **transparent** |

## Notes for the classifier

- On the **user dimension**, treat the upgrade as **transparent**: nothing the user touches changes; the only positive is OneDrive headroom, contingent on an admin action.
- The OneDrive headroom (1 TB included → up to 5 TB admin-set on Plan 2 bundles) is **user-perceptible** for heavy users — rate as a real but conditional positive, not an automatic capability.
- Do **not** attribute eDiscovery/DLP/IRM/labels user-visible behavior to this delta — those are gated by separate Purview/AIP/Defender entitlements, not the SharePoint tier. Any policy tips/blocks a user sees come from those SKUs, not from Plan 2.
- **Reverse direction (Plan 2 → Plan 1) carries data risk:** the included OneDrive headroom drops from up to 5 TB back to 1 TB. A user whose OneDrive exceeds 1 TB would be over the **included** allocation; without a paid add-on or data reduction this can leave content over-quota. Rate the reverse OneDrive shrink as **disruptive**, escalating toward **destructive** if a user materially exceeds 1 TB and no paid headroom is provisioned. See delta-admin-impact.md.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| OneDrive included 1 TB/user on both; free 5 TB increase (≥5 users) only on E3/E5/A3/A5 (Plan 2) bundles, admin-set | https://learn.microsoft.com/office365/servicedescriptions/onedrive-for-business-service-description#storage-limits | 2026-06-15 |
| One worldwide SharePoint feature table across plans; InfoPath Forms Services the only tier-gated feature; compliance features gated by separate entitlements | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-service-description#available-plans | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
