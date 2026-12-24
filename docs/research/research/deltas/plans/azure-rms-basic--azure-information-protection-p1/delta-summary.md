---
delta_type: plan
workload: Information protection (labeling & rights management)
from_key: azure-rms-basic
from_sku: RMS_S_BASIC
to_key: azure-information-protection-p1
to_sku: RMS_S_PREMIUM
direction: neutral
source_plan_file: research/plans/azure-information-protection-p1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: Azure RMS basic → Azure Information Protection Premium P1

**What this is:** the information-protection-workload diff between a bundle carrying only the Azure RMS basic baseline (`RMS_S_BASIC`, in Business Basic/Standard) and one carrying Azure Information Protection Premium P1 (`RMS_S_PREMIUM`, in Business Premium). AIP P1 is now delivered as **Microsoft Purview Information Protection** with **built-in labeling** in Office apps.

Feature definitions are not restated — see [[azure-information-protection-p1]].

> **Branding ≠ capability change.** The standalone AIP P1 SKU retired to new customers (Jan 2024) and the AIP Unified Labeling add-in retired (Apr 2024); labeling is now built into Microsoft 365 apps. The **entitlement** (`RMS_S_PREMIUM`) persists and is not retiring. Do not record these client/packaging changes as capability loss.

## Capabilities gained (baseline → AIP P1)

| Capability | Classification |
|---|---|
| Manual, default, and mandatory document classification (sensitivity labels via built-in labeling in Office apps) | both |
| Protection for non-Microsoft file formats (generic protection — PTXT, PJPG, PFILE) | both |
| Purview Information Protection scanner — **content discovery** of on-prem files matching sensitive info types | admin-facing |
| Scanner — apply a label to all files in an on-prem repository (manual/bulk) | admin-facing |
| Document tracking and revocation | admin-facing |
| Information Protection SDK (apply labels/protection across Windows/iOS/macOS/Android/Linux) | admin-facing |

Baseline already present (not part of the gain): content consumption from policy-aware apps, custom templates, RMS connector for on-prem Exchange/SharePoint, Message Encryption integration, BYOK, super-user/eDiscovery recovery. See [[azure-information-protection-p1]] §"Protection baseline."

## Prerequisite coupling (see delta-admin-impact.md)

- **Built-in labeling** is the supported client path (AIP UL add-in retired); works with the Business Premium Office clients (Apps for business). See [[microsoft-365-apps-for-business]].
- **Azure Rights Management must be activated** in the tenant for labels that apply encryption/protection (classification-only labels do not require it).

## Not affected by this delta (define the upward boundary)

Automatic and recommended labeling, Double Key Encryption, and automated scanner labeling are **AIP P2 / E5** features — **not in Business Premium**. They belong to the `azure-information-protection-p1--azure-information-protection-p2` delta. AIP P2 also requires AIP P1 co-assigned. See [[azure-information-protection-p1]] §"Features NOT included in P1."

> **Cross-bundle note for the app:** information protection is **equal** between Business Premium and M365 E3 (both carry AIP P1). It is **not** a Premium→E3 downgrade. The clean IP upgrade is E5 (AIP P2, automatic labeling).
