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
---

# Admin impact: SharePoint (Plan 1) → SharePoint (Plan 2)

This is a **narrow** admin delta. The practical gains are InfoPath Forms Services (legacy, niche) and the OneDrive 5 TB included-headroom uplift. The bigger admin risk is the **superset fallacy**: assuming a Plan 1 → Plan 2 move automatically unlocks "advanced SharePoint" compliance features. Per current Learn, it does not — those are gated by separate entitlements.

## Prerequisites / migration blockers (resolve first)

1. **Compliance features do NOT come with the SharePoint tier change (hard expectation blocker).** eDiscovery, in-place holds, DLP, IRM, retention/sensitivity labels, Information barriers, and Customer Lockbox each require their governing Microsoft Purview / AIP / Defender / Entra entitlement. A Plan 1 → Plan 2 (or Business → E3) move does **not** enable them automatically. Do not plan on them as a Plan-2 outcome. FLAGGED — the CLAUDE.md brief lists eDiscovery/holds/IRM as Plan 2 adds; current Learn contradicts this. Surfaced, not resolved here.
2. **InfoPath Forms Services requires SharePoint Plan 2 / O365 E3-E5 (hard tier gate)** — and is legacy (no InfoPath version after 2013). Relevant only to organizations carrying existing InfoPath form templates; it is not a reason to upgrade for new work.
3. **OneDrive 5 TB free increase requires an E3/E5/A3/A5-class (Plan 2) entitlement** and is **admin-set** (a default-storage setting), with a **≥5-user** minimum to qualify. It is not automatic on the license change — an admin must raise the default OneDrive storage. Not achievable on Business (Plan 1) bundles.
4. **Access control for unmanaged devices requires Microsoft Entra ID P1** ([[microsoft-entra-id-p1]]) — independent of the SharePoint tier.
5. **Multi-geo data residency** requires an add-on with a **500-license minimum** — out of practical scope for the Business family (≤300 seats); noted only as a boundary.
6. **BCS is retired worldwide (2024-09-30)** — do not plan any BCS-dependent migration as part of this move. New tenants have been blocked since 2024-01-08.

## Reports to run before the transition

- **InfoPath form template inventory** — identify any existing InfoPath Forms Services usage that the Plan 2 tier would (continue to) support; if none, the InfoPath gain is moot.
- **OneDrive default-storage setting + per-user usage** — baseline current OneDrive consumption to decide whether raising the default to 5 TB is warranted and which users are near 1 TB.
- **Compliance-entitlement inventory** — confirm which Purview/AIP/Defender/Entra SKUs are actually present, so stakeholders do not assume the SharePoint tier change delivered eDiscovery/DLP/holds.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Raise OneDrive default storage | If on an E3/E5/A3/A5 (Plan 2) bundle with ≥5 users, set the default OneDrive storage up to 5 TB/user (admin action; not automatic). | https://learn.microsoft.com/office365/servicedescriptions/onedrive-for-business-service-description#storage-limits |
| Confirm InfoPath Forms Services (if needed) | Validate existing InfoPath form templates render under Plan 2; do not adopt for new work (legacy). | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-service-description#available-plans |
| Do NOT assume compliance unlocks | Verify eDiscovery/DLP/IRM/labels/holds are licensed via their own SKUs; configure in Microsoft Purview, not via the SharePoint tier. | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-service-description#available-plans |

## Reverse direction (Plan 2 → Plan 1) — data-retention / storage implications

- **OneDrive headroom drops.** The free 5 TB included headroom is not available on Plan 1 (Business) bundles — included allocation reverts to 1 TB/user. Any user whose OneDrive exceeds 1 TB would be over the **included** allocation; remaining within the contracted capacity requires a paid add-on (OneDrive Extra Storage, up to 25 TB/user) or data reduction. Audit per-user OneDrive size before downgrade to avoid users landing over the included quota.
- **InfoPath Forms Services lost.** Any existing InfoPath form templates stop being supported under Plan 1 — confirm none are in use before downgrade.
- **Site/storage service limits** (tenant pool, 25 TB/site, 250 GB upload) are identical across tiers, so SharePoint-site content is not directly at risk from the tier change itself.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| InfoPath Forms Services requires SPO Plan 2 / O365 E3-E5; compliance features gated by separate entitlements (not the SharePoint tier); access control for unmanaged devices requires Entra ID P1 | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-service-description#available-plans | 2026-06-19 |
| OneDrive free 5 TB increase (≥5 users) qualifies only for E3/E5/A3/A5; admin-set default; up to 25 TB/user by request | https://learn.microsoft.com/office365/servicedescriptions/onedrive-for-business-service-description#storage-limits | 2026-06-15 |
| Business Premium eligible for paid OneDrive Extra Storage / Office 365 Extra File Storage beyond 1 TB | https://learn.microsoft.com/microsoft-365/commerce/add-storage-space#add-office-365-extra-file-storage | 2026-06-15 |
| BCS retired worldwide 2024-09-30; new tenants blocked since 2024-01-08 | https://learn.microsoft.com/sharepoint/business-connectivity-services-retirement | 2026-06-23 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
