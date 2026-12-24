# Azure Information Protection Premium P1

**Exact Microsoft name:** Azure Information Protection Premium P1 — service plan `RMS_S_PREMIUM`. Now part of **Microsoft Purview Information Protection (MIP)**; labels are applied via **built-in labeling** in Microsoft 365 apps.
**Type:** Component plan (canonical). Authoritative feature set for AIP Premium P1 wherever it appears (Microsoft 365 Business Premium, Microsoft 365 E3, EMS E3). **Not** in Business Basic or Business Standard (those have at most the Azure RMS basic protection baseline, `RMS_S_BASIC`).
**Classification reference:** [[feature-classification]] — **both**: admins author labels/policies/protection; users apply labels and experience encryption/usage restrictions.

> **Scope notes.**
> 1. **Branding/packaging changes (do not confuse with capability loss).** The **standalone AIP P1 SKU was retired to new customers in January 2024**; the entitlement persists *inside suites* (Business Premium, E3) as `RMS_S_PREMIUM`. The **AIP Unified Labeling add-in for Office was retired April 2024** — labeling is now **built into** Microsoft 365 apps. Per the **April 2026 partner announcement**, the **AIP labeling client for *perpetual* Office** has also been retired (built-in labeling in subscription Office is the path). The **AIP P1 entitlement itself is NOT being retired** (verified 2026-06-16) — no entitlement retirement is pending within the next 3 months. These are delivery/client changes, not entitlement losses.
> 2. **Baseline vs P1 vs P2.** The Azure RMS / "Purview Information Protection for Office 365" protection baseline (content consumption, custom templates, RMS connector, Message Encryption integration) is broad. **AIP P1 adds classification/labeling, generic protection, on-prem scanner, tracking/revocation.** **AIP P2 adds automatic/recommended labeling + Double Key Encryption.** Documented below.
> 3. **AIP is NOT a Business Premium → E3 downgrade.** Unlike Defender for Business and MDO, **M365 E3 also includes AIP P1** (`RMS_S_PREMIUM`). So on the information-protection dimension Business Premium and E3 are equal. The clean upgrade is to **E5 (AIP P2)** for automatic labeling. Co-held requirement: AIP P2 requires AIP P1 also assigned.

---

## Protection baseline (Azure RMS / Purview IP for Office 365 — broadly included)

Content consumption from policy-aware apps with work/school accounts; content creation; custom (incl. departmental) templates; protection for on-premises Exchange/SharePoint via the RMS connector; integration with Microsoft Purview Message Encryption; Bring Your Own Key (BYOK); administrative controls (activate/deactivate RMS, onboarding controls, usage logging, super-user for eDiscovery/recovery, bulk protect/unprotect via PowerShell).

Business Basic/Standard carry only the basic Azure RMS service (`RMS_S_BASIC`) — they do **not** include manual sensitivity-label classification (that is AIP P1). So Standard → Premium gains everything in the next section.

---

## Features INCLUDED in AIP Premium P1 (gained over the baseline)

| Feature | Classification |
|---|---|
| **Manual, default, and mandatory document classification** (sensitivity labels applied via built-in labeling in Office apps) | both |
| **Protection for non-Microsoft Office file formats** (generic protection — PTXT, PJPG, PFILE) | both |
| **Microsoft Purview Information Protection scanner — content discovery** of on-premises files matching sensitive information types | admin-facing |
| **Microsoft Purview Information Protection scanner — apply a label to all files** in an on-premises file server/repository (manual/bulk) | admin-facing |
| **Document tracking and revocation** | admin-facing |
| **Information Protection SDK** to apply labels/protection across platforms (Windows, iOS, macOS, Android, Linux) | admin-facing |

> Manual sensitivity labeling is licensed broadly (M365 E3/E5/F1/F3/Business Premium, EMS E3/E5, Office 365 E3/E5, AIP P1/P2). Business Premium qualifies via AIP P1.

---

## Features NOT included in P1 (define the AIP P1 → P2 / E5 delta)

| Feature | Where it lives | Classification |
|---|---|---|
| **Automatic and recommended classification/labeling** (configure conditions; content-inspection-driven labeling) | AIP P2 (M365 E5 / M365 Information Protection & Governance) | both |
| **Microsoft Purview Double Key Encryption (DKE)** | AIP P2 | admin-facing |
| **Information Protection scanner — automated** classification/labeling/protection of on-premises files | AIP P2 | admin-facing |

> The substantive E5 gain is automatic/recommended labeling (no longer relies on users to label manually) plus DKE. Scanner-based *discovery* is available at E3/P1; *automated* scanner labeling requires P2/E5.

---

## Feature-level prerequisites

- **Built-in labeling** in Microsoft 365 apps is the supported path (the AIP UL add-in is retired). Works with the Office clients in Business Premium (Apps for business). See [[microsoft-365-apps-for-business]]. (Historical caveat F5: some legacy AIP add-in features required Apps for enterprise; built-in labeling supersedes this — verify any edge feature before asserting.)
- **Azure Rights Management must be activated** in the tenant for labels that apply encryption/protection (classification-only labels work without activation).
- **On-premises scanner** requires deploying the Information Protection scanner against file servers/repositories.
- **AIP P2 stacked requirement:** a user assigned AIP P2 must **also** have AIP P1 assigned for sensitivity labeling to function.
- **Power BI labeling** requires AIP P1/P2 **plus** a Power BI Pro / PPU license.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| AIP feature table: baseline vs P1 vs P2 — P1 adds generic protection, manual/default/mandatory classification, on-prem scanner (discovery + manual apply), document tracking/revocation, IP SDK; P2 adds automatic/recommended classification, DKE, automated scanner | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability | 2026-06-15 |
| AIP P1 standalone retired to new customers Jan 2024; AIP UL add-in retired April 2024; built-in labeling is the path; AIP is part of Purview Information Protection | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection | 2026-06-15 |
| Manual sensitivity labeling licensed for M365 E3/E5/F1/F3/Business Premium, EMS E3/E5, Office 365 E3/E5, AIP P1/P2; automatic labeling requires E5 / IPG; scanner discovery at E3; P2 requires P1 co-assigned | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-sensitivity-labeling | 2026-06-15 |
| Azure RMS capabilities (RSA 2048/SHA-256, encryption to recipients, usage rights, default templates, document tracking/revocation, integration with sensitivity labels; built-in labeling) | https://learn.microsoft.com/azure/information-protection/compare-on-premise | 2026-06-15 |

*Created 2026-06-15. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-15 (6-month rule).*
