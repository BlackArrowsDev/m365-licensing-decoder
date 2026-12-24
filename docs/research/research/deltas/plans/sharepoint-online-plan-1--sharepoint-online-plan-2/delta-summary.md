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

# Delta: SharePoint (Plan 1) → SharePoint (Plan 2)

**What this is:** the SharePoint & content-services diff between SharePoint (Plan 1) (`SHAREPOINTSTANDARD`, in Business Basic/Standard/Premium and Office 365 E1) and SharePoint (Plan 2) (`SHAREPOINTENTERPRISE`, in Microsoft 365 / Office 365 E3 and E5). Neither side is `none`; both deliver the full modern SharePoint and OneDrive feature set. This is the reusable building block the app joins to whenever a bundle pair carries `sharepoint-online-plan-1` on one side and `sharepoint-online-plan-2` on the other (e.g., Business Standard → E3). Feature definitions are not restated — see [[sharepoint-online-plan-1]] and [[sharepoint-online-plan-2]].

**The Plan 1/Plan 2 distinction is largely historical.** The worldwide SharePoint service description publishes **one feature table** across all plans that include SharePoint and does not split Plan 1 vs Plan 2 columns. The only worldwide, Learn-confirmed tier-gated feature is **InfoPath Forms Services**. The only other durable difference is a OneDrive storage-headroom uplift delivered through the bundle, not through SharePoint sites.

## Capabilities GAINED (Plan 1 → Plan 2)

| Capability gained | Classification | Notes |
|---|---|---|
| **InfoPath Forms Services** | admin/developer-facing | The single feature in the worldwide SharePoint service-description table explicitly gated to "SPO Plan 2 or O365 Enterprise E3/E5." The clearest tier-specific Plan 1 → Plan 2 unlock. InfoPath itself is legacy — no version after InfoPath 2013; relevant only to existing form templates. Hard tier gate: Business-family (Plan 1) bundles cannot run it. |
| **OneDrive free increase up to 5 TB/user** (admin-set default, ≥5 users) | user-facing / both | Delivered through **OneDrive**, not SharePoint sites. The included headroom (admin-set free increase to 5 TB) qualifies only for the E3/E5/A3/A5 plans that carry SharePoint Plan 2. Business (Plan 1) bundles include 1 TB and must buy add-ons. The differentiator is *included headroom*, not absolute ceiling — Business Premium can still reach up to 25 TB/user via paid add-ons. See limits below and [[sharepoint-online-plan-1]]. |

## Limits / threshold changes (exact values)

Tenant pooled storage, per-site max (25 TB / 25,600 GB), site count (2,000,000), file upload (250 GB per file), list-item attachment (250 MB), ZIP download (20 GB), path length (400 chars), items per list (30,000,000), files+folders per library (30,000,000), lists+libraries per site collection (2,000), and the 100,000-item permission-inheritance threshold are **identical** across SharePoint Plan 1 and Plan 2 — see [[sharepoint-online-plan-1]]. No delta.

The one storage-headroom difference is delivered through **OneDrive**:

| Limit | Plan 1 (Business bundles) | Plan 2 (E3/E5/A3/A5 bundles) | Classification |
|---|---|---|---|
| OneDrive included per-user storage | 1 TB | 1 TB | user-facing |
| OneDrive admin-set **free** increase (≥5 users) | Not eligible — must purchase add-ons | **Up to 5 TB/user** (free, admin-set default); up to 25 TB/user by request | user-facing / both |
| OneDrive paid ceiling | Up to 25 TB/user via OneDrive Extra Storage / Office 365 Extra File Storage (paid, not an included right) | Up to 25 TB/user | user-facing / admin-facing (purchasing) |

> SharePoint storage is calculated in binary gigabytes (1 GB = 2³⁰ bytes). OneDrive per-user storage is not counted in the tenant pooled-storage pool. See [[sharepoint-online-plan-1]].

## Capabilities LOST

None. Plan 2 is a superset of Plan 1; this is a clean upgrade (and a narrow one — two practical differences).

## Not affected / boundary — features that are NOT clean Plan-2 unlocks

Per the current Learn table, these surface in SharePoint across plans but are gated by **separate** entitlements, not the SharePoint plan tier. Do **not** credit them to this delta:

- **eDiscovery (content search, hold, export); in-place holds** — Microsoft Purview compliance entitlements. The CLAUDE.md brief historically lists these as Plan 2 adds; per current Learn they are **not** clean SharePoint-tier differentiators. FLAGGED (source nuance surfaced, not resolved here).
- **Information Rights Management (IRM)** — requires Azure Information Protection (some IRM features additionally require Microsoft 365 Apps for enterprise). FLAGGED — also historically listed as a Plan 2 add.
- **DLP, retention labels & policies, sensitivity labels, Information barriers, Customer Lockbox, Microsoft Defender for Office 365** — respective Purview / Defender / compliance SKUs.
- **Access control for unmanaged devices** — requires Microsoft Entra ID P1 ([[microsoft-entra-id-p1]]).
- **Business Connectivity Services (BCS)** — **RETIRED worldwide as of 2024-09-30** (resolved 2026-06-23; new tenants blocked since 2024-01-08). **NOT a Plan 1 → Plan 2 tier-gated gain.** The earlier 21Vianet/E3 gating is moot post-retirement.

> Net practical delta: **InfoPath Forms Services + the OneDrive 5 TB included headroom (bundle-delivered).** Compliance "advanced features" belong to their governing SKUs, not the SharePoint plan tier.

## Citations

Derived from plan research; underlying Microsoft sources are cited there.

| Claim | Source | Accessed |
|---|---|---|
| One worldwide feature table across all SharePoint plans; InfoPath Forms Services requires SPO Plan 2 or O365 E3/E5; compliance features gated by separate entitlements; access control for unmanaged devices requires Entra ID P1 | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-service-description#available-plans | 2026-06-19 |
| Storage limits identical across plans (tenant pool, 25 TB/site, 2M sites, 250 GB upload); OneDrive 1 TB / 5 TB headroom by plan | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-limits | 2026-06-19 |
| OneDrive included storage 1 TB/user (Business + OneDrive Plan 1); free 5 TB increase (≥5 users) qualifies only for E3/E5/A3/A5; up to 25 TB/user by request | https://learn.microsoft.com/office365/servicedescriptions/onedrive-for-business-service-description#storage-limits | 2026-06-15 |
| Business Premium eligible for paid OneDrive Extra Storage / Office 365 Extra File Storage (up to 25 TB/user) | https://learn.microsoft.com/microsoft-365/commerce/add-storage-space#add-office-365-extra-file-storage | 2026-06-15 |
| BCS retired worldwide 2024-09-30 (all environments); new tenants blocked since 2024-01-08 — not a Plan 2 tier-gate | https://learn.microsoft.com/sharepoint/business-connectivity-services-retirement | 2026-06-23 |
| Service plan SHAREPOINTENTERPRISE = SharePoint (Plan 2), GUID 5dbe027f-2339-4123-9542-606e4d348a72 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
