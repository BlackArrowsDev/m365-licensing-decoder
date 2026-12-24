---
delta_type: plan
workload: Device & app management
from_key: none
from_sku: ""
to_key: endpoint-privilege-management
to_sku: (Intune Suite capability — service-plan string confirmed at bundle-composition build)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
---

# Admin impact: (none) → Endpoint Privilege Management

## Prerequisites / migration blockers (resolve first)

1. **EPM entitlement.** EPM is an **Intune Suite** capability (present in E5) or a standalone add-on. Every device/user in EPM scope must be licensed for the capability; EPM policies do not apply to unlicensed endpoints. See [[microsoft-intune-plan-2]].
2. **Intune enrollment + supported Windows.** Target devices must be **enrolled in Intune** and running a **supported Windows** version before EPM policy applies. Re-confirm the current supported-platform matrix (and any macOS coverage) at build — not asserted here.
3. **Inherited Intune prerequisite — per-user/device Intune license.** Every managed endpoint still requires a per-user/device Intune license (admins may administer unlicensed). See [[microsoft-intune-plan-2]].
4. **Inherited Conditional Access prerequisite — Entra ID P1/P2.** Where Conditional Access on device compliance is in force, each in-scope user must hold **Entra ID P1 or P2**. This is a hard blocker for compliance-gated scenarios, not a note. See [[prerequisite-patterns]] and the `entra-id-free--entra-id-p1` delta.

## Reports to run before the transition

- **Local-admin inventory.** Enumerate which users currently hold local administrator rights on their devices — EPM's value is de-privileging these users to standard-user with rule-based elevation; you cannot scope elevation rules without knowing the current admin footprint.
- **Admin-required application inventory.** Identify apps, installers, and scripts that today require elevation, so elevation rules can be authored before users are de-privileged (avoid a productivity gap).
- **Intune enrollment + Windows-version coverage.** Confirm target devices are enrolled and on a supported Windows version; EPM will not apply to non-enrolled or unsupported endpoints.
- **Entra ID P1/P2 coverage.** Validate the inherited CA-on-compliance prerequisite for any users in EPM scope.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Confirm entitlement | Verify the Intune Suite / EPM capability is assigned to in-scope users/devices before authoring policy. | https://learn.microsoft.com/intune/epm/overview |
| Plan the rollout | Review the EPM plan-and-prepare guidance; scope pilot devices before de-privileging broadly. | https://learn.microsoft.com/intune/intune-service/protect/epm-plan |
| Deploy EPM | Enable and deploy Endpoint Privilege Management for the tenant / scoped devices. | https://learn.microsoft.com/intune/epm/deploy |
| Author elevation rules | Create elevation rules policies identifying the files/scripts allowed to elevate (by file name, path, and other attributes). | https://learn.microsoft.com/intune/epm/create-elevation-rules |
| Configure elevation settings | Set the device elevation behavior (elevation settings policy). | https://learn.microsoft.com/intune/epm/manage-elevation-settings |
| Configure support approvals | Set up admin/help-desk approval flow for support-approved elevation requests, if used. | https://learn.microsoft.com/intune/epm/manage-support-approvals |
| De-privilege users | Transition users from local administrator to standard user once rules cover their required elevations. | https://learn.microsoft.com/intune/epm/tutorial-admin-to-standard-user |
| Monitor | Review EPM elevation reports / monitoring to tune rules and catch blocked-but-needed elevations. | https://learn.microsoft.com/intune/epm/monitor-reports |

## Citations

Claims derive from [[microsoft-intune-plan-2]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| EPM overview — least-privilege posture, elevation of selected tasks; Suite capability | https://learn.microsoft.com/intune/epm/overview | 2026-07-09 |
| EPM plan-and-prepare (rollout planning, pilot before broad de-privileging) | https://learn.microsoft.com/intune/intune-service/protect/epm-plan | 2026-07-15 |
| Deploy EPM with Intune | https://learn.microsoft.com/intune/epm/deploy | 2026-07-15 |
| Create elevation rules (files/scripts by attribute; proxy to run with admin privileges) | https://learn.microsoft.com/intune/epm/create-elevation-rules | 2026-07-15 |
| Manage elevation settings | https://learn.microsoft.com/intune/epm/manage-elevation-settings | 2026-07-15 |
| Support-approved elevation requests (per-request admin approval) | https://learn.microsoft.com/intune/epm/manage-support-approvals | 2026-07-15 |
| Transition users from administrator to standard user | https://learn.microsoft.com/intune/epm/tutorial-admin-to-standard-user | 2026-07-15 |
| EPM monitoring / reports | https://learn.microsoft.com/intune/epm/monitor-reports | 2026-07-15 |
| July 2026 redistribution: EPM is E5/E7-only (absent in E3) | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-07-09 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
