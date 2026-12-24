# Microsoft Defender for Cloud Apps

**Exact Microsoft name:** Microsoft Defender for Cloud Apps — service plan `ADALLOM_S_STANDALONE` (GUID `2e2ddb96-6af9-4b1d-a3f0-d6ecfd22edb2`). **Legacy name(s):** "Microsoft Cloud App Security" / "MCAS"; the Office 365–only subset carries the friendly name "Office 365 Cloud App Security."
**Type:** Component plan (canonical). Authoritative feature set for the full CASB wherever it appears (Microsoft 365 E5 / A5 / G5, Enterprise Mobility + Security E5, the Microsoft Defender / Purview suites, and the standalone Defender for Cloud Apps SKU).
**Classification reference:** [[feature-classification]] — mostly admin-facing (a security/policy product configured by SecOps), with distinct user-facing surfaces where Conditional Access App Control session policies block or watermark a user's real-time actions (download, upload, copy/print).

> **Scope notes — delta axes.**
> 1. **Downward: Cloud App Discovery (`ADALLOM_S_DISCOVERY`, GUID `932ad362-64a8-4783-9106-97849a1a30b9`, friendly name "CLOUD APP SECURITY DISCOVERY") → full Defender for Cloud Apps.** The Discovery-only subset ships inside **Microsoft Entra ID P1** (and therefore inside Microsoft 365 Business Premium, Microsoft 365 E3, and EMS E3). It is Shadow-IT discovery ONLY. The full CASB (this file) adds app governance, Conditional Access App Control (access + session policies), cross-SaaS threat detection, OAuth app governance, information-protection policies, SSPM, and SaaS app connectors. This is the headline Business Premium / E3 → E5 gain for cloud-app security. See the explicit Discovery-vs-full line below.
> 2. **Note on the Office 365 subset (`ADALLOM_S_O365`, "Office 365 Cloud App Security," GUID `8c098270-9dd4-4350-9b30-ba4703f3b36b`):** this is a *different* middle-tier subset (it ships in E5 alongside the full product) scoped only to the Office 365 app connector. It is not the Discovery subset and not the full product. Documented under "Not the same as" for disambiguation.
> 3. **Prerequisite / migration blocker:** Conditional Access App Control (session/access policies) requires each in-scope user to also hold **Microsoft Entra ID P1** ([[microsoft-entra-id-p1]]) — a hard per-user license floor on top of the Defender for Cloud Apps license. Automatic client-side labeling on protect-on-download requires Azure Information Protection P2 ([[azure-information-protection-p1]] documents P1; P2 is the auto-labeling tier).

---

## Features INCLUDED in Microsoft Defender for Cloud Apps (gained over Cloud App Discovery)

### Cloud Discovery / Shadow IT — admin-facing (this much is ALSO in the Discovery subset)
- **Cloud app catalog** — full catalog of **31,000+ discoverable cloud apps** (canonical; the O365-comparison page states 34,000+ — Learn-vs-Learn conflict **resolved 2026-06-23**, see docs/decisions/2026-06-23-defender-cloud-apps-catalog-count.md), each scored against **90+ risk factors**. Present in both Discovery and full.
- **Cloud app risk assessment / risk score**, cloud usage analytics per app/user/IP, ongoing analytics & reporting, custom policy creation, log anonymization. Present in both Discovery and full.
- **Discovery deployment options:** manual log upload, automated upload (log collector + API), and **native [[microsoft-defender-for-endpoint-plan-2]]/Defender for Endpoint integration**. (Discovery subset supports manual + automatic log upload; native Defender for Endpoint integration is a full-product capability.)

### App governance — admin-facing (full-only)
- **App governance** — monitor and govern OAuth-enabled apps' behavior (API usage, data access patterns), with policy-based detection and remediation. Not in Discovery.
- **OAuth app governance** — visibility and control over OAuth apps installed inside Microsoft 365, Google Workspace, and Salesforce; **app permissions and ability to revoke OAuth app access**; OAuth app policies (e.g., trigger on Permission level = High + Community use = Rare, then revoke). Not in Discovery.
- **SaaS Security Posture Management (SSPM)** — surfaces misconfigurations and recommends hardening actions per connected app; feeds Microsoft Secure Score. Not in Discovery.

### Conditional Access App Control — both (admin configures; user is blocked / watermarked in real time) (full-only)
- **Conditional Access App Control** via reverse-proxy integration with [[microsoft-entra-id-p1]] Conditional Access — real-time monitoring and control of user app sessions across any cloud or on-premises app. Not in Discovery.
- **Access policies** — block access for specific apps/users by risk factor (e.g., block Salesforce from unmanaged devices; block native-client access).
- **Session policies** — real-time, in-session controls: prevent data exfiltration (block download/cut/copy/print of sensitive docs), protect-on-download (require label + encryption via Microsoft Purview), prevent upload of unlabeled sensitive files, block potential malware on upload/download (scanned vs. Microsoft Threat Intelligence), monitor sessions for compliance, require authentication context (re-evaluate CA, e.g., step-up MFA mid-session), block custom activities (e.g., sensitive Teams/Slack messages).

### Information protection — admin-facing (full-only)
- **Cross-SaaS Data Loss Prevention (DLP)** and data-sharing control. (Discovery has none; Office 365 subset relies on existing Office DLP.)
- **Integration with Microsoft Purview Information Protection** (sensitivity labels) and integration with third-party DLP solutions.
- **Policy setting and enforcement** across connected SaaS apps.

### Threat detection — admin-facing (full-only)
- **Anomaly detection and behavioral analytics** for cross-SaaS apps (including Office 365). Discovery has anomaly detection for discovered apps only at the catalog level — not the cross-SaaS behavioral threat detection here.
- **Manual and automatic alert remediation.**
- **SIEM connector** — alerts and activity logs for cross-SaaS apps.
- **Integration to the Microsoft Intelligent Security Graph**; **activity policies.**

