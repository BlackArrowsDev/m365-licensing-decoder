---
delta_type: plan
workload: Endpoint security (EDR/EPP)
from_key: defender-for-business
from_sku: MDE_SMB
to_key: defender-for-endpoint-plan-2
to_sku: WINDEFATP
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-business.md
  - research/plans/microsoft-defender-for-endpoint-plan-2.md
created: 2026-06-24
status: validated
validated_by: maintainer (sign-off 2026-06-24)
validated: 2026-06-24
reverify_after: 2026-12-23
---

# Delta: Microsoft Defender for Business → Microsoft Defender for Endpoint Plan 2

**What this is:** the endpoint-security diff between two **present, full** endpoint plans — Defender for Business (`MDE_SMB`, in Microsoft 365 Business Premium) and Defender for Endpoint Plan 2 (`WINDEFATP`, in Microsoft 365 E5 / A5 / G5 and in the Microsoft Defender Suite for Business Premium add-on). Both plans are present; this is a **clean endpoint upgrade**. Feature definitions are not restated — see [[microsoft-defender-for-business]] and [[microsoft-defender-for-endpoint-plan-2]].

This is a **derived** delta: it is the composition of two already-validated building blocks plus one known carried loss:

- **Defender for Business → MDE Plan 1** ([[../defender-for-business--defender-for-endpoint-plan-1/delta-summary]]) — establishes that MDE Plan 1 is a strict *subset* of Defender for Business, and identifies the DfB-unique simplified Windows firewall/AV configuration that no MDE tier provides.
- **MDE Plan 1 → MDE Plan 2** ([[../defender-for-endpoint-plan-1--defender-for-endpoint-plan-2/delta-summary]]) — establishes the full P2-tier detection/response, posture, hunting, and managed-hunting capabilities layered on top of P1.

The gained-capability list below is the **merge** of (the P2-class features DfB already had, now matched) and (the P2-only features beyond DfB), de-duplicated into one coherent list. Net: every P2-class capability that DfB delivered in "optimized"/SMB form is regained at full (non-optimized) MDE Plan 2 grade, and the genuinely P2-only capabilities (live response, advanced hunting, sandbox, managed hunting, Secure Score for devices, 180-day retention) are added on top.

## Reachable two ways

This transition is reachable by two distinct bundle moves, both modeled by this same artifact:

