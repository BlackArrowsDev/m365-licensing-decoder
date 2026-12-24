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

# Admin impact: Defender for Business → MDE Plan 2 (Business Premium → E5, or Business Premium + Defender Suite add-on)

The administrative weight of this delta is **net-new capability to enable and operate at full grade**, plus one **re-platforming task** carried from the DfB → MDE P1 building block. The DfB-grade detection/response baseline keeps working; the genuinely P2-only features (live response, advanced hunting, sandbox, managed hunting, Secure Score for devices) must be configured and staffed before they deliver value, and the DfB-unique simplified Windows firewall/AV configuration must be re-authored the standard MDE/Intune way.

## Prerequisites / migration blockers (resolve first)

1. **Re-platforming of firewall/AV configuration (carried from DfB → MDE P1).** Defender for Business's **simplified firewall and antivirus configuration for Windows** does not exist in MDE Plan 2. Firewall and AV policy must be reconfigured through the standard Intune / MDE endpoint security policy path. Confirm Intune endpoint security policies (firewall, antivirus, ASR) are authored **before** retiring the DfB simplified config, or devices may drop to default posture at cutover. This is the one hard task that applies even though the move is an upgrade.
2. **Device onboarding is required before any protection or EDR telemetry applies.** A device must be onboarded to Defender for Endpoint (via Intune, Group Policy, or another supported method). Confirm onboarding-method continuity across the transition so coverage is not interrupted. Hard prerequisite for both the retained baseline and the P2-only EDR capabilities.
3. **Net-new P2-only features must be configured post-licensing — the license alone does not turn them on.** EDR policies are created in the **Microsoft Intune admin center**; AIR is configured in the **Microsoft Defender portal**. Live response, advanced hunting, and sandbox become available but require SOC enablement and staffing. Until configured, the upgrade delivers no incremental EDR/AIR/hunting benefit beyond DfB's existing optimized posture.
4. **Microsoft Threat Experts / Defender Experts for Hunting is a managed service tied to Defender XDR-suite entitlements** (M365 E5/A5, M365 E3 + Defender Suite, M365 E3 + EMS E5, A3 + Defender Suite EDU per the service description). Confirm enrollment scope before relying on managed hunting — it is not an automatic on-switch from the SKU alone. For the **Business Premium + Defender Suite add-on** path, confirm the add-on's suite entitlement covers the managed-hunting service in scope.
5. **Defender Vulnerability Management premium capabilities are NOT in base MDE Plan 2.** Browser-extension/certificate/firmware-hardware inventory, baseline assessment, and blocking vulnerable apps require the **Defender Vulnerability Management add-on** (`TVM_Premium_Add_on`) or the standalone SKU — a purchasing gate beyond the core vulnerability management gained here. Do not promise premium DVM as part of this endpoint upgrade.
6. **Server protection is a separate license on both plans.** Windows/Linux server OSEs require per-OSE Microsoft Defender for Endpoint for Servers / Defender for Servers. This upgrade does not extend coverage to servers. Note the DfB-side servers add-on (≤ 60 servers, orgs ≤ 300 users) does not carry to an E5 move automatically; re-license servers under the destination model.

## Reports to run before the transition

- **Current Defender for Business onboarding inventory** — confirm which devices are onboarded so full-grade EDR telemetry and the P2-only capabilities begin immediately; un-onboarded devices gain nothing.
- **Endpoint policy inventory (DfB simplified config)** — document current firewall/AV settings so equivalent Intune/MDE endpoint security policies can be authored before cutover (the re-platforming task in Prerequisite 1).
- **Existing ASR / firewall / AV policy** — baseline so EDR policy authoring layers cleanly on top.
- **RBAC / Unified RBAC role assignments** — confirm SOC analysts will have the portal access needed to operate full EDR, advanced hunting, and live response after cutover.
- **Existing DfB EDR / AIR / vuln-management usage** — capture current optimized-tier activity so the team can size the operational step-up to full-grade P2 capabilities (more telemetry, more tunable automation, live response, hunting).

## Configuration steps after the transition (re-platform, then enable P2 capabilities)

