# Microsoft Defender for Business

**Exact Microsoft name:** Microsoft Defender for Business — service plan `MDE_SMB` (`Intune_Defender` / `MDE_SecurityManagement` is the bundled security-management component).
**Type:** Component plan (canonical). Authoritative feature set for Defender for Business wherever it appears (Microsoft 365 Business Premium, and the standalone Defender for Business SKU for orgs ≤ 300 users). **Not** in Business Basic or Business Standard (those can buy it standalone but do not include it).
**Classification reference:** [[feature-classification]] — endpoint security is predominantly admin-facing (policy/config/monitoring); user-facing surfaces are web-content-filtering blocks and AV prompts.

> **Scope notes — read before deriving any comparison.**
> 1. **Within the Business family, Defender for Business is a Business Premium addition.** Basic/Standard include no endpoint security beyond Basic Mobility & Security. So a Standard → Premium move gains Defender for Business in full.
> 2. **300-user ceiling.** Defender for Business targets orgs with **up to 300 users** (Business family). Above 300, organizations move to Defender for Endpoint P1/P2.
> 3. **CRITICAL cross-bundle nuance — Business Premium → M365 E3 is an endpoint DOWNGRADE.** Defender for Business includes the features of **Defender for Endpoint Plan 1 PLUS several Plan 2 features** (EDR, automated investigation & remediation, automatic attack disruption, core vulnerability management, threat analytics — "optimized"). **M365 E3 carries only Defender for Endpoint Plan 1**, which lacks those. Therefore moving Business Premium (Defender for Business) → M365 E3 (MDE P1) **loses** EDR, AIR, attack disruption, vulnerability management, threat analytics, and monthly security reporting on the endpoint dimension. A higher-priced bundle is **not** a superset here. The app must classify the endpoint workload independently — do not infer "E3 ≥ Business Premium." Moving to **M365 E5 (MDE P2)** is the clean endpoint upgrade.

---

## Capabilities INCLUDED in Defender for Business

### Prevention — admin-facing (some user-visible)
- Next-generation protection (Microsoft Defender Antivirus: behavior-based, cloud-delivered, ML antimalware)
- Attack surface reduction (ASR rules, controlled folder access, network/exploit protection)
- Firewall protection and rules
- Web content filtering (block site categories — user-visible block pages)
- **Simplified firewall and antivirus configuration for Windows** (a Defender-for-Business-unique convenience; **not** in MDE P1 or P2)

### Detection & response — admin-facing
- Endpoint detection & response (EDR) — *optimized* for SMB
- Automated investigation and remediation (AIR)
- Automatic attack disruption
- Threat analytics — *optimized*
- Monthly security summary reporting

### Posture — admin-facing
- Vulnerability management — *core capabilities* (software inventory, weaknesses, secure score, recommendations, remediation via Intune)

### Platform / management — admin-facing
- Cross-platform: Windows, macOS, iOS/iPadOS, Android
- Centralized management in the Microsoft Defender portal; APIs
- Simplified configuration and device onboarding
- Microsoft 365 Lighthouse (optimized; CSP multitenant) and Defender multitenant management

---

## Features NOT included (define the Defender for Business → Defender for Endpoint Plan 2 / E5 delta)

| Feature | Where it lives | Classification |
|---|---|---|
| **Six months of data retention + 30-day advanced hunting** | MDE Plan 2 (M365 E5) | admin-facing |
| **Microsoft Threat Experts** (managed hunting) | MDE Plan 2 (M365 E5) | admin-facing |
| Full (non-"optimized") EDR, threat analytics, vulnerability management | MDE Plan 2 | admin-facing |
| Microsoft Defender Vulnerability Management **premium add-on** capabilities | Not available to Defender for Business customers; MDE P2 / DVM add-on | admin-facing |

> The E5 endpoint story is Defender for Business → **Defender for Endpoint Plan 2**. The advanced-hunting/data-retention and Threat Experts items are the substantive gains.

---

## Defender for Business vs Defender for Endpoint Plan 1 (because M365 E3 = MDE P1)

Defender for Business **includes everything in MDE P1 plus** these P2-class features that **MDE P1 lacks**: EDR, automated investigation & remediation, automatic attack disruption, core vulnerability management, threat analytics, monthly security summary reporting — plus the DfB-unique simplified Windows firewall/AV configuration. This is the basis of the Business Premium → E3 endpoint downgrade in scope note 3.

---

## Server support (caveat — not included)

- Onboarding **Windows Server or Linux Server requires an extra license**: **Microsoft Defender for Business servers** ($3 per server instance), an add-on to Defender for Business and Business Premium, for orgs ≤ 300 users and up to **60 servers**.
- Above 60 servers, requires Microsoft Defender for Endpoint Server or Microsoft Defender for Servers Plan 1/Plan 2.
- Server protection is therefore **not** part of the base Defender for Business entitlement.

---

## Feature-level prerequisites

- **Entra ID** is used for permissions/device groups and is included with Defender for Business. Conditional Access (to act on device risk/compliance) requires Entra ID P1/P2 — included in Business Premium. See [[microsoft-entra-id-p1]] and [[prerequisite-patterns]].
- **Device onboarding** required before protection applies; integrates with Intune for device management and remediation tasks (Business Premium includes Intune Plan 1 — see [[microsoft-intune-plan-1]]).
- **Server protection** requires the Defender for Business servers add-on (purchasing gate).
- **300-user ceiling:** scenario gate — above 300 users, Defender for Business is not the right SKU.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Defender for Business = MDE P1 features + some P2 features + SMB-unique; full comparison table (AIR, attack disruption, EDR optimized, threat analytics optimized, core vuln mgmt, monthly summary, simplified Windows firewall/AV config; NOT 6-mo retention/advanced hunting, NOT Threat Experts) | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |
| MDE P1 = next-gen protection + ASR (no EDR/AIR/vuln mgmt); MDE P2 adds EDR, AIR, threat & vulnerability management, threat analytics, Threat Experts, 6-mo retention; Business Premium has DfB; ≤300 users | https://learn.microsoft.com/defender-business/mdb-faq | 2026-06-15 |
| MDE P1 in M365 E3/A3/G3; MDE P2 in M365 E5/A5/G5 | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-15 |
| Server support requires add-on (Defender for Business servers, $3/server, up to 60 servers; above 60 use MDE Server/Defender for Servers) | https://learn.microsoft.com/defender-business/mdb-faq#does-defender-for-business-support-servers | 2026-06-15 |
| Defender Vulnerability Management add-on not currently available to Defender for Business customers | https://learn.microsoft.com/defender-vulnerability-management/defender-vulnerability-management-capabilities | 2026-06-15 |
| Capability set: next-gen protection, firewall, web content filtering, ASR, EDR/AIR (trial setup) | https://learn.microsoft.com/defender-business/trial-playbook-defender-business#set-up-your-trial | 2026-06-15 |

*Created 2026-06-15. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-15 (6-month rule).*
