---
delta_type: plan
workload: Endpoint security
from_key: defender-for-business
from_sku: MDE_SMB
to_key: defender-for-endpoint-plan-1
to_sku: MDE_LITE
direction: downgrade
source_plan_files:
  - research/plans/microsoft-defender-for-business.md
  - research/plans/microsoft-defender-for-endpoint-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: Microsoft Defender for Business → Microsoft Defender for Endpoint Plan 1

**What this is:** the endpoint-security diff between two **present, full** endpoint plans — Defender for Business (`MDE_SMB`, in Microsoft 365 Business Premium) and Defender for Endpoint Plan 1 (`MDE_LITE`, in Microsoft 365 E3 / A3 / G3). Neither is `none`; both deliver endpoint protection. This is **the project's headline downgrade trap**: the workload modeled here goes *down* in capability even though the destination bundle (E3) sits higher on the price/positioning ladder than the source (Business Premium).

This is the reusable building block the app joins to whenever a bundle pair has `defender-for-business` on one side and `defender-for-endpoint-plan-1` on the other — most importantly **Business Premium → E3**. Feature definitions are not restated — see [[microsoft-defender-for-business]] and [[microsoft-defender-for-endpoint-plan-1]].

## Why this is a downgrade (the superset relationship)

Defender for Business **contains** all of MDE Plan 1's capabilities **plus** several MDE Plan 2-class features. MDE Plan 1 is therefore a **strict subset** of Defender for Business. Moving Defender for Business → MDE Plan 1 (Business Premium → E3) removes the P2-class features and adds nothing. The clean endpoint upgrade that regains and exceeds them is **E5 (MDE Plan 2)** — tracked separately in `defender-for-business--defender-for-endpoint-plan-2` and `defender-for-endpoint-plan-1--plan-2`.

## Capabilities LOST (Defender for Business → MDE Plan 1)

| Capability lost | Classification | Notes |
|---|---|---|
| **Endpoint detection & response (EDR)** | admin-facing | DfB has EDR ("optimized"); MDE P1 has **no EDR** at all. The single highest-impact loss. |
| **Automated investigation and remediation (AIR)** | admin-facing | MDE P1 response is **manual only** (scan, isolate device, file indicators). No automated investigation/remediation. |
| **Automatic attack disruption** | admin-facing | Lost entirely. |
| **Threat & vulnerability management (core)** — software inventory, weaknesses, secure score, recommendations, Intune remediation | admin-facing | MDE P1 has no vulnerability management. |
| **Threat analytics** | admin-facing | DfB has threat analytics ("optimized"); not in MDE P1. |
| **Monthly security summary reporting** | admin-facing | Lost. |
| **Simplified firewall & antivirus configuration for Windows** | admin-facing | DfB-unique convenience; in **neither** MDE P1 nor P2. Post-move, firewall/AV must be configured the standard MDE/Intune way (more manual). |

## Capabilities RETAINED (present in both — NOT part of this loss)

Next-generation protection (Microsoft Defender Antivirus, behavior-based/cloud-delivered/ML); attack surface reduction (ASR rules, controlled folder access, device control, web protection, network protection, network firewall, application control); web content filtering (user-visible block pages); manual response actions (run AV scan, isolate device, file block/allow indicators); centralized management (Microsoft Defender portal, RBAC/Unified RBAC, reporting, Intune integration, APIs); cross-platform coverage (Windows, macOS, iOS/iPadOS, Android). These persist unchanged and are not a delta.

## Capabilities GAINED (Defender for Business → MDE Plan 1)

**None on the endpoint capability dimension.** MDE Plan 1 is a subset of Defender for Business, so there is no offsetting capability gain. The only structural difference in E3's favor is **scale** — Defender for Business is capped at **≤ 300 users** (Business family), while MDE Plan 1 has no such ceiling. That seat-scale change is the **family-boundary** matter, captured in `research/deltas/families/business--enterprise/` (300-seat cap removal), **not** an endpoint capability gain here. Do not double-count it.

## Server support (parallel exclusion — not a delta driver)

Neither plan includes server protection in its base entitlement. Defender for Business uses the **Defender for Business servers** add-on ($3/server, ≤ 60 servers, orgs ≤ 300 users); MDE Plan 1 server OSEs require **MDE for Servers / Defender for Servers**. Server posture is an add-on on both sides, so it is not part of this client-endpoint delta.

## Reverse direction (MDE Plan 1 → Defender for Business, e.g., E3 → Business Premium)

The same building block read in reverse is a capability **gain** (EDR, AIR, attack disruption, core vuln management, threat analytics, monthly reporting, simplified Windows firewall/AV config) **but** imposes the ≤ 300-user Defender for Business ceiling. Rare in practice (downgrading bundle family), but the artifact serves both directions.

## Not affected by this delta (define the upward boundary)

MDE Plan 2 gains over **both** plans — six months data retention + 30-day advanced hunting, Microsoft Threat Experts / Defender Experts (managed hunting), full (non-"optimized") EDR / threat analytics / vulnerability management, sandbox deep analysis, live response, Microsoft Secure Score for devices — are not in either DfB or MDE P1. Those belong to `defender-for-endpoint-plan-1--plan-2` (E3→E5) and `defender-for-business--defender-for-endpoint-plan-2` (Business Premium→E5). See [[microsoft-defender-for-endpoint-plan-2]].

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary cross-plan source:

| Claim | Source | Accessed |
|---|---|---|
| Defender for Business = MDE P1 features + P2-class (EDR optimized, AIR, attack disruption, core vuln mgmt, threat analytics optimized, monthly summary, simplified Windows firewall/AV config); MDE P1 lacks all of these | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |
| MDE P1 = next-gen protection + ASR + manual response + centralized management (no EDR/AIR/vuln mgmt/threat analytics); P2 adds those | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| MDE P1 in M365 E3/A3/G3; Business Premium carries Defender for Business; MDE P2 in M365 E5/A5/G5 | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| Defender for Business ≤ 300-user ceiling; above 300 use MDE P1/P2 | https://learn.microsoft.com/defender-business/mdb-faq | 2026-06-15 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
