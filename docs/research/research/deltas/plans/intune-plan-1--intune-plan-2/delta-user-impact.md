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
severity_scale: transparent | disruptive | destructive
---

# User impact: Microsoft Intune Plan 1 → Microsoft Intune Plan 2

Intune Plan 2 capabilities are predominantly admin-facing. Only **Remote Help** has a direct, routine user surface. Severity is stated for the **removal** direction (Plan 2 → Plan 1).

| User-facing change | Gain (P1 → P2) | Removal (P2 → P1) | Severity (on removal) |
|---|---|---|---|
| **Remote Help** | A support technician can start an attended remote-assistance session (view or, with consent, take control) to resolve issues on the user's device. | Attended Remote Help sessions are no longer available; support reverts to other tooling. | **disruptive** (support experience only; no data effect) |
| **Advanced Analytics** | None direct. May surface indirectly as faster proactive remediation (battery/anomaly insights). | None direct. | **transparent** |
| **Tunnel for MAM** | On an unenrolled (BYOD) phone, the user can reach on-prem resources through managed apps without full enrollment. | That MAM-only path to on-prem resources is removed; access requires enrollment or another method. | **disruptive** (BYOD access path removed) |
| **FOTA / specialty-device management** | None direct (firmware updates apply without user action). | None direct. | **transparent** |

## Destructive-risk note

- **None inherent.** This delta adds capabilities; no capability here erases user data on gain. On removal, no automatic data destruction occurs — Tunnel-for-MAM removal and Remote Help removal are access/support regressions, not data loss.

## Notes for the classifier

- Treat this delta as **admin-facing capability gain** with two BYOD/support user surfaces (Remote Help, Tunnel-for-MAM).
- **Attribution flag:** if the RH/AA attribution conflict resolves against Plan 2 (see delta-summary.md), the Remote Help and Advanced Analytics rows move to the Suite-only (E5) capability deltas, and this delta's user-facing surface shrinks to Tunnel-for-MAM only.
- Post-2026-07-01 this delta is the Intune component of **Business Premium → M365 E3**; combine with the E5-only capability deltas for **→ E5**.
