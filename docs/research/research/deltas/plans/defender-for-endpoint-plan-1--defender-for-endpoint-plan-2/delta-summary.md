---
delta_type: plan
workload: Endpoint security
from_key: defender-for-endpoint-plan-1
from_sku: MDE_LITE
to_key: defender-for-endpoint-plan-2
to_sku: WINDEFATP
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-endpoint-plan-1.md
  - research/plans/microsoft-defender-for-endpoint-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: Microsoft Defender for Endpoint Plan 1 → Microsoft Defender for Endpoint Plan 2

**What this is:** the endpoint-security diff between two **present, full** endpoint plans — Defender for Endpoint Plan 1 (`MDE_LITE`, in Microsoft 365 E3 / A3 / G3) and Defender for Endpoint Plan 2 (`WINDEFATP`, in Microsoft 365 E5 / A5 / G5). This is the **endpoint half of the E3 → E5 upgrade**. Both plans are present; MDE Plan 2 is a strict superset of MDE Plan 1 — it includes the entire P1 capability set and layers detection-and-response, vulnerability management, hunting, and managed-hunting capabilities on top.

This is the reusable building block the app joins to whenever a bundle pair has `defender-for-endpoint-plan-1` on one side and `defender-for-endpoint-plan-2` on the other — most importantly **Microsoft 365 E3 → E5**. Feature definitions are not restated — see [[microsoft-defender-for-endpoint-plan-1]] and [[microsoft-defender-for-endpoint-plan-2]].

## Why this is an upgrade (the superset relationship)

MDE Plan 2 **contains** all of MDE Plan 1's capabilities (next-generation protection, attack surface reduction, manual response actions, centralized management, cross-platform support) **plus** the detection/response, posture, and hunting capabilities below. MDE Plan 1 is a **strict subset** of MDE Plan 2. Moving P1 → P2 (E3 → E5) adds capability and removes nothing.

## Capabilities GAINED (MDE Plan 1 → MDE Plan 2)

| Capability gained | Classification | Notes |
|---|---|---|
| **Endpoint detection & response (EDR)** | admin-facing | Full EDR — deep endpoint-activity visibility, detect/investigate/respond to advanced threats that bypass prevention. P1 has **no EDR**. The single highest-impact gain. |
| **Automated investigation and remediation (AIR)** | admin-facing | Automated playbooks investigate alerts and apply remediation without manual intervention. P1 response is **manual only** (AV scan, isolate device, file indicators). |
| **Automatic attack disruption / autonomous protection** | admin-facing | AI-driven containment (isolate compromised devices, disable compromised accounts) to stop lateral movement before analyst action. |
| **Live response** | admin-facing | Remote shell access to an onboarded device for real-time investigation and response. |
| **Microsoft Defender Vulnerability Management (core)** — software inventory, weaknesses, risk-based prioritization/remediation, misconfiguration assessment | admin-facing | P1 has no vulnerability management. |
| **Microsoft Secure Score for devices** | admin-facing | Dynamic device-posture assessment with recommended actions. Not in P1. |
| **Threat analytics (threat intelligence)** | admin-facing | Uses Microsoft's threat-intelligence network to identify attacker tools, techniques, procedures. Not in P1. |
| **Advanced hunting** | admin-facing | Query-based proactive hunting and custom detections. |
| **Sandbox (deep analysis)** | admin-facing | Isolate and analyze potentially malicious files in a secure detonation environment. |
| **Microsoft Threat Experts / Defender Experts for Hunting** | admin-facing | Managed 24/7 proactive hunting across endpoints, email, identity, and cloud apps with expert notifications. (Service description ties this to the broader Defender XDR suite — see Prerequisites in delta-admin-impact.md and the P2 plan file's enrollment caveat.) |
| **IoT device endpoint security** | admin-facing | The MDE service description lists IoT device coverage at the P2 tier. (The P2 plan file flags the precise P1-vs-P2 IoT boundary — carried as-is.) |

## Limits / thresholds (exact values — these are features)

- **Six months (180 days) of device data retention.** MDE data is retained for **180 days**, visible across the Defender portal; kept and available while the license is under grace period or suspended mode; erased no later than **180 days** from contract termination/expiration. (P1 has no equivalent retention entitlement.)
- **Advanced-hunting query window: 30 days.** Advanced-hunting data is queryable for **30 days**.

## Capabilities RETAINED (present in both — NOT part of this gain)

Next-generation protection (Microsoft Defender Antivirus, behavior-based/cloud-delivered); attack surface reduction (ASR rules, controlled folder access, device control, web protection, network protection, network firewall, application control); web content filtering (user-visible block pages); manual response actions (run AV scan, isolate device, file block/allow indicators); centralized management (Microsoft Defender portal, RBAC/Unified RBAC, reporting, Intune integration, APIs); cross-platform coverage (Windows, macOS, iOS/iPadOS, Android). These persist unchanged and are not a delta.

## Not affected by this delta (define the upward boundary)

Capabilities **beyond base MDE Plan 2** are not part of this delta:

- **Defender Vulnerability Management premium add-on** (`TVM_Premium_Add_on`, service plan `TVM_PREMIUM_1`) — browser-extension inventory, certificate inventory, firmware/hardware inventory, baseline assessment, blocking vulnerable apps. These are explicitly **not** in base MDE Plan 2; they require the add-on or the standalone Defender Vulnerability Management SKU (purchasing gate).
- **Server protection** (Windows/Linux server OSEs) — requires Microsoft Defender for Endpoint for Servers (`MDATP_Server`), a per-OSE license, on both P1 and P2. Not part of base MDE Plan 2.

See [[microsoft-defender-for-endpoint-plan-2]] §"Features NOT included."

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary cross-plan sources:

| Claim | Source | Accessed |
|---|---|---|
| MDE P2 = all P1 capabilities PLUS EDR, AIR, threat & vulnerability management, threat intelligence/threat analytics, sandbox (deep analysis), Microsoft Threat Experts; P1 lacks all of these | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| MDE P1 vs P2 table: EDR, AIR, threat & vulnerability management, advanced threat hunting, threat intelligence, sandboxing, managed threat hunting service, Microsoft Secure Score for devices = P2 only (❌ in P1) | https://learn.microsoft.com/microsoft-365/education/guide/3-standard/security/standard-security-threat-protection#microsoft-defender-for-endpoint-plan-1-and-plan-2 | 2026-06-19 |
| Data retention: MDE data retained 180 days; advanced hunting queryable for 30 days; browser-extension/certificate/firmware-hardware inventory NOT in MDE P2 (require DVM add-on/standalone) | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention | 2026-06-19 |
| MDE P1 = M365 E3/A3/G3 endpoint tier; MDE P2 = M365 E5/A5/G5 | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
