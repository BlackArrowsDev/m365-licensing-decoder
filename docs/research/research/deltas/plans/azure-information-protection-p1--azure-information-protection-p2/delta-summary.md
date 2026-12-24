---
delta_type: plan
workload: Information protection (labeling/encryption)
from_key: azure-information-protection-p1
from_sku: RMS_S_PREMIUM
to_key: azure-information-protection-p2
to_sku: RMS_S_PREMIUM2
direction: upgrade
source_plan_files:
  - research/plans/azure-information-protection-p1.md
  - research/plans/azure-information-protection-p2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: Azure Information Protection Premium P1 → P2

**What this is:** the information-protection (labeling/encryption) diff between two **present, full** AIP tiers — AIP Premium P1 (`RMS_S_PREMIUM`, in Microsoft 365 Business Premium, Microsoft 365 E3, EMS E3) and AIP Premium P2 (`RMS_S_PREMIUM2`, GUID `5689bec4-755d-4753-8b61-40975025187c`, in Microsoft 365 E5, M365 E5 Compliance, EMS E5, and standalone). Both are part of **Microsoft Purview Information Protection (MIP)**; labels apply via **built-in labeling** in Microsoft 365 apps. Neither is `none`. P2 is **additive** over P1 — the single core differentiator is **automatic and recommended classification/labeling**. The delta is **both**-classified for the core differentiator and **admin-facing** for DKE and the automated scanner.

This is the reusable building block the app joins to whenever a bundle pair has `azure-information-protection-p1` on one side and `azure-information-protection-p2` on the other — most importantly **Business Premium → E5** and **E3 → E5** on the information-protection axis. Feature definitions are not restated — see [[azure-information-protection-p1]] and [[azure-information-protection-p2]].

> **AIP is NOT a Business Premium → E3 downgrade (carry — do not resolve here).** Unlike Defender for Business and MDO, **M365 E3 also includes AIP P1** (`RMS_S_PREMIUM`). On the information-protection dimension Business Premium and E3 are **equal** (both P1). The clean upgrade for automatic labeling is **E5 (AIP P2)**.

## Capabilities gained (P1 → P2)

| Capability | Classification |
|---|---|
| **Configure conditions for automatic and recommended classification/labeling** (content-inspection-driven: auto-apply a label, or recommend one to the user, based on sensitive-information-type conditions) — the **core P1→P2 differentiator** (P1 is manual/default/mandatory only) | both |
| **Microsoft Purview Double Key Encryption (DKE)** — two keys (one Microsoft-held, one customer-held) required to decrypt the most sensitive content | admin-facing |
| **Microsoft Purview Information Protection scanner — automated classification, labeling, and protection** of supported on-premises files (P1 scanner does discovery + manual/bulk apply only) | admin-facing |

## Limits / thresholds (exact)

- AIP P2 service plan: `RMS_S_PREMIUM2` (GUID `5689bec4-755d-4753-8b61-40975025187c`); AIP P1: `RMS_S_PREMIUM` (GUID `6c57d4b6-3b23-47a5-9bc9-69f17b4947b3`).
- **Hard stacking requirement:** a user assigned AIP P2 must **also** have AIP P1 (`RMS_S_PREMIUM`) assigned for sensitivity labeling to function — P2 is not standalone-functional for labeling (same pattern as Entra ID P2 over P1).
- **Automated scanner labeling** requires label config set to **automatic** classification, or enabling "Treat recommended labeling as automatic" (scanner **v2.7.x+**), for labels to apply during a scan.

No numeric quotas (storage/seat/device) apply at the AIP plan tier; the limits here are licensing-stacking and scanner-version gates.

## Capabilities lost (P1 → P2)

**None.** P2 is a strict superset of P1. The full P1 set (Azure RMS / Purview IP for Office 365 protection baseline; generic protection for non-Office formats PTXT/PJPG/PFILE; manual/default/mandatory classification; the IP scanner for content discovery and manual/bulk apply; **document tracking and revocation**; the Information Protection SDK) is retained.

## Not affected / boundary

- **Document tracking and revocation is a P1 feature present at BOTH P1 and P2** — it is **NOT** a P1→P2 differentiator. (Flagged because the research brief asked to verify "tracking/revocation differences": there are none between P1 and P2; both include it.)
- **Service-side auto-labeling at scale** (Exchange/SharePoint/OneDrive auto-labeling **policies**) is **not** the same as the P1→P2 client/scanner auto-labeling. It is licensed through E5-tier compliance, surfaced as `MIP_S_CLP2` ("Information Protection for Office 365 – Premium") and documented in [[microsoft-365-e5-compliance]]. Be precise: a clean P1→P2 unlocks **client-side** auto/recommended labeling and the **automated scanner**; broader service-side auto-labeling policies are an E5 compliance entitlement, not part of this tier delta.
- **Branding/packaging context (not capability changes):** standalone AIP P1 SKU retired to new customers Jan 2024; AIP Unified Labeling add-in retired April 2024 (built-in labeling is the path); AIP labeling client for *perpetual* Office retired (April 2026 partner announcement). The **AIP P2 entitlement (`RMS_S_PREMIUM2`) is not retired**; the **AIP P1 entitlement is not retired** (verified 2026-06-16). These are delivery/client changes, not entitlement losses.

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary cross-plan sources:

| Claim | Source | Accessed |
|---|---|---|
| AIP feature-availability table: P2 adds "Configure conditions for automatic and recommended classification," Double Key Encryption, and the scanner for automated classification/labeling/protection over P1; document tracking/revocation, generic protection, manual/default/mandatory classification, discovery scanner, manual-apply scanner, IP SDK present at BOTH P1 and P2 | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability | 2026-06-19 |
| Scanner automatic vs recommended classification; "Treat recommended labeling as automatic" (v2.7.x+); scanner cannot apply labels without Office 365 license | https://learn.microsoft.com/purview/deploy-scanner-manage#run-a-discovery-cycle-and-view-reports-for-the-scanner | 2026-06-19 |
| Service plan IDs: RMS_S_PREMIUM2 = 5689bec4-755d-4753-8b61-40975025187c (in M365 E5 / E5 Compliance / EMS E5); RMS_S_PREMIUM = 6c57d4b6-3b23-47a5-9bc9-69f17b4947b3; P2 requires P1 co-assigned | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Manual labeling licensed for M365 E3/E5/Business Premium etc.; automatic labeling requires E5 / IPG; scanner discovery at E3; P2 requires P1 co-assigned | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-sensitivity-labeling | 2026-06-15 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
