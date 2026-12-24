---
delta_type: bundle-feature
workload: Windows update deployment orchestration (WUfB deployment service / Windows Autopatch)
from_key: none
from_sku: ""
to_key: wufb-deployment-service
to_sku: WINDOWSUPDATEFORBUSINESS_DEPLOYMENTSERVICE
direction: upgrade
source_files:
  - research/bundles/m365-business-premium.md
  - research/taxonomy/bundle-level-features.md
  - research/taxonomy/prerequisite-patterns.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: (none) → Windows Update for Business deployment service entitlement

**What this is:** the update-orchestration diff where the lower bundle grants **no managed update-deployment capability** (Business Basic/Standard) and the higher bundle (Business Premium) grants the **Windows Update for Business deployment service** entitlement (`WINDOWSUPDATEFORBUSINESS_DEPLOYMENTSERVICE`). This is a **bundle-level entitlement** — not attributable to a standalone purchasable component-plan SKU — so it lives in `bundle-features/`. See [[bundle-level-features]].

## Framing (verified 2026-06-18)

The capability is delivered through **Windows Autopatch**, accessed from the **Microsoft Intune admin center**. In April 2025 Microsoft removed Autopatch feature activation and extended Autopatch features to Microsoft 365 Business Premium and A3+ licenses. The historical "WUfB deployment service" Graph API and Autopatch are the same backend service: feature, quality, and driver update policies are orchestrated by Autopatch.

In composition terms, the capability in Business Premium decomposes into:
- the **Autopatch entitlement** (carried by Business Premium), plus
- **Microsoft Intune Plan 1** (`INTUNE_A`) — device enrollment, MDM authority, policy authoring (see [[microsoft-intune-plan-1]]), plus
- **Microsoft Entra ID P1** (`AAD_PREMIUM`) — required identity floor (see [[microsoft-entra-id-p1]]).

All three are present in Business Premium. The supersedes/reframe note in [[prerequisite-patterns]] documents the per-user license floor.

## Capability gained (net-new at Standard → Premium)

| Capability | Classification |
|---|---|
| Managed **Windows quality update** deployment (rings, expedite, pause/resume/rollback) | admin-facing |
| Managed **Windows feature update** deployment (multi-phase / staged release policies) | admin-facing |
| Managed **driver and firmware update** approval and flow control | admin-facing |
| **Autopatch groups** (population-tailored deployment grouping) | admin-facing |
| **Microsoft 365 Apps, Edge, Teams** update management via Autopatch | admin-facing |
| Update **reporting** (Intune Reports, quality/feature update reports, device readiness) | admin-facing |
| Change-management and release-schedule **communications** | admin-facing |

Feature-entitlement source: Autopatch overview "Features and capabilities" and prerequisites "Feature entitlement" tables.

## Scope boundary — Business Premium does NOT get every Autopatch feature

`Support requests` (raising a Microsoft support ticket from within Autopatch) are entitled to **E3+/F3 only** — **not** Business Premium or A3+. That gap is a Business → Enterprise differentiator and belongs to the **business--enterprise family delta**, not this within-Business delta. Surface it there, not here.

Hotpatch quality updates (restart-free monthly B-release security updates) require Windows 11 24H2 (build 26100.2033+), x64, VBS enabled, and are entitled at Business Premium among others — but are a device/version-gated capability, not a license gain at this delta. Track device eligibility in admin impact.

## Not affected by this delta

- Windows **edition** step-up (Pro → Business) → separate `none--windows-business` bundle-feature delta.
- Windows **Enterprise** edition and Enterprise-gated OS features → `business--enterprise` family delta.
- Support requests entitlement (E3+/F3) → `business--enterprise` family delta.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Autopatch licenses include Microsoft 365 Business Premium, A3/A5, E3/E5, F3, VDA E3/E5 | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#licenses-and-entitlements | 2026-06-18 |
| April 2025: Autopatch removed feature activation; features extended to Business Premium and A3+ | https://learn.microsoft.com/windows/deployment/windows-autopatch/overview/windows-autopatch-overview | 2026-06-18 |
| Feature entitlement: update policy mgmt, Autopatch groups, communications, reporting = Business Premium; Support requests = E3+/F3 only | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#feature-entitlement | 2026-06-18 |
| Feature/quality/driver update policies orchestrated by Windows Autopatch (same backend as WUfB deployment service) | https://learn.microsoft.com/intune/device-updates/windows/#prerequisites | 2026-06-18 |
| WUfB deployment service capability surfaced via Graph "Windows updates" API, integrated with Autopatch | https://learn.microsoft.com/graph/windowsupdates-concept-overview | 2026-06-18 |
| Hotpatch eligibility (Windows 11 24H2 26100.2033+, x64, VBS; Business Premium entitled) | https://learn.microsoft.com/windows/deployment/windows-autopatch/overview/windows-autopatch-faq | 2026-06-18 |

*Created 2026-06-18. Validated 2026-06-18 (maintainer sign-off). Re-verify after 2026-12-18 (6-month rule); Autopatch entitlement boundaries shifted in April 2025, so watch for further redistribution.*
