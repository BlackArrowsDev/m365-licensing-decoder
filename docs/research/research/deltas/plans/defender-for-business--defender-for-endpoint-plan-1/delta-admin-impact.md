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

# Admin impact: Defender for Business → MDE Plan 1 (the Business Premium → E3 endpoint downgrade)

The administrative weight of this delta is a **security-posture regression**, not a configuration task. The destination (E3 / MDE Plan 1) cannot be configured to recover the lost capabilities — they require a higher SKU.

## Prerequisites / migration blockers (resolve first)

1. **There is no in-E3 mitigation for the lost capabilities — this is a hard regression blocker.** EDR, automated investigation & remediation (AIR), automatic attack disruption, threat & vulnerability management, and threat analytics are **not present in MDE Plan 1** and cannot be enabled within E3 at any configuration. If the organization depends on any of these (active EDR/incident investigation, automated remediation, vulnerability/secure-score program, threat analytics), moving Business Premium → E3 **removes** them with no E3-level replacement. The only paths that retain them: **Microsoft 365 E5** (MDE Plan 2) or adding the **standalone MDE Plan 2** user subscription on top of E3. Treat "E3 is a higher bundle, so security is at least as good" as **false** — it is the project's canonical superset fallacy.
2. **EDR / incident / vulnerability data stops being collected at cutover.** Once devices are on MDE Plan 1, no new EDR telemetry, AIR action history, threat-analytics, or vulnerability-management data is generated. Any operational dependency (SOC runbooks, automated response, secure-score tracking, monthly security summaries) must be retired or re-homed before the move.
3. **Re-platforming of firewall/AV configuration.** Defender for Business's **simplified firewall and antivirus configuration for Windows** does not exist in MDE Plan 1 (or P2). Firewall and AV policy must be reconfigured through the standard Intune / MDE security policy path. Confirm Intune endpoint security policies are authored before retiring the DfB simplified config, or devices may drop to default posture.
4. **Device onboarding remains a prerequisite for any protection.** MDE Plan 1 protection applies only to onboarded devices. Confirm onboarding method (Intune/GPO) continuity across the transition so coverage is not interrupted.

## Reports to run before the transition

- **Defender portal incidents & alerts (EDR usage)** — quantify reliance on EDR/AIR. If incidents are actively investigated/auto-remediated, the loss is operationally significant.
- **Vulnerability management / Microsoft Secure Score for devices** — export current software inventory, weaknesses, and secure-score baseline; this program ends on MDE Plan 1.
- **AIR action history (Action center)** — capture automated-remediation volume to size the manual-response workload that replaces it.
- **Threat analytics consumption & monthly security summaries** — note any reporting cadence that stakeholders rely on; it will stop.
- **Endpoint policy inventory (DfB simplified config)** — document current firewall/AV settings so equivalent Intune/MDE policies can be authored before cutover.
- **Historical EDR/hunting data export** — DfB data retention is limited; export anything needed for compliance/forensics before losing access.

## Configuration steps after the transition (MDE Plan 1 baseline)

| Step | Action | Source |
|---|---|---|
| Re-author firewall/AV policy | Replace DfB simplified Windows firewall/AV config with Intune endpoint security policies (firewall, antivirus, ASR). | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 |
| Confirm retained capabilities | Validate next-gen protection, ASR rules, controlled folder access, device control, web/network protection, network firewall, application control, web content filtering remain configured. | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 |
| Establish manual-response runbook | MDE P1 response is manual (AV scan, isolate device, file indicators). Document the manual IR process replacing AIR/attack-disruption. | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 |
| Decide on E5/MDE P2 add-on | If EDR/AIR/vuln management are required, plan E5 or standalone MDE Plan 2 rather than accepting the regression. | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint |

## Reverse direction (MDE Plan 1 → Defender for Business)

Gains EDR/AIR/attack disruption/core vuln management/threat analytics/monthly reporting and the simplified Windows firewall/AV config, but imposes the **≤ 300-user** Defender for Business ceiling — not viable above 300 seats. Uncommon (implies a Business-family move); the artifact serves it for completeness.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Defender for Business includes MDE P1 + P2-class features (EDR, AIR, attack disruption, core vuln mgmt, threat analytics, monthly summary, simplified Windows firewall/AV config) | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |
| MDE P1 lacks EDR/AIR/vuln mgmt/threat analytics; response is manual only (scan, isolate, file indicators) | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| MDE P1 = M365 E3 endpoint tier; MDE P2 = M365 E5; Business Premium = Defender for Business | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
