# Microsoft Defender for Endpoint Plan 2

**Exact Microsoft name:** Microsoft Defender for Endpoint Plan 2 — service plan `WINDEFATP` (GUID `871d91ec-ec1a-452b-a83f-bd76c7d770ef`; the licensing reference lists the friendly name as "Microsoft Defender for Endpoint" — this string ID is the P2 entitlement). **Legacy name(s):** "Microsoft Defender ATP" / "Windows Defender ATP" (hence the `WINDEFATP` string), formerly "Microsoft Defender for Endpoint" before the P1/P2 split.
**Type:** Component plan (canonical). Authoritative feature set for Defender for Endpoint Plan 2 wherever it appears (Microsoft 365 E5 / A5 / G5, Windows 10/11 Enterprise E5/A5, Microsoft Defender Suite, and the standalone MDE Plan 2 user subscription).
**Classification reference:** [[feature-classification]] — endpoint security is predominantly admin-facing (detection, investigation, response, posture); user-visible surfaces inherited from P1 (AV prompts, web block pages).

> **Scope notes — the clean endpoint upgrade.**
> 1. **MDE Plan 2 = everything in [[microsoft-defender-for-endpoint-plan-1]] PLUS** EDR, automated investigation & remediation, threat & vulnerability management, threat analytics/intelligence, advanced hunting, sandbox (deep analysis), Microsoft Threat Experts (Defender Experts), six months of data retention, live response, and Microsoft Secure Score for devices. This file documents only those P2 additions; the P1 baseline lives in [[microsoft-defender-for-endpoint-plan-1]].
> 2. **MDE Plan 2 is the clean endpoint upgrade from BOTH lower states** in this project: (a) from M365 E3's [[microsoft-defender-for-endpoint-plan-1]], and (b) from Business Premium's [[microsoft-defender-for-business]] (which has the P2-class features only "optimized" and lacks 6-month retention, advanced hunting, and Threat Experts). Moving to E5 (MDE P2) regains and exceeds the DfB endpoint set.
> 3. **Defender Vulnerability Management premium add-on** capabilities are beyond base MDE P2 (purchasing gate). See Prerequisites.

---

## P1 baseline (defines the downward delta — do NOT re-enumerate)

MDE Plan 2 includes the entire [[microsoft-defender-for-endpoint-plan-1]] capability set: next-generation antivirus/antimalware, attack surface reduction (ASR rules, controlled folder access, device control, web protection, network protection, network firewall, application control), manual response actions, centralized management in the Microsoft Defender portal (RBAC, reporting, Intune integration, APIs), and cross-platform support. The additions below are what Plan 2 layers on top.

---

## Features INCLUDED in Plan 2 (gained over [[microsoft-defender-for-endpoint-plan-1]])

### Detection & response — admin-facing
- **Endpoint detection & response (EDR)** — deep visibility into endpoint activity; detect, investigate, and respond to advanced threats that bypass prevention. (Full EDR, not the "optimized" subset in Defender for Business.)
- **Automated investigation and remediation (AIR)** — automated playbooks investigate alerts and apply remediation without manual intervention, reducing alert volume at scale
- **Live response** — remote shell access to an onboarded device for real-time investigation and response actions
- **Automatic attack disruption / autonomous protection** — AI-driven containment (isolate compromised devices, disable compromised accounts) to stop lateral movement before analyst action

### Threat & vulnerability management — admin-facing
- **Microsoft Defender Vulnerability Management (core)** — risk-based discovery, assessment, prioritization, and remediation of endpoint vulnerabilities and misconfigurations; software inventory; weaknesses
- **Microsoft Secure Score for devices** — dynamic assessment of device security posture with recommended actions

### Threat intelligence & hunting — admin-facing
- **Threat analytics** (threat intelligence) — uses Microsoft's threat-intelligence network to identify attacker tools, techniques, and procedures
- **Advanced hunting** — query-based proactive threat hunting and custom detections. **Advanced hunting data is queryable for 30 days.**
- **Sandbox (deep analysis)** — isolate and analyze potentially malicious files in a secure detonation environment
- **Microsoft Threat Experts / Defender Experts for Hunting** — managed threat-hunting service; 24/7 proactive hunting across endpoints, email, identity, and cloud apps with expert notifications. (Note: in the current service description this managed-hunting service is associated with the broader Defender XDR suite / Defender Suite SKUs; it is the "managed threat hunting service" P2 differentiator in the MDE P1-vs-P2 table.)

### Data retention — admin-facing
- **Six months of device data retention.** Per the MDE data-storage page, Defender for Endpoint data is retained for **180 days**, visible across the portal; data is kept and available while the license is under grace period or suspended mode, and is erased no later than 180 days from contract termination/expiration. Advanced-hunting query access is **30 days**. (The Defender for Business comparison table phrases this as "Six months of data retention" + "30 days advanced hunting" — see source-conflict note below.)

