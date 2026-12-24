---
delta_type: plan
workload: Cloud app security (CASB)
from_key: cloud-app-discovery
from_sku: ADALLOM_S_DISCOVERY
to_key: defender-for-cloud-apps
to_sku: ADALLOM_S_STANDALONE
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-cloud-apps.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: Cloud App Discovery → Microsoft Defender for Cloud Apps

**What this is:** the cloud-app-security (CASB) diff between the **limited Cloud App Discovery baseline** (`ADALLOM_S_DISCOVERY`, friendly name "Cloud App Security Discovery") and the **full Microsoft Defender for Cloud Apps** CASB (`ADALLOM_S_STANDALONE`). The headline case is **Microsoft 365 E3 → E5** — confirmed that `SPE_E3` carries `ADALLOM_S_DISCOVERY` (the Discovery subset, bundled inside Microsoft Entra ID P1) and `SPE_E5` carries `ADALLOM_S_STANDALONE` (the full product, plus the Office-365-scoped `ADALLOM_S_O365` subset alongside it).

**The from-side is a present baseline, NOT absence.** Cloud App Discovery ships inside Microsoft Entra ID P1 (and therefore inside Business Premium, E3, and EMS E3) — it is a real, licensed Shadow-IT discovery capability, not a missing workload. Per docs/decisions/2026-06-17-composition-keys-and-delta-naming.md, a present row is a baseline tier, so this delta is `cloud-app-discovery--defender-for-cloud-apps`, **not** `none--defender-for-cloud-apps`.

**Legacy names:** the full product was "Microsoft Cloud App Security" / "MCAS." The Discovery subset = `ADALLOM_S_DISCOVERY`. (A separate middle subset, Office 365 Cloud App Security `ADALLOM_S_O365`, is **not** this delta — see "Not the same as" below.)

