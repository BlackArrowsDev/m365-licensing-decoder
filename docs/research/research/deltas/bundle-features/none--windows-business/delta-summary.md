---
delta_type: bundle-feature
workload: Windows OS edition entitlement
from_key: none
from_sku: ""
to_key: windows-business
to_sku: WINBIZ
direction: neutral
source_files:
  - research/taxonomy/bundle-level-features.md
  - docs/decisions/2026-05-28-windows-enterprise-entitlement-scope.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: (none) → Windows 10/11 Business entitlement

**What this is:** the OS-entitlement diff where the lower bundle grants **no Windows step-up right** (Business Basic/Standard) and the higher bundle grants the **Windows 10/11 Business** edition step-up (`WINBIZ`, in Business Premium). This is a **bundle-level entitlement** — not attributable to Intune, Entra ID, or any Office SKU — so it lives in `bundle-features/`. See [[bundle-level-features]].

## Capability gained (net-new)

| Capability | Classification |
|---|---|
| Per-user right to step a device's Windows edition **Pro → Windows 10/11 Business** | admin-facing (provisioning/licensing); user device unaffected in daily use |

## Critical scope boundary — this is NOT Windows Enterprise

`WINBIZ` (Windows 10/11 **Business**) is the narrower right. It is **not** `WIN10_PRO_ENT_SUB` (Windows 10/11 **Enterprise**, granted by M365 E3/E5). Therefore the Enterprise-gated OS features — **Credential Guard, Personal Data Encryption, Windows Experience customization, organizational messages** — are **NOT** unlocked by this delta. Those require Windows Enterprise edition and belong to the **Business → Enterprise family delta** (`research/deltas/families/business--enterprise/`), not here.

Resolved 2026-06-15 (maintainer sign-off): Business Premium carries Windows 10/11 Business; Enterprise edition is the family-boundary differentiator. See docs/decisions/2026-05-28-windows-enterprise-entitlement-scope.md.

## Not affected by this delta

- Windows **Enterprise** edition and its gated features → family delta (Business→Enterprise).
- Windows Update for Business / Autopatch entitlement → tracked separately as `none--wufb-deployment-service` (built 2026-06-18).