| Step | Action | Source |
|---|---|---|
| Re-author firewall/AV policy | Replace DfB simplified Windows firewall/AV config with Intune endpoint security policies (firewall, antivirus, ASR) before retiring the DfB config. | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 |
| Configure EDR policy | Create EDR policies in the Microsoft Intune admin center (now full-grade, non-"optimized"). | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint |
| Configure AIR | Set automated investigation & remediation in the Microsoft Defender portal (automation level per device group). | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint |
| Stand up full vulnerability management | Confirm Microsoft Defender Vulnerability Management (core) at full grade — software inventory, weaknesses, recommendations; track Microsoft Secure Score for devices (net-new). | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint |
| Enable advanced hunting, live response, sandbox | Validate advanced hunting (30-day query window), live response, and sandbox deep analysis are available to the SOC; build/import custom detections. These are net-new vs. DfB. | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention |
| Confirm data retention | Verify 180-day device data retention is in effect across the portal (net-new vs. DfB). | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention |
| Confirm managed hunting enrollment | If relying on Microsoft Threat Experts / Defender Experts for Hunting, confirm the entitlement and enrollment scope (E5 or the Business Premium + Defender Suite add-on). | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-experts-for-hunting |
| Confirm reporting continuity | No reconciliation needed — the monthly security summary carries over to MDE Plan 2 (Reports > Endpoints > Monthly Security Summary) and is enhanced; advanced hunting and full Secure Score for devices add to it. (Monthly-summary question resolved 2026-06-24.) | https://learn.microsoft.com/defender-endpoint/threat-protection-reports |
| Plan Enterprise IoT coverage (if needed) | MDE P2 base gives IoT discovery + threat detection. For full IoT vulnerability management + recommendations, enable Enterprise IoT — bundled in E5 (5 devices per user license) or via the per-device Enterprise IoT add-on on the BP + Defender Suite / standalone path. | https://learn.microsoft.com/defender-xdr/protect-against-iot-ot-threats#enterprise-iot-device-protection-in-defender-for-endpoint-and-defender-xdr |

## Reachability note

- **Business Premium → E5** crosses the Business → Enterprise family boundary and also lifts the ≤ 300-seat cap (see `research/deltas/families/business--enterprise/`).
- **Business Premium → Business Premium + Microsoft Defender Suite for Business Premium add-on** stays in the Business family, ≤ 300 users, and layers MDE Plan 2 (plus broader Defender suite) onto the existing base. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`. The endpoint-workload configuration work above is identical for both paths.

## Reverse direction (MDE Plan 2 → Defender for Business)

Read in reverse this is a **security-posture regression at the P2-only tier plus a partial regrade of the DfB-class features**: live response, advanced hunting, sandbox, managed hunting, Microsoft Secure Score for devices, and 180-day device data retention plus the 30-day advanced-hunting window are **removed** entirely, and full-grade EDR/AIR/attack-disruption/threat-analytics/vuln-management drop back to DfB's "optimized" SMB tier. The reverse direction does, however, **regain** the DfB-unique simplified Windows firewall/AV config and imposes the ≤ 300-user Defender for Business ceiling. Uncommon in practice; the artifact serves it for completeness.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Defender for Business includes MDE P1 + P2-class features (EDR optimized, AIR, attack disruption, core vuln mgmt, threat analytics optimized, monthly summary, simplified Windows firewall/AV config); the simplified Windows firewall/AV config exists in neither MDE P1 nor P2 | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |
| EDR policies configured in Intune admin center; AIR configured in the Microsoft Defender portal; standard MDE/Intune endpoint security policy path replaces simplified config | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint | 2026-06-19 |
| Device onboarding required before protection applies | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| Data retention 180 days; advanced hunting 30-day query window; premium DVM inventory not in base MDE P2 | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention | 2026-06-19 |
| Defender Experts for Hunting tied to Defender XDR-suite entitlements (E5/A5, E3+Defender Suite, E3+EMS E5, A3+Defender Suite EDU) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-experts-for-hunting | 2026-06-19 |
| MDE P2 = M365 E5 endpoint tier; Business Premium = Defender for Business | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| Microsoft Defender Suite for Business Premium add-on (adds MDE Plan 2 to Business Premium, ≤ 300 users) | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/add-defender-suite-business-premium | 2026-06-24 |

*Created 2026-06-24 — validated 2026-06-24 (maintainer sign-off). Re-verify after 2026-12-23.*
