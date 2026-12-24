---
delta_type: plan
workload: Office apps — Premium activation & capabilities
from_key: none
to_key: office-shared-computer-activation
to_sku: OFFICE_SHARED_COMPUTER_ACTIVATION
source_plan_file: research/plans/microsoft-365-apps-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: (none) → Office Shared Computer Activation (Business Premium Apps capabilities)

## Prerequisites / migration blockers (resolve first)

1. **SCA cannot be enabled via Group Policy on Apps for business.** Use the Office Deployment Tool / registry / SARA. This is a configuration-method gate specific to the Business family.
2. **RDS/VDI deployment requires SCA.** Multi-user-per-device (shared/non-persistent VDI, session hosts) is blocked without SCA; this is the practical reason the capability matters. Standard cannot do it at all.
3. **Manual sensitivity labeling requires the AIP P1 entitlement** (present in Business Premium). The in-app labeling surface depends on it — see `azure-rms-basic--azure-information-protection-p1`. Without AIP P1 the labeling UI does not appear, regardless of Office version.
4. **Automatic labeling is NOT available** at this tier (hard E5 gate) — do not promise it from a Standard→Premium move.

## Reports to run before the transition

- **Shared/VDI device inventory** — session hosts, non-persistent VDI, kiosk/shared PCs that need SCA.
- **Office deployment method** — confirm ODT/registry path is available (GPO will not enable SCA).
- **AIP P1 assignment** — confirm labeling entitlement is in place for the labeling surface.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Enable SCA | Enable Shared Computer Activation via ODT/registry on shared/VDI hosts. | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation |
| VDI deployment | Deploy Microsoft 365 Apps to RDS/VDI using SCA. | https://learn.microsoft.com/microsoft-365-apps/deploy/deploy-microsoft-365-apps-remote-desktop-services |
| Manual labeling | Confirm sensitivity labels appear in Office apps (depends on AIP P1). | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability |
| Cloud-storage blocking | Configure blocking of cloud-based file storage if policy requires. | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability |

## Citations

Claims derive from [[microsoft-365-apps-for-business]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| SCA supported on Apps for enterprise, Project/Visio desktop, and **Business Premium only** (not Standard); GPO cannot enable SCA on Apps for business | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation | 2026-06-15 |
| RDS/VDI deployment requires SCA | https://learn.microsoft.com/microsoft-365-apps/deploy/deploy-microsoft-365-apps-remote-desktop-services | 2026-06-15 |
| Premium-only Apps capabilities (SCA, VDI, manual labeling, Tap, cloud-storage blocking); manual labeling rides on AIP; automatic labeling is E5 | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability | 2026-06-15 |
