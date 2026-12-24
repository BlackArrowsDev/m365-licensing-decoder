# SharePoint (Plan 2)

**Exact Microsoft name:** SharePoint (Plan 2) — service plan `SHAREPOINTENTERPRISE` (GUID `5dbe027f-2339-4123-9542-606e4d348a72`). **Legacy/standalone name:** "SharePoint Online (Plan 2)."
**Type:** Component plan (canonical). Authoritative feature set for SharePoint (Plan 2) wherever it appears (Microsoft 365 E3/E5, Office 365 E3/E5, and the standalone SharePoint Online Plan 2 SKU). Bundle and delta research reference this file; they do not re-document these features.
**Classification reference:** [[feature-classification]] — the durable Plan 1 → Plan 2 differentiators are few and mostly admin/developer-facing (InfoPath Forms Services) plus a storage-headroom uplift; most "advanced" SharePoint features are gated by separate Purview/AIP entitlements, not by the SharePoint tier.

> **Scope notes — the Plan 1/Plan 2 distinction is largely historical (READ THIS FIRST).**
> 1. **The worldwide SharePoint service description publishes ONE feature table** that applies "across all plans … that include SharePoint, and all SharePoint standalone plans." It does **not** split Plan 1 vs Plan 2 columns. The only feature explicitly gated to the higher tier in that table is **InfoPath Forms Services** ("requires SPO Plan 2 or O365 Enterprise E3/E5"). Everything else listed (sites, search, IT admin, developer, OneDrive sync, security/compliance surfaces) is shown as available across plans that include SharePoint. This matches the finding already recorded in [[sharepoint-online-plan-1]].
> 2. **eDiscovery, in-place holds, DLP, IRM, retention/sensitivity labels, Information barriers, Customer Lockbox** surface in SharePoint but are gated by separate Microsoft Purview / AIP / Defender / Entra entitlements — **NOT** by the SharePoint plan tier. They are present-but-dependent and must be attributed to the governing SKU, not to SharePoint Plan 2. The CLAUDE.md brief lists "eDiscovery/in-place holds, IRM" as Plan 2 adds; per the current Learn table these are no longer clean SharePoint-tier unlocks. FLAGGED accordingly below.
> 3. **Downward: SharePoint Plan 1 → Plan 2.** The only Learn-confirmed, tier-specific gain is InfoPath Forms Services and the historical OneDrive storage-headroom difference (the included 5 TB/user free-increase qualifies only for E3/E5/A3/A5, not Business Plan-1 bundles — documented in [[sharepoint-online-plan-1]] as a OneDrive/bundle differentiator). Business Connectivity Services (BCS) is **RETIRED worldwide as of 2024-09-30** (resolved 2026-06-23) — not a tier-gated gain.
> 4. **Standalone SKU retirement (commercial, not capability).** Standalone SharePoint Online Plan 1/Plan 2 SKUs are retiring (no new purchases after 2026-06-01, no renewals after Jan 2027). This does not remove the `SHAREPOINTENTERPRISE` service plan delivered inside E3/E5 bundles, which is what this file documents. See [[sharepoint-online-plan-1]] scope note 3.

---

## Storage limits and thresholds

Tenant pooled storage, per-site max (25 TB), site count (2,000,000), file upload (250 GB), and all service limits are **identical** across SharePoint Plan 1 and Plan 2 — see [[sharepoint-online-plan-1]]. Not re-enumerated here.

The one storage-headroom difference is delivered through **OneDrive**, not SharePoint sites:
- OneDrive included per-user storage is 1 TB across both, but the **admin-set free increase up to 5 TB/user** (≥5 users) qualifies only for M365/Office 365 **E3, E5, A3, A5** — i.e., the bundles that carry SharePoint Plan 2. Business bundles (SharePoint Plan 1) include 1 TB and must purchase add-ons. Classification: user-facing / both. Documented as the durable differentiator in [[sharepoint-online-plan-1]].

---

## Features INCLUDED in SharePoint (Plan 2) — gained over [[sharepoint-online-plan-1]]

### Developer — admin/developer-facing
- **InfoPath Forms Services** — the single feature in the worldwide SharePoint service-description table explicitly gated to "SPO Plan 2 or O365 Enterprise E3/E5." This is the clearest tier-specific Plan 1 → Plan 2 unlock. (Note InfoPath itself is legacy — no version after InfoPath 2013; relevant only to existing form templates.)

### OneDrive storage headroom — user-facing / both
- **Free OneDrive increase up to 5 TB/user** (admin-set default, ≥5 users) — available to the E3/E5/A3/A5 plans that carry SharePoint Plan 2; not to Business Plan-1 bundles. See [[sharepoint-online-plan-1]] for full OneDrive limit detail.

