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

# Admin impact: Cloud App Discovery → Microsoft Defender for Cloud Apps

This delta turns a Shadow-IT discovery baseline into a full CASB. The administrative weight is **net-new capability to configure and operate** — app connectors, OAuth governance, Conditional Access App Control, DLP, and threat policies — gated by per-user license floors and configuration dependencies.

## Prerequisites / migration blockers (resolve first)

1. **Conditional Access App Control requires Microsoft Entra ID P1 per in-scope user — hard per-user license floor.** Session and access policies cannot be used for any user who does not also hold Entra ID P1 ([[microsoft-entra-id-p1]]), in addition to the Defender for Cloud Apps license. At the E3 → E5 boundary this is already satisfied (E3/E5 include Entra ID P1), but for mixed populations or add-on scenarios it is a real blocker — enabling session control for users without P1 is non-functional.
2. **Automatic client-side labeling (protect-on-download applying a label automatically) requires Azure Information Protection P2 per user** — a higher floor than [[azure-information-protection-p1]]. Without AIP P2, the protect-on-download session activity that auto-applies a label is unavailable for that user. (At E3 → E5, AIP P2 is gained via `azure-information-protection-p1--azure-information-protection-p2`.)
3. **Conditional Access App Control depends on the Entra enterprise application "Microsoft Defender for Cloud Apps – Session Controls" being allowed in CA target resources — configuration blocker.** A "Block Access" CA policy scoped to that enterprise app will **break** protected-app access. Verify CA scoping before enabling session policies.
4. **Cloud Discovery from devices off the corporate network requires either automatic log upload (log collector/API) or the native Defender for Endpoint integration.** Manual log upload alone will not cover off-network devices.

## Reports to run before the transition

- **Current Cloud Discovery snapshot (baseline)** — export the discovered-app inventory, risk scores, and usage analytics already available under the Discovery subset, so post-upgrade governance starts from a known Shadow-IT picture.
- **Entra ID P1 coverage check** — confirm every user intended for Conditional Access App Control holds Entra ID P1 (the per-user floor).
- **AIP P2 coverage check** — confirm which users hold AIP P2 if automatic protect-on-download labeling is required.
- **OAuth app inventory** — review OAuth apps consented in M365 (and Google Workspace / Salesforce if connected) before authoring OAuth governance/revocation policies.
- **CA policy inventory** — confirm no existing "Block Access" CA policy is (or will be) scoped to the Defender for Cloud Apps Session Controls enterprise app.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Connect SaaS apps | Set up API-based app connectors for sanctioned SaaS apps to gain visibility/protection/governance. | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps |
| Enable native Defender for Endpoint discovery | Turn on native [[microsoft-defender-for-endpoint-plan-2]] integration for off-network Cloud Discovery. | https://learn.microsoft.com/defender-cloud-apps/editions-cloud-app-security-aad |
| Configure Conditional Access App Control | Allow the "Microsoft Defender for Cloud Apps – Session Controls" enterprise app in CA target resources; author access + session policies. | https://learn.microsoft.com/defender-cloud-apps/session-policy-aad#prerequisites |
| Author session policies | Configure prevent-exfiltration, protect-on-download (label+encrypt via Purview — requires AIP P2 for auto-label), prevent unlabeled upload, block malware, block custom activities. | https://learn.microsoft.com/defender-cloud-apps/proxy-intro-aad |
| Set up OAuth app governance | Enable app governance / OAuth app policies (e.g., revoke on Permission level = High + Community use = Rare). | https://learn.microsoft.com/defender-cloud-apps/policies-cloud-discovery#detect-risky-oauth-apps |
| Enable SSPM & multi-cloud posture | Review SSPM recommendations (feeds Secure Score); enable Azure/AWS/GCP security configuration assessment. | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps |
| Wire SIEM connector | Forward cross-SaaS alerts and activity logs to the SIEM. | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps |

## Downgrade note (Defender for Cloud Apps → Cloud App Discovery, e.g., E5 → E3)

Read in reverse this drops back to the **Discovery-only baseline**: app governance, OAuth governance/revocation, Conditional Access App Control (access + session policies), cross-SaaS DLP and Purview integration, cross-SaaS threat/anomaly detection, SIEM connector, SSPM, multi-cloud (AWS/GCP) posture, and full SaaS app connectors are all **removed**. The catalog, risk scoring (90+ factors), usage analytics, custom Cloud Discovery policies, and log upload remain. Any session/access enforcement and OAuth revocation workflows must be retired before the move — and note the user-facing impact (session controls disappear) flagged in delta-user-impact.md.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| CA App Control requires Entra ID P1 per user; automatic client-side labeling requires AIP P2 per user | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-cloud-apps | 2026-06-19 |
| Session-controls enterprise app must be allowed in CA; "Block Access" scoped to it breaks protected apps | https://learn.microsoft.com/defender-cloud-apps/session-policy-aad#prerequisites | 2026-06-19 |
| Discovery subset capabilities vs full product; native Defender for Endpoint integration is full-product | https://learn.microsoft.com/defender-cloud-apps/editions-cloud-app-security-aad | 2026-06-19 |
| Session-policy activities (protect-on-download, prevent unlabeled upload, block malware, block custom activities) | https://learn.microsoft.com/defender-cloud-apps/proxy-intro-aad | 2026-06-19 |
| OAuth app governance / revoke | https://learn.microsoft.com/defender-cloud-apps/policies-cloud-discovery#detect-risky-oauth-apps | 2026-06-19 |
| App connectors, SSPM (feeds Secure Score), overview | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