1. **Microsoft 365 Business Premium → Microsoft 365 E5** — crosses the Business → Enterprise family boundary (also lifts the ≤ 300-seat cap; see `research/deltas/families/business--enterprise/`).
2. **Microsoft 365 Business Premium → Business Premium + Microsoft Defender Suite for Business Premium add-on** — stays in the Business family, **≤ 300 users**, and adds MDE Plan 2 (plus the broader Defender suite) on top of the existing Business Premium base. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`.

In both cases the endpoint workload moves Defender for Business → MDE Plan 2, which is what this delta captures.

## Why this is an upgrade (the superset relationship)

Defender for Business contains all of MDE Plan 1's capabilities plus several P2-class features in an "optimized"/SMB-tuned form (EDR optimized, AIR, attack disruption, core vulnerability management, threat analytics optimized, monthly security summary). MDE Plan 2 delivers all of those at full grade **and** adds the P2-only capabilities below. MDE Plan 2 is therefore a superset of Defender for Business on the endpoint dimension — the move adds capability and removes nothing except the DfB-unique simplified configuration experience (see Carried loss).

## Capabilities GAINED (Defender for Business → MDE Plan 2)

Merged from both building blocks; the "from DfB-grade" column notes whether DfB already delivered the capability in optimized/SMB form (now matched at full grade) or whether it is genuinely net-new.

| Capability gained | Classification | From DfB baseline |
|---|---|---|
| **Endpoint detection & response (EDR)** — full, non-"optimized" | admin-facing | DfB had EDR ("optimized"); P2 delivers full EDR. Upgraded in grade. |
| **Automated investigation and remediation (AIR)** | admin-facing | DfB had AIR; P2 delivers full AIR. Matched/upgraded. |
| **Automatic attack disruption / autonomous protection** | admin-facing | DfB had attack disruption; P2 delivers full AI-driven containment. Matched/upgraded. |
| **Microsoft Defender Vulnerability Management (core)** — software inventory, weaknesses, risk-based prioritization/remediation, misconfiguration assessment | admin-facing | DfB had core vuln management; P2 delivers full core DVM. Matched/upgraded. |
| **Threat analytics (threat intelligence)** — full, non-"optimized" | admin-facing | DfB had threat analytics ("optimized"); P2 delivers full threat analytics. Upgraded in grade. |
| **Live response** — remote shell to an onboarded device | admin-facing | **Net-new.** Not in DfB. |
| **Advanced hunting** — query-based proactive hunting and custom detections | admin-facing | **Net-new.** Not in DfB. |
| **Sandbox (deep analysis)** — detonation of suspect files | admin-facing | **Net-new.** Not in DfB. |
| **Microsoft Threat Experts / Defender Experts for Hunting** — managed 24/7 hunting | admin-facing | **Net-new.** Tied to Defender XDR-suite entitlements — see delta-admin-impact.md. |
| **Microsoft Secure Score for devices** | admin-facing | Grade-match, not strictly net-new: DfB's core vulnerability management already surfaces a device secure score; MDE P2 delivers full Microsoft Secure Score for devices. |
| **Enterprise IoT security — device discovery + threat detection** | admin-facing | **Net-new** vs DfB (Enterprise IoT requires MDE P2 as the floor; absent in DfB and MDE P1). MDE P2 base provides IoT device **discovery + threat detection** only. Full IoT **vulnerability management + security recommendations** require the **Enterprise IoT add-on** — bundled in M365 E5 (5 EIoT devices per user license), and a separate per-device add-on on the BP + Defender Suite path or standalone MDE P2. (Resolved 2026-06-24; supersedes the carried P1-vs-P2 IoT caveat.) |

## Limits / thresholds (exact values — these are features)

- **Six months (180 days) of device data retention.** MDE Plan 2 data is retained for **180 days**, visible across the Defender portal; kept and available while the license is under grace period or suspended mode; erased no later than **180 days** from contract termination/expiration. Defender for Business has no equivalent 180-day entitlement, so this retention window is a gain.
- **Advanced-hunting query window: 30 days.** Advanced-hunting data is queryable for **30 days**. Net-new — DfB has no advanced hunting.
- **Enterprise IoT coverage on the E5 path: 5 EIoT devices per user license.** M365 E5 bundles Enterprise IoT security at up to **5 enterprise-IoT devices per E5 user license** (e.g., 500 E5 licenses → up to 2,500 EIoT devices). On the BP + Defender Suite path or standalone MDE P2, full IoT VM/recommendations require the per-device Enterprise IoT add-on.

## Capabilities RETAINED (present in both — NOT part of this gain)

Next-generation protection (Microsoft Defender Antivirus, behavior-based/cloud-delivered/ML); attack surface reduction (ASR rules, controlled folder access, device control, web protection, network protection, network firewall, application control); web content filtering (user-visible block pages); manual response actions (run AV scan, isolate device, file block/allow indicators); **monthly security summary reporting** (present in both — see note below); centralized management (Microsoft Defender portal, RBAC/Unified RBAC, reporting, Intune integration, APIs); cross-platform coverage (Windows, macOS, iOS/iPadOS, Android). These persist unchanged and are not a delta.

## Capability LOST (carried from DfB → MDE P1)

| Capability lost | Classification | Notes |
|---|---|---|
| **Simplified firewall & antivirus configuration for Windows** | admin-facing | DfB-unique SMB-oriented convenience; in **neither** MDE P1 nor MDE P2. Post-move, firewall/AV must be configured the standard MDE/Intune way (more manual). This is the only capability genuinely lost in the transition. Carried identically from [[../defender-for-business--defender-for-endpoint-plan-1/delta-summary]]. |

Note: **monthly security summary reporting is RETAINED** — present in **both** Defender for Business and MDE Plan 2 (the official DfB-vs-MDE comparison table marks it ✔ for both; ❌ only for MDE P1). MDE Plan 2 exposes it at **Reports > Endpoints > Monthly Security Summary** (Microsoft Secure Score, benchmarking vs similar-size orgs, devices onboarded, protection against phishing/ransomware, web content monitoring, suspicious/malicious activities; PDF export). It is neither a loss nor a degraded surface. (Resolved 2026-06-24 — supersedes the earlier open question.)

## Server support (parallel exclusion — not a delta driver)

Neither plan includes server protection in its base entitlement. Defender for Business uses the **Defender for Business servers** add-on ($3/server, ≤ 60 servers, orgs ≤ 300 users); MDE Plan 2 server OSEs require **Microsoft Defender for Endpoint for Servers** (`MDATP_Server`), a per-OSE license. Server posture is an add-on on both sides, so it is not part of this client-endpoint delta.

## Not affected by this delta (define the upward boundary)

- **Defender Vulnerability Management premium add-on** (`TVM_Premium_Add_on`, service plan `TVM_PREMIUM_1`) — browser-extension inventory, certificate inventory, firmware/hardware inventory, baseline assessment, blocking vulnerable apps. **Not** in base MDE Plan 2; requires the add-on or standalone SKU.
- **Server protection** (Windows/Linux server OSEs) — requires Microsoft Defender for Endpoint for Servers (`MDATP_Server`) on both plans.

See [[microsoft-defender-for-endpoint-plan-2]] §"Features NOT included."

## Resolved during build (2026-06-24)

- **Monthly security summary report — RESOLVED.** MDE Plan 2 retains it (present in both DfB and P2; ❌ only in P1). Not a loss. See the retained-capabilities note above.
- **MDE P1-vs-P2 IoT boundary — RESOLVED.** Enterprise IoT requires MDE P2 as the floor. P2 base = IoT discovery + threat detection; full IoT vulnerability management + recommendations require the Enterprise IoT add-on (bundled in E5 at 5 devices/user; separate add-on otherwise). See the gained-capabilities table and limits section.

## Citations

Derived from the two validated source deltas; underlying Microsoft sources are cited there. Carried forward:

| Claim | Source | Accessed |
|---|---|---|
| Defender for Business = MDE P1 features + P2-class (EDR optimized, AIR, attack disruption, core vuln mgmt, threat analytics optimized, monthly summary, simplified Windows firewall/AV config) | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |
| MDE P2 = all P1 capabilities PLUS full EDR, AIR, threat & vulnerability management, threat intelligence/threat analytics, sandbox (deep analysis), live response, advanced hunting, Microsoft Threat Experts, Microsoft Secure Score for devices | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| Data retention: MDE data retained 180 days; advanced hunting queryable for 30 days; browser-extension/certificate/firmware-hardware inventory NOT in MDE P2 (require DVM add-on/standalone) | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention | 2026-06-19 |
| Defender for Business ≤ 300-user ceiling; MDE P2 in M365 E5/A5/G5; Business Premium carries Defender for Business | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| Microsoft Defender Suite for Business Premium add-on (adds MDE Plan 2 and broader Defender suite to Business Premium, ≤ 300 users) | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/add-defender-suite-business-premium | 2026-06-24 |
| Monthly security summary reporting present in BOTH Defender for Business and MDE Plan 2 (❌ MDE P1); MDE P2 report at Reports > Endpoints > Monthly Security Summary | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint ; https://learn.microsoft.com/defender-endpoint/threat-protection-reports | 2026-06-24 |
| Enterprise IoT: MDE P2 base = IoT discovery + threat detection (VM/recommendations ❌); full IoT VM + recommendations require Enterprise IoT add-on; E5 bundles it at 5 EIoT devices per user license | https://learn.microsoft.com/defender-xdr/protect-against-iot-ot-threats#enterprise-iot-device-protection-in-defender-for-endpoint-and-defender-xdr ; https://learn.microsoft.com/azure/defender-for-iot/organizations/whats-new-archive#november-2023 | 2026-06-24 |

*Created 2026-06-24 — validated 2026-06-24 (maintainer sign-off). Monthly-summary + IoT-boundary questions resolved 2026-06-24. Re-verify after 2026-12-23.*
