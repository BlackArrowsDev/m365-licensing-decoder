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

# Admin impact: MDE Plan 1 → MDE Plan 2 (the endpoint half of E3 → E5)

The administrative weight of this delta is **net-new capability to enable and operate**, not a loss. The P1 baseline keeps working unchanged; the P2-only features (EDR, AIR, vulnerability management, hunting, managed hunting) must be configured and staffed before they deliver value.

## Prerequisites / migration blockers (resolve first)

1. **Device onboarding is required before any protection or EDR telemetry applies (inherited from P1).** A device must be onboarded to Defender for Endpoint (via Intune, Group Policy, or another supported method) before policy or EDR telemetry takes effect. Hard prerequisite — without onboarding, neither the P1 baseline nor the P2 EDR capabilities function.
2. **EDR and AIR must be configured post-licensing — the license alone does not turn them on.** EDR policies are created in the **Microsoft Intune admin center**; AIR is configured in the **Microsoft Defender portal**. These setup steps gate the P2-only value (P1 setup completes without them). Until configured, the upgrade delivers no EDR/AIR benefit.
3. **Microsoft Threat Experts / Defender Experts for Hunting is a managed service tied to Defender XDR-suite entitlements** (M365 E5/A5, M365 E3 + Defender Suite, M365 E3 + EMS E5, A3 + Defender Suite EDU per the service description). Confirm enrollment scope before relying on managed hunting — it is not an automatic on-switch from the SKU alone.
4. **Defender Vulnerability Management premium capabilities are NOT in base MDE Plan 2.** Browser-extension/certificate/firmware-hardware inventory, baseline assessment, and blocking vulnerable apps require the **Defender Vulnerability Management add-on** (`TVM_Premium_Add_on`) or the standalone SKU — a purchasing gate beyond the core vulnerability management gained here. Do not promise premium DVM as part of the E3 → E5 endpoint upgrade.
5. **Server protection is a separate license on both plans.** Windows/Linux server OSEs require per-OSE Microsoft Defender for Endpoint for Servers / Defender for Servers. The P1 → P2 upgrade does not extend coverage to servers.

## Reports to run before the transition

- **Current MDE Plan 1 onboarding inventory** — confirm which devices are onboarded so EDR telemetry begins immediately on the P2 capabilities; un-onboarded devices gain nothing.
- **Existing Intune endpoint security policy inventory** — baseline ASR/firewall/AV policy so EDR policy authoring layers cleanly on top.
- **RBAC / Unified RBAC role assignments** — confirm SOC analysts will have the portal access needed to operate EDR, advanced hunting, and live response after cutover.

## Configuration steps after the transition (enable the P2 capabilities)

| Step | Action | Source |
|---|---|---|
| Configure EDR policy | Create EDR policies in the Microsoft Intune admin center (P2-only setup step; not present in P1 setup). | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint |
| Configure AIR | Set automated investigation & remediation in the Microsoft Defender portal (automation level per device group). | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint |
| Stand up vulnerability management | Enable Microsoft Defender Vulnerability Management (core) — review software inventory, weaknesses, recommendations; track Microsoft Secure Score for devices. | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint |
| Enable advanced hunting & threat analytics | Validate advanced hunting (30-day query window) and threat analytics are available to the SOC; build/import custom detections. | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention |
| Confirm data retention | Verify 180-day device data retention is in effect across the portal. | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention |
| Confirm managed hunting enrollment | If relying on Microsoft Threat Experts / Defender Experts for Hunting, confirm the entitlement and enrollment scope. | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-experts-for-hunting |

## Downgrade note (MDE Plan 2 → MDE Plan 1, e.g., E5 → E3)

Read in reverse this is a **security-posture regression**: EDR, AIR, automatic attack disruption, live response, vulnerability management, Microsoft Secure Score for devices, threat analytics, advanced hunting, sandbox, and managed hunting are all **removed** with no E3-level replacement, and 180-day device data retention plus the 30-day advanced-hunting window are lost. Any SOC runbooks, automated response, secure-score program, or hunting workflows must be retired or re-homed before such a move. The only paths that retain these are E5 (MDE Plan 2) or a standalone MDE Plan 2 user subscription.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| EDR policies configured in Intune admin center; AIR configured in the Microsoft Defender portal — P2-only setup steps (P1 setup completes without them) | https://learn.microsoft.com/defender-endpoint/switch-to-mde-phase-2#step-3-configure-defender-for-endpoint | 2026-06-19 |
| Device onboarding required before protection applies (P1 baseline, inherited by P2) | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| Data retention 180 days; advanced hunting 30-day query window; premium DVM inventory not in base MDE P2 | https://learn.microsoft.com/defender-endpoint/data-storage-privacy#data-retention | 2026-06-19 |
| Defender Experts for Hunting tied to Defender XDR-suite entitlements (E5/A5, E3+Defender Suite, E3+EMS E5, A3+Defender Suite EDU) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-experts-for-hunting | 2026-06-19 |
| MDE P1 = M365 E3 endpoint tier; MDE P2 = M365 E5 | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