### Cloud platform security — admin-facing (full-only)
- **Security configuration assessment for Azure, AWS, and GCP** (the Office 365 subset covers Azure only).

### App connectors — admin-facing (full-only)
- **App connectors (API-based)** for sanctioned SaaS apps enabling instant visibility, protection, and governance actions. The Office 365 subset supports only the Office 365 connector; the full product supports the full connector catalog.

---

## Cloud App Discovery subset (defines the downward delta)

The Discovery subset (`ADALLOM_S_DISCOVERY`) bundled in [[microsoft-entra-id-p1]] / Business Premium / E3 provides **only**: the 31,000+-app cloud app catalog, risk scoring (90+ factors), cloud usage analytics, ongoing analytics/reporting, custom Cloud Discovery policy creation, log anonymization, and manual + automatic log upload. It does **not** include app governance, OAuth app governance/revocation, Conditional Access App Control (access/session policies), cross-SaaS DLP/information-protection integration, cross-SaaS threat detection/anomaly behavioral analytics, SIEM connector, SSPM, multi-cloud (AWS/GCP) posture, or SaaS app connectors. Those are the Discovery → full gains above. Do not re-document Entra ID P1 features here — see [[microsoft-entra-id-p1]].

## Not the same as — Office 365 Cloud App Security (`ADALLOM_S_O365`)

`ADALLOM_S_O365` ("Office 365 Cloud App Security," GUID `8c098270-9dd4-4350-9b30-ba4703f3b36b`) is a separate middle subset that also ships in M365 E5. It includes app governance, threat detection for Office 365 apps, discovery of apps with similar functionality to Office 365 (≈750+ apps), app-permission control for Office 365, and access/session controls — but supports **only the Office 365 app connector**. It is neither the Discovery subset nor the full cross-SaaS product. Listed here for disambiguation only; not the canonical full plan.

## Prerequisites / migration blockers

- **Conditional Access App Control requires Microsoft Entra ID P1 per in-scope user** ([[microsoft-entra-id-p1]]) — a hard per-user license floor in addition to the Defender for Cloud Apps license. Without P1 the session/access-control feature set cannot be used. See [[prerequisite-patterns]].
- **Automatic client-side labeling** (protect-on-download applying a label automatically) requires **Azure Information Protection P2** per user — a higher floor than [[azure-information-protection-p1]].
- **Conditional Access App Control depends on the Microsoft Entra enterprise application "Microsoft Defender for Cloud Apps – Session Controls"** being allowed in CA target resources; a "Block Access" CA policy scoped to it will break protected-app access. Configuration blocker, not a license blocker.
- **Cloud Discovery from devices off the corporate network** requires either automatic log upload (log collector/API) or the native Defender for Endpoint integration.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Service plan `ADALLOM_S_STANDALONE` GUID `2e2ddb96-6af9-4b1d-a3f0-d6ecfd22edb2` = "Microsoft Defender for Cloud Apps"; `ADALLOM_S_O365` `8c098270-…` = "Office 365 Cloud App Security"; `ADALLOM_S_DISCOVERY` `932ad362-…` = "Cloud App Security Discovery" bundled in Entra ID P1 (`AAD_PREMIUM`) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Discovery subset ships at no extra cost in Entra ID P1, EMS E3, M365 E3; it is a subset of Defender for Cloud Apps (Cloud Discovery only); upgrade to full for the full CASB. Discovery-vs-full feature comparison table (Discovery lacks anomaly detection cross-SaaS, DLP, OAuth revoke, policy enforcement, Purview/3rd-party DLP integration, threat detection, SIEM) | https://learn.microsoft.com/defender-cloud-apps/editions-cloud-app-security-aad | 2026-06-19 |
| Cloud app catalog 31,000+ apps scored on 90+ risk factors; risk score, advanced filters, suggest-app | https://learn.microsoft.com/defender-cloud-apps/risk-score | 2026-06-19 |
| Conditional Access App Control — reverse proxy, access + session policies, real-time control of any cloud/on-prem app; activities: prevent data exfiltration, require auth context, protect on download (label+encrypt via Purview), prevent unlabeled upload, block malware, monitor sessions, block access, block custom activities (Teams/Slack messages) | https://learn.microsoft.com/defender-cloud-apps/proxy-intro-aad | 2026-06-19 |
| OAuth app governance — visibility/control over OAuth apps in M365/Google Workspace/Salesforce; revoke app; permission-level + community-use policies | https://learn.microsoft.com/defender-cloud-apps/policies-cloud-discovery#detect-risky-oauth-apps | 2026-06-19 |
| Defender for Cloud Apps overview — discover/assess/manage SaaS; SSPM feeds Secure Score; app governance | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps | 2026-06-19 |
| Office 365 Cloud App Security subset = App Governance Yes, 34,000+ catalog (vs 750+ for O365 subset), CA App Control "for Office 365 apps", Cloud Platform Security "for Azure" only; full product = "any cloud and on-premises app", AWS+GCP | https://learn.microsoft.com/defender-cloud-apps/editions-cloud-app-security-o365 | 2026-06-19 |
| Defender for Cloud Apps available in EMS E5, M365 E5/A5/G5, Defender/Purview suites, standalone; CA App Control requires Entra ID P1 per user; automatic client-side labeling requires AIP P2 | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-cloud-apps | 2026-06-19 |
| Session-controls enterprise app must be allowed in CA; "Block Access" scoped to it breaks protected apps | https://learn.microsoft.com/defender-cloud-apps/session-policy-aad#prerequisites | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
