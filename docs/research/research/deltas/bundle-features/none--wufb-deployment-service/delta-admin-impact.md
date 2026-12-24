---
delta_type: bundle-feature
workload: Windows update deployment orchestration (WUfB deployment service / Windows Autopatch)
from_key: none
to_key: wufb-deployment-service
to_sku: WINDOWSUPDATEFORBUSINESS_DEPLOYMENTSERVICE
source_files:
  - research/bundles/m365-business-premium.md
  - research/taxonomy/prerequisite-patterns.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: (none) → Windows Update for Business deployment service entitlement

## Prerequisites / migration blockers (resolve first)

1. **Per-user license floor (Intune + Entra ID P1, plus the Autopatch-bearing license).** Microsoft Entra ID P1 or P2 **and** Microsoft Intune are required, and each device's user must hold a license that carries the Autopatch entitlement (Business Premium, A3+, E3+, F3, or VDA E3/E5). Business Premium carries all three. If required licenses expire, Autopatch raises a **critical "Maintain tenant access" action** and marks the Autopatch portion of the tenant **inactive** — minimal feature access until renewed. Treat as a hard per-user floor, not a warning. See [[prerequisite-patterns]] §"per-user license floor for a tenant feature."
2. **Devices must be enrolled in Intune before registering with Autopatch.** Intune must be the MDM authority, or co-management enabled with the **Windows Update** and **Device configuration** workloads set to Intune or Pilot Intune.
3. **Join state.** Devices must be **Microsoft Entra joined or hybrid joined**. **Microsoft Entra registered devices are NOT supported** for any policy type that uses the Autopatch backend (feature, quality, driver updates) — those devices are limited to Windows Update client policies and update ring policies only.
4. **Device ownership and editions.** Devices must be **corporate-owned** (BYOD is blocked at registration). Supported editions: Windows 10/11 Pro, Enterprise, Education, Pro Education, Pro for Workstations (and IoT Enterprise); Windows 10 version 1709 or later; General Availability Channel.
5. **Diagnostic data.** Deployment scheduling works without it, but population-tailored deployment protections require diagnostic data at **Required** level minimum (Optional for Windows 11; Enhanced for Windows 10). Microsoft Account Sign-In Assistant must be enabled (default: Manual/Trigger Start) or feature updates are not offered.
6. **28-day check-in.** Devices must have communicated with Intune within the last 28 days or registration fails.

## Reports to run before the transition

- **Intune enrollment + join-state inventory** — which devices are Intune-enrolled and Entra joined/hybrid joined vs. Entra registered (the latter are excluded from Autopatch-backed policies).
- **License assignment audit** — confirm every user whose devices will be managed holds Intune + Entra ID P1 + an Autopatch-bearing license (no mixed/unlicensed users in scope).
- **Windows edition + build inventory** — confirm supported editions and 1709+; flag Home/unsupported editions and LTSC devices (LTSC = quality updates only, no feature updates via the service).
- **Diagnostic-data level audit** — devices below Required level will not receive the protective deployment features.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Confirm licensing | Verify Entra ID P1/P2 + Intune + Autopatch-bearing license assigned to all in-scope users. | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites |
| Set workloads | Set Windows Update + Device configuration workloads to Intune (or Pilot Intune for co-managed). | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#configuration-manager-co-management-requirements |
| Register devices | Register eligible devices with Windows Autopatch from the Intune admin center. | https://learn.microsoft.com/windows/deployment/windows-autopatch/deploy/windows-autopatch-register-devices |
| Build Autopatch groups | Define deployment rings / Autopatch groups for staged rollout. | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#feature-entitlement |
| Configure update policies | Create quality/feature/driver update policies; set diagnostic data to Required minimum. | https://learn.microsoft.com/intune/device-updates/windows/ |

## Scope note for the classifier

- **No Microsoft support requests at Business Premium.** Autopatch "Support requests" are E3+/F3 only. An admin transitioning *into* Business Premium gains update orchestration but not in-product Autopatch support tickets. Document the support-request gain under the **business--enterprise family delta**, not here.

## Downgrade note (entitlement → none)

On loss of the Autopatch-bearing license (e.g., Premium → Standard), Autopatch marks the tenant region **inactive** via a critical action; managed update policies stop being orchestrated by the service and devices fall back to default Windows Update behavior (or surviving Windows Update client / update ring policies, for supported join states). No user data is affected by the entitlement loss itself, but **patch governance is lost** — devices revert to receiving the newest applicable updates without ring staging or expedite control. Plan a replacement update-management approach before downgrading.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Entra ID P1/P2 + Intune required; device enrollment, join state, ownership, edition, diagnostic-data, 28-day prerequisites | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites | 2026-06-18 |
| Entra registered devices unsupported for Autopatch-backed policies; Intune enrollment + Entra/hybrid join required | https://learn.microsoft.com/intune/device-updates/windows/#prerequisites | 2026-06-18 |
| Expired-license critical "Maintain tenant access" action → tenant marked inactive | https://learn.microsoft.com/windows/deployment/windows-autopatch/monitor/windows-autopatch-maintain-environment | 2026-06-18 |
| Support requests entitled E3+/F3 only (not Business Premium/A3+) | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#feature-entitlement | 2026-06-18 |

*Created 2026-06-18. Validated 2026-06-18 (maintainer sign-off). Re-verify after 2026-12-18.*