### All other SharePoint capabilities — available across plans (NOT Plan-2 differentiators)
Sites/content, Microsoft Lists, pages/news/web parts, hub sites, search (Microsoft Search, result sources, search schema, hybrid search), IT admin (admin center, PowerShell, migration tooling, term store, site governance), developer (App Catalog, client object models, REST/OData, SPFx, site designs), OneDrive sync/sharing — all shown as available across plans that include SharePoint. See [[sharepoint-online-plan-1]]; do not re-credit to Plan 2.

---

## SharePoint Plan 1 baseline (defines the downward delta)

Plan 1 ([[sharepoint-online-plan-1]]) provides the full modern SharePoint and OneDrive feature set (sites, lists, search, admin, developer, 1 TB OneDrive, identical storage limits). It lacks InfoPath Forms Services (Plan 2 / E3-E5 gate) and the OneDrive 5 TB free-increase headroom. Those are the only Learn-confirmed Plan 1 → Plan 2 gains.

---

## Features NOT clean Plan-2 unlocks (FLAGGED — gated by separate entitlements, not the SharePoint tier)

| Feature | Actual gating entitlement | Classification |
|---|---|---|
| **eDiscovery (content search, hold, export); in-place holds** | Microsoft Purview compliance entitlements; surfaces across plans, not a SharePoint-tier unlock. The CLAUDE.md brief lists these as Plan 2 adds — per current Learn they are **not** clean SharePoint Plan 2 differentiators. FLAGGED. | admin-facing |
| **Information Rights Management (IRM)** | Requires Azure Information Protection (standalone or in a suite); some IRM features additionally require Microsoft 365 Apps for enterprise. Not a SharePoint-tier unlock. FLAGGED (CLAUDE.md lists IRM as a Plan 2 add). | both |
| **DLP, retention labels & policies, sensitivity labels, Information barriers, Customer Lockbox, Microsoft Defender for Office 365** | Respective Purview / Defender / compliance SKUs | admin-facing |
| **Access control for unmanaged devices** | Requires Microsoft Entra ID P1 ([[microsoft-entra-id-p1]]) | both |
| **Business Connectivity Services (BCS)** | **RESOLVED 2026-06-23 — RETIRED worldwide.** BCS was retired in Microsoft 365 on 2024-09-30 across all environments (incl. Government/DoD); new tenants blocked by default since 2024-01-08. NOT a SharePoint Plan 1→Plan 2 tier-gated gain; the 21Vianet E3 gating is moot post-retirement. See https://learn.microsoft.com/sharepoint/business-connectivity-services-retirement | n/a (retired) |

> Net: the practical SharePoint Plan 1 → Plan 2 delta is **InfoPath Forms Services + the OneDrive 5 TB headroom (bundle-delivered)**. Compliance "advanced features" are Purview/AIP/Defender-gated and belong to those SKUs, not the SharePoint plan tier.

---

## Prerequisites / migration blockers

- **InfoPath Forms Services requires SharePoint Plan 2 / O365 E3-E5 (hard tier gate).** Business-family bundles (SharePoint Plan 1) cannot run InfoPath Forms Services. Legacy capability — no InfoPath version after 2013.
- **OneDrive 5 TB free increase requires an E3/E5/A3/A5-class (Plan 2) entitlement** — not achievable on Business bundles. See [[prerequisite-patterns]].
- **eDiscovery / holds / DLP / IRM / labels** each require the governing Purview/AIP entitlement; the SharePoint Plan 2 license alone does not enable them. Do not treat as automatic on a Plan 1 → Plan 2 move.
- **Access control for unmanaged devices requires Entra ID P1** ([[microsoft-entra-id-p1]]).
- **Multi-geo data residency** requires an add-on with a 500-license minimum — out of practical scope for the Business family (≤300 seats).

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Service plan SHAREPOINTENTERPRISE = SharePoint (Plan 2), GUID 5dbe027f-2339-4123-9542-606e4d348a72 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Worldwide service description publishes one feature table "across all plans that include SharePoint, and all SharePoint standalone plans"; InfoPath Forms Services "requires SPO Plan 2 or O365 Enterprise E3/E5"; compliance features (DLP, eDiscovery, IRM, sensitivity/retention labels, Information barriers, Customer Lockbox) listed as advanced features dependent on separate entitlements; access control for unmanaged devices requires Entra ID P1; IRM requires AIP (some features require Apps for enterprise) | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-service-description#available-plans | 2026-06-19 |
| Storage limits identical across plans (tenant pool, 25 TB/site, 2M sites, 250 GB upload); OneDrive 1 TB / 5 TB headroom by plan | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-limits | 2026-06-19 |
| BCS RETIRED worldwide 2024-09-30 (all environments incl. Government/DoD); new tenants blocked since 2024-01-08 — not a Plan 2 tier-gate | https://learn.microsoft.com/sharepoint/business-connectivity-services-retirement | 2026-06-23 |
| (Superseded) BCS shown only in Office 365 E3 in the 21Vianet table — sovereign offering, moot post-retirement | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/sharepoint-online-operated-by-21vianet#sharepoint-online-features | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
