# Azure Information Protection Premium P2

**Exact Microsoft name:** Azure Information Protection Premium P2 — service plan `RMS_S_PREMIUM2` (GUID `5689bec4-755d-4753-8b61-40975025187c`). Now part of **Microsoft Purview Information Protection (MIP)** (formerly Microsoft Information Protection); labels are applied via **built-in labeling** in Microsoft 365 apps and services.
**Type:** Component plan (canonical). Authoritative feature set for AIP Premium P2 wherever it appears (Microsoft 365 E5, Microsoft 365 E5 Compliance, EMS E5, and the standalone AIP P2 SKU). **Not** in Microsoft 365 Business Premium or Microsoft 365 E3 — those carry [[azure-information-protection-p1]] (`RMS_S_PREMIUM`) only.
**Classification reference:** [[feature-classification]] — **both**: admins author auto/recommended-labeling conditions, DKE, and scanner policies; users experience labels being applied automatically/recommended and the resulting encryption/usage restrictions.

> **Scope notes.**
> 1. **Downward: [[azure-information-protection-p1]] → P2.** The single core differentiator is **automatic and recommended classification/labeling**. P1 = manual, default, and mandatory labeling only (user must choose, or a default/mandatory label is enforced at the document level). P2 = the service/client can inspect content against configured conditions and **auto-apply** a label or **recommend** one to the user. Everything else listed below (DKE, automated scanner labeling) is additive on top of that line.
> 2. **P2 stacks on P1.** A user assigned AIP P2 must **also** have AIP P1 (`RMS_S_PREMIUM`) assigned for sensitivity labeling to function — P2 is not standalone-functional for labeling. This is the same stacking pattern as Entra ID P2 over P1.
> 3. **Branding/packaging context (not capability changes).** The standalone AIP P1 SKU was retired to new customers Jan 2024; the AIP Unified Labeling add-in for Office was retired April 2024; labeling is now built into Microsoft 365 apps. These are delivery/client changes. The **AIP P2 entitlement (`RMS_S_PREMIUM2`) is not retired** — it persists inside E5/E5 Compliance/EMS E5. See [[azure-information-protection-p1]] for the full retirement history.
> 4. **Automatic labeling at scale / service-side auto-labeling (Exchange/SharePoint/OneDrive policies) is licensed through E5-tier compliance, surfaced as `MIP_S_CLP2` "Information Protection for Office 365 – Premium."** AIP P2 (`RMS_S_PREMIUM2`) covers client-side auto/recommended labeling and the automated scanner; the auto-labeling-at-scale (service-side) entitlement is documented in [[microsoft-365-e5-compliance]] (`MIP_S_CLP2`). Be precise: a clean P1→P2 unlocks client/scanner automatic labeling; broader E5-tier auto-labeling policies are an E5 compliance entitlement.

---

## [[azure-information-protection-p1]] baseline (defines the downward delta)

P1 provides: the Azure RMS / Purview IP for Office 365 protection baseline (content consumption/creation, custom templates, RMS connector, Message Encryption integration, BYOK, administrative controls), **plus** generic protection for non-Office formats (PTXT/PJPG/PFILE), **manual/default/mandatory** classification and labeling, the Information Protection scanner for **content discovery** and **manual/bulk label apply** on-premises, **document tracking and revocation**, and the Information Protection SDK. Do not re-enumerate; see [[azure-information-protection-p1]].

> **Document tracking and revocation is a P1 feature** (present at both P1 and P2 per the AIP feature-availability table) — it is **not** a P1→P2 differentiator. Flagged here because the research brief asked to verify "tracking/revocation differences": there are none between P1 and P2; both include it.

---

## Features INCLUDED in AIP Premium P2 (gained over [[azure-information-protection-p1]])

| Feature | Classification | Note |
|---|---|---|
| **Configure conditions for automatic and recommended classification** (content-inspection-driven labeling: auto-apply a label, or recommend a label to the user, based on sensitive-information-type conditions) | both | The core P1→P2 differentiator. P1 is manual/default/mandatory only. |
| **Microsoft Purview Double Key Encryption (DKE)** (two keys — one Microsoft-held, one customer-held — required to decrypt the most sensitive content) | admin-facing | P2-only. |
| **Microsoft Purview Information Protection scanner — automated classification, labeling, and protection** of supported on-premises files (vs. P1's discovery + manual/bulk apply) | admin-facing | P1 scanner does discovery and manual apply; P2 scanner runs automated policy-driven labeling/protection. "Treat recommended labeling as automatic" is a scanner option (v2.7.x+). |

---

## Feature-level prerequisites

- **AIP P2 requires AIP P1 (`RMS_S_PREMIUM`) co-assigned** to the same user for sensitivity labeling to function — hard stacking requirement, listed first.
- **Azure Rights Management must be activated** in the tenant for labels that apply encryption/protection (classification-only labels work without activation). Same as P1.
- **Automated scanner** requires deploying the Microsoft Purview Information Protection scanner against file servers/repositories; label configuration must use **automatic** (not recommended) classification, or enable "Treat recommended labeling as automatic" (scanner v2.7.x+), for labels to be applied during a scan. The scanner cannot apply labels without an Office 365 / Information Protection license backing it.
- **DKE** requires configuring a customer-held key endpoint; the most sensitive content protected with DKE cannot be opened by Microsoft-side services.
- **Built-in labeling** in Microsoft 365 apps is the supported labeling path (the AIP UL add-in is retired) — see [[azure-information-protection-p1]] and [[microsoft-365-apps-for-business]] / Apps for enterprise.
- **Power BI labeling** requires AIP P1/P2 **plus** a Power BI Pro / PPU license.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| AIP feature-availability table: P2 adds "Configure conditions for automatic and recommended classification," Double Key Encryption, and the scanner for automated classification/labeling/protection over P1; document tracking/revocation, generic protection, manual/default/mandatory classification, discovery scanner, manual-apply scanner, IP SDK are all present at BOTH P1 and P2 | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability | 2026-06-19 |
| AIP is part of Microsoft Purview Information Protection; AIP add-in retired and replaced by built-in labeling; Azure RMS provides the protection/encryption layer; IP scanner and SDK | https://learn.microsoft.com/azure/information-protection/what-is-information-protection | 2026-06-19 |
| Scanner: automatic vs recommended classification, "Treat recommended labeling as automatic" (v2.7.x+); scanner cannot apply labels without Office 365 | https://learn.microsoft.com/purview/deploy-scanner-manage#run-a-discovery-cycle-and-view-reports-for-the-scanner | 2026-06-19 |
| Service plan IDs: RMS_S_PREMIUM2 (Azure Information Protection Premium P2) = 5689bec4-755d-4753-8b61-40975025187c; included in M365 E5 / E5 Compliance / EMS E5; P1 = RMS_S_PREMIUM = 6c57d4b6-3b23-47a5-9bc9-69f17b4947b3 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