### IoT / device coverage — admin-facing
- **IoT device endpoint security** — the MDE service description lists Defender for Endpoint as AI-powered endpoint security "across Windows, macOS, Linux, Android, iOS and **IoT** devices." IoT device coverage is part of the Defender for Endpoint platform at the P2 tier. (See FLAGGED note below on the precise P1-vs-P2 boundary for IoT.)

---

## Features NOT included (define the delta to add-ons / E5-Security tier)

| Feature | Where it lives | Classification |
|---|---|---|
| **Defender Vulnerability Management premium add-on** capabilities (e.g., browser-extension inventory, certificate inventory, firmware/hardware inventory, baseline assessment, blocking vulnerable apps) | MDE P2 + Defender Vulnerability Management Add-on (`TVM_Premium_Add_on`, service plan `TVM_PREMIUM_1` GUID `36810a13-b903-490a-aa45-afbeb7540832`), or standalone Defender Vulnerability Management | admin-facing |
| Server protection (Windows/Linux server OSEs) | Microsoft Defender for Endpoint for Servers (`MDATP_Server`) — per-OSE license | admin-facing |

> Note: the MDE data-storage page explicitly marks browser-extension, certificate, and firmware/hardware inventory as **not** included in MDE Plan 2 — those require the Defender Vulnerability Management add-on or standalone.

---

## Prerequisites / migration blockers

- **Device onboarding required** before any protection or EDR telemetry applies (inherited from P1).
- **EDR and AIR are configured post-licensing** — EDR policies are created in the Intune admin center; AIR is configured in the Microsoft Defender portal. These are setup steps that gate the P2-only value (P1 setup completes without them).
- **Server protection is a separate license** (per-OSE Defender for Endpoint for Servers / Defender for Servers Plan 1/2). Not part of base MDE P2.
- **Defender Vulnerability Management premium capabilities require the add-on** (`TVM_Premium_Add_on`) — purchasing gate beyond base P2 core vulnerability management.
- **Microsoft Threat Experts / Defender Experts for Hunting** is a managed service tied to Defender XDR-suite entitlements (M365 E5/A5, M365 E3 + Defender Suite, M365 E3 + EMS E5, A3 + Defender Suite EDU per the service description) — confirm enrollment scope before relying on it.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| MDE P2 = all P1 capabilities PLUS EDR, automated investigation & remediation, threat & vulnerability management, threat intelligence (threat analytics), sandbox (deep analysis), Microsoft Threat Experts; available standalone and in Windows 10/11 Enterprise E5/A5, M365 E5/A5/G5, Microsoft Defender Suite | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| MDE P1 vs P2 table: EDR, AIR, threat & vulnerability management, advanced threat hunting, threat intelligence, sandboxing, managed threat hunting service, Microsoft Secure Score for devices = P2 only (❌ in P1) | https://learn.microsoft.com/microsoft-365/education/guide/3-standard/security/standard-security-threat-protection#microsoft-defender-for-endpoint-plan-1-and-plan-2 | 2026-06-19 |
| Data retention: MDE data retained 180 days, visible across the portal; kept during grace/suspended; erased no later than 180 days from termination; advanced hunting queryable for 30 days. Browser-extension/certificate/firmware-hardware inventory NOT in MDE P2 (require DVM add-on/standalone) | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention | 2026-06-19 |
| MDE P2 autonomous protection (automatic attack disruption, predictive shielding), EDR, vulnerability management, AIR, threat hunting capabilities on Windows | https://learn.microsoft.com/defender-endpoint/microsoft-defender-endpoint-windows | 2026-06-19 |
| Defender Experts for Hunting = managed 24/7 threat-hunting across endpoints/email/identity/cloud apps; feature availability across M365 E5/A5, E3+Defender Suite, E3+EMS E5, A3+Defender Suite EDU | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-experts-for-hunting | 2026-06-19 |
| Threat protection for Zero Trust: core Defender Vulnerability Management, ASR, next-gen protection, EDR + advanced hunting, AIR, Microsoft Secure Score for Devices, Microsoft Threat Experts (P2 stack) | https://learn.microsoft.com/defender-endpoint/zero-trust-with-microsoft-defender-endpoint#threat-protection-for-zero-trust | 2026-06-19 |
| EDR policies configured in Intune admin center; AIR configured in Microsoft Defender portal — P2-only setup steps (P1 setup completes without them) | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint | 2026-06-19 |
| Service plan `WINDEFATP` (GUID `871d91ec-ec1a-452b-a83f-bd76c7d770ef`); Defender Vulnerability Management Add-on `TVM_Premium_Add_on` / service plan `TVM_PREMIUM_1` (`36810a13-b903-490a-aa45-afbeb7540832`); Defender for Endpoint Server `MDATP_Server` | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
