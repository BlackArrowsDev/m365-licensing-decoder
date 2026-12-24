# Microsoft 365 F5 Compliance Add-on

**Exact Microsoft name:** Microsoft 365 F5 Compliance Add-on.
**Type:** Add-on composition (not a standalone bundle). Layers onto a Microsoft 365 **F1/F3** (Frontline) base. Family: Frontline. See [[bundle-families]].
**SKU identifiers:** `SPE_F5_COMP` (`91de26be-adfa-4a3d-989e-9131cc23dda7`). Combined variant: `SPE_F5_SECCOMP` (F5 Security + Compliance).
**Purpose of this file:** composition only. Component-plan features are **not** re-documented here. Source: Microsoft licensing service-plan reference, accessed 2026-07-05.

> **Modeling:** add-on composition layered on a base (per 2026-07-05 scope decision + docs/decisions/2026-06-24). Workloads gained reuse existing compliance delta building blocks — principally `none--e5-compliance`, whose component set F5 Compliance nearly mirrors.

> **Status:** Staged research, **not validated** (2026-07-05).

---

## Composition — what F5 Compliance layers onto the F1/F3 base

The roster is effectively the **E5 Compliance** component set ([[microsoft-365-e5-compliance]]) plus the **Exchange Online Archiving** add-on plan (because the Frontline base — unlike E5 — carries no archiving):

| Component | sku | Notes |
|---|---|---|
| Information Protection for Office 365 — Premium (auto-labeling) | `MIP_S_CLP2` | Premium IP. **Note:** F base has no IP Standard (`MIP_S_CLP1`); see prerequisite note below. |
| Azure Information Protection Premium P2 | `RMS_S_PREMIUM2` | Stacks on the base AIP P1. Delta `azure-information-protection-p1--azure-information-protection-p2`. |
| Information Protection & Governance Analytics — Premium (Content Explorer) | `Content_Explorer` | |
| ML-Based Classification (trainable classifiers) | `ML_CLASSIFICATION` | |
| Records Management | `RECORDS_MANAGEMENT` | |
| Information Governance | `INFO_GOVERNANCE` | |
| Advanced eDiscovery | `EQUIVIO_ANALYTICS` | |
| Advanced Auditing | `M365_ADVANCED_AUDITING` | |
| Communication Compliance | `MICROSOFT_COMMUNICATION_COMPLIANCE` | |
| Communications DLP | `COMMUNICATIONS_DLP` | |
| Data Loss Prevention | `BPOS_S_DlpAddOn` | |
| Endpoint DLP | `MICROSOFTENDPOINTDLP` | |
| Insider Risk Management | `INSIDER_RISK` | |
| Information Barriers | `INFORMATION_BARRIERS` | |
| Customer Lockbox | `LOCKBOX_ENTERPRISE` | |
| Customer Key | `CUSTOMER_KEY` | |
| Data Investigations | `DATA_INVESTIGATIONS` | |
| Privileged Access Management | `PAM_ENTERPRISE` | |
| Premium Encryption in Office 365 | `PREMIUM_ENCRYPTION` | |
| Exchange Online Archiving | `EXCHANGE_S_ARCHIVE_ADDON` | **Frontline-specific inclusion** — not in E5 Compliance (E5 base already has archiving). |
| Microsoft Defender for Cloud Apps | `ADALLOM_S_STANDALONE` | Also present in F5 Security; full CASB. |

Primary reuse: **`none--e5-compliance`** delta for the compliance-suite gain, plus `azure-information-protection-p1--azure-information-protection-p2` and (for CASB) `cloud-app-discovery--defender-for-cloud-apps`.

---

## Prerequisites / nuances (critical for the app)

- **Sensitivity-labeling stacking prerequisite:** Microsoft Purview requires IP **Standard** (`MIP_S_CLP1`) assigned alongside IP **Premium** (`MIP_S_CLP2`) for sensitivity labeling to be available. The F base does not carry IP Standard. **Flag for validation:** confirm whether F5 Compliance provisions the Standard tier implicitly or whether labeling requires an additional Standard entitlement on the F base. Do not assume — verify against the Purview service description at validation. See [[prerequisite-patterns]].
- **Archiving:** F5 Compliance supplies the Exchange Online Archiving add-on the Frontline base lacks (auto-expanding archive up to 1.5 TB) — a genuine gain relative to F3's 2 GB no-archive mailbox, though F1 has no usable mailbox to archive.
- Requires an F1/F3 base per assignment; carries Frontline Worker use rights.

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| `SPE_F5_COMP` roster: Customer Lockbox, DLP, EXO Archiving, Information Barriers, IP&G Analytics Premium, IP for O365 Premium, Advanced Auditing, Communication Compliance, Communications DLP, Customer Key, Data Investigations, Info Governance, Insider Risk, ML Classification, Records Management, Advanced eDiscovery, PAM, Premium Encryption, Endpoint DLP, AIP P2, MDCA | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-07-05 |
| E5 Compliance (`INFORMATION_PROTECTION_COMPLIANCE`) component set for comparison | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-07-05 |
| Sensitivity labeling requires IP Standard assigned alongside IP Premium | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-sensitivity-labeling | 2026-07-05 |

*Created 2026-07-05. Staged research — NOT validated. IP Standard stacking flagged for validation. Re-verify after 2027-01-05.*
