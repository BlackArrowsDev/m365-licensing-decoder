---
delta_type: plan
workload: Device & app management
from_key: intune-plan-1
to_key: intune-plan-2
to_sku: (composite — see research/plans/microsoft-intune-plan-2.md)
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
---

# Admin impact: Microsoft Intune Plan 1 → Microsoft Intune Plan 2

## Prerequisites / migration blockers (resolve first)

1. **Inherited Plan 1 blocker — Conditional Access on device compliance requires Entra ID P1/P2 per affected user.** Plan 2 does not change this; every in-scope user acting under compliance-based CA must hold Entra ID P1 or P2. See [[prerequisite-patterns]] and the `entra-id-free--entra-id-p1` delta.
2. **Remote Help — device and platform gate.** Enrolled devices must be **Entra-registered**; the platform must be supported. **Not available on GCC High / DoD.** In Plan 2 the helper/sharer licensing is included (no separate Remote Help add-on needed).
3. **Advanced Analytics — configuration + device gate.** Endpoint analytics must be enabled and configured; Windows devices must be **Intune-managed or co-managed and Entra joined or hybrid joined**. **Device query and Resource performance are unavailable in DoD.**
4. **Per-user/device Intune license** still required for every managed endpoint (admins may administer unlicensed).

## Reports to run before the transition

- **Current Intune Plan 1 estate** — enrolled devices, platforms, existing compliance/configuration policies (these carry forward; Plan 2 is additive, not a re-enrollment).
- **Entra ID P1/P2 coverage** — validate the inherited CA-on-compliance prerequisite for any affected users.
- **Entra join state of Windows devices** — Advanced Analytics requires Entra joined / hybrid joined; registered-only devices will not surface full analytics.
- **Sovereign-cloud check** — flag any GCC High / DoD scope (Remote Help unavailable; Advanced Analytics feature gaps).

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Remote Help | Enable Remote Help in the tenant; assign RBAC roles for helpers; confirm Entra-registration of target devices. | https://learn.microsoft.com/intune/remote-help/remote-help |
| Advanced Analytics | Enable endpoint analytics; confirm device query / resource performance prerequisites; onboard devices. | https://learn.microsoft.com/intune/advanced-analytics/ |
| Tunnel for MAM | Deploy the Microsoft Tunnel gateway; configure MAM-based Tunnel for unenrolled Android/iOS. | https://learn.microsoft.com/intune/intune-service/protect/microsoft-tunnel-overview |
| FOTA | Configure firmware-over-the-air update policies for supported Android devices. | https://learn.microsoft.com/intune/fundamentals/advanced-capabilities |
| Specialty devices | Enroll and manage AR/VR, smart-screen, and meeting-room devices as applicable. | https://learn.microsoft.com/intune/fundamentals/advanced-capabilities |

## Citations

Claims derive from [[microsoft-intune-plan-2]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Plan 2 is additive to Plan 1 ("advanced endpoint management capabilities, including Remote Help and Advanced Analytics") | https://learn.microsoft.com/intune/fundamentals/licensing | 2026-07-09 |
| Capability × plan matrix (Plan 2 column = Tunnel-for-MAM, FOTA, specialty devices) | https://learn.microsoft.com/intune/fundamentals/advanced-capabilities | 2026-07-09 |
| Remote Help prerequisites (per-user license folded into Plan 2, supported platform, Entra registration; GCC High/DoD exclusion) | https://learn.microsoft.com/intune/remote-help/plan | 2026-07-09 |
| Advanced Analytics prerequisites (endpoint analytics config; Entra joined/hybrid; DoD feature exclusions) | https://learn.microsoft.com/intune/advanced-analytics/#prerequisites | 2026-07-09 |
| July 2026 redistribution places Plan 2 in M365 E3 | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-07-09 |