> **Business Premium reachability (2026-06-24).** Full Defender for Cloud Apps is reachable from Business Premium not only via E5 but also via the **Microsoft Defender Suite for Business Premium** add-on (≤300 users, no family-boundary crossing — the add-on includes Defender for Cloud Apps). The full CASB is **not E5-only**. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`.

Feature definitions are not restated — see [[microsoft-defender-for-cloud-apps]].

## What the baseline (Cloud App Discovery) already provides — NOT part of this gain

The Discovery subset provides **only**: the cloud app catalog (count below), risk scoring (90+ factors), cloud usage analytics per app/user/IP, ongoing analytics/reporting, custom Cloud Discovery policy creation, log anonymization, and **manual + automatic log upload**. These persist unchanged and are not a delta.

## Capabilities GAINED (Cloud App Discovery → full Defender for Cloud Apps)

| Capability gained | Classification | Notes |
|---|---|---|
| **App governance** (OAuth-enabled app behavior monitoring/governance) | admin-facing | Policy-based detection and remediation of API usage / data-access patterns. Not in Discovery. |
| **OAuth app governance** — visibility/control over OAuth apps in M365, Google Workspace, Salesforce; **revoke OAuth app access**; OAuth app policies | admin-facing | e.g., trigger on Permission level = High + Community use = Rare, then revoke. Not in Discovery. |
| **SaaS Security Posture Management (SSPM)** | admin-facing | Surfaces misconfigurations, recommends hardening per app, feeds Microsoft Secure Score. Not in Discovery. |
| **Conditional Access App Control** (reverse-proxy integration with Entra Conditional Access) | both | Real-time monitoring/control of user app sessions across any cloud or on-prem app. **Has a hard prerequisite — Entra ID P1 per in-scope user (see delta-admin-impact.md).** |
| **Access policies** | both | Block access for specific apps/users by risk factor (e.g., block Salesforce from unmanaged devices; block native-client access). |
| **Session policies** | both | Real-time in-session controls: prevent download/cut/copy/print of sensitive docs, protect-on-download (label + encrypt via Purview), prevent unlabeled upload, block malware on upload/download, monitor sessions, require auth context (step-up MFA mid-session), block custom activities (sensitive Teams/Slack messages). User is blocked/watermarked in real time. |
| **Cross-SaaS Data Loss Prevention (DLP) & data-sharing control** | admin-facing | Discovery has none. |
| **Integration with Microsoft Purview Information Protection** (sensitivity labels) + third-party DLP | admin-facing | |
| **Cross-SaaS anomaly detection & behavioral analytics** | admin-facing | Discovery only does catalog-level anomaly detection on discovered apps — not cross-SaaS behavioral threat detection. |
| **Manual and automatic alert remediation** | admin-facing | |
| **SIEM connector** (alerts + activity logs for cross-SaaS apps) | admin-facing | |
| **Integration to the Microsoft Intelligent Security Graph; activity policies** | admin-facing | |
| **Security configuration assessment for Azure, AWS, and GCP** | admin-facing | The O365 subset covers Azure only; full product covers all three. |
| **App connectors (API-based) for the full sanctioned-SaaS catalog** | admin-facing | Instant visibility/protection/governance. (O365 subset = Office 365 connector only.) |
| **Native Defender for Endpoint integration for Cloud Discovery** | admin-facing | Discovery subset supports manual + automatic log upload; native [[microsoft-defender-for-endpoint-plan-2]] integration is a full-product capability. |

## Limits / thresholds (exact values — these are features)

- **Cloud app catalog: 31,000+ discoverable cloud apps** (held canonical), each scored against **90+ risk factors**. Present in both Discovery and full.
- **DOCUMENTED MICROSOFT-SOURCE CONFLICT (carried as-is, NOT resolved here):** the O365-comparison Learn page states the catalog is **34,000+** apps, conflicting with the 31,000+ figure on the risk-score Learn page. The plan file holds **31,000+ as canonical** and records the conflict as resolved 2026-06-23 in docs/decisions/2026-06-23-defender-cloud-apps-catalog-count.md. Both figures are surfaced here per the no-silent-resolution rule; the canonical value for the app is **31,000+**.

## Not the same as — Office 365 Cloud App Security (`ADALLOM_S_O365`)

`ADALLOM_S_O365` ("Office 365 Cloud App Security," GUID `8c098270-9dd4-4350-9b30-ba4703f3b36b`) is a separate middle subset that also ships in M365 E5 alongside the full product. It includes app governance, threat detection for Office 365 apps, discovery of ≈750+ similar apps, app-permission control for Office 365, and access/session controls — but supports **only the Office 365 app connector**. It is neither the Discovery subset (the from-side here) nor the full cross-SaaS product (the to-side here). Listed for disambiguation only; it is not this delta.

## Not affected by this delta

This delta is the Discovery → full CASB capability diff only. Entra ID P1 features (which carry the Discovery subset) are not re-documented — see [[microsoft-entra-id-p1]]. The Entra ID P1 → P2 identity tier change is a separate workload (`entra-id-p1--entra-id-p2`).

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary sources:

| Claim | Source | Accessed |
|---|---|---|
| Discovery subset ships in Entra ID P1 / EMS E3 / M365 E3 (Cloud Discovery only); full CASB adds anomaly detection cross-SaaS, DLP, OAuth revoke, policy enforcement, Purview/3rd-party DLP integration, threat detection, SIEM | https://learn.microsoft.com/defender-cloud-apps/editions-cloud-app-security-aad | 2026-06-19 |
| Cloud app catalog 31,000+ apps scored on 90+ risk factors (canonical) | https://learn.microsoft.com/defender-cloud-apps/risk-score | 2026-06-19 |
| O365-comparison page states 34,000+ catalog (conflict with 31,000+; carried, canonical = 31,000+) | https://learn.microsoft.com/defender-cloud-apps/editions-cloud-app-security-o365 | 2026-06-19 |
| Conditional Access App Control — reverse proxy, access + session policies, real-time control; activities incl. protect-on-download, prevent unlabeled upload, block malware, block custom Teams/Slack messages | https://learn.microsoft.com/defender-cloud-apps/proxy-intro-aad | 2026-06-19 |
| OAuth app governance — control/revoke OAuth apps in M365/Google Workspace/Salesforce | https://learn.microsoft.com/defender-cloud-apps/policies-cloud-discovery#detect-risky-oauth-apps | 2026-06-19 |
| Defender for Cloud Apps overview — discover/assess/manage SaaS; SSPM feeds Secure Score; app governance; available EMS E5, M365 E5/A5/G5, standalone | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps | 2026-06-19 |
| Service plan `ADALLOM_S_STANDALONE` = full Defender for Cloud Apps; `ADALLOM_S_DISCOVERY` = Discovery subset bundled in Entra ID P1; `ADALLOM_S_O365` = Office 365 subset | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| `SPE_E3` carries `ADALLOM_S_DISCOVERY`; `SPE_E5` carries `ADALLOM_S_STANDALONE` (+ `ADALLOM_S_O365`) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-06-23 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
