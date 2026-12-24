---
delta_type: plan
workload: Office productivity apps
from_key: office-for-the-web
to_key: microsoft-365-apps-for-business
to_sku: OFFICE_BUSINESS
source_plan_file: research/plans/microsoft-365-apps-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: Office for the web → Microsoft 365 Apps for business

## Prerequisites / migration blockers

No hard licensing blocker. The desktop suite installs on a per-user product-key (online) activation model. Practical gates:

1. **Per-user assignment.** Each user needs the Apps-for-business entitlement assigned to install and activate the desktop apps.
2. **Workload licensing for connectivity.** Desktop apps connecting to Exchange Online / SharePoint Online require the user to also hold those workloads (present in the same bundle).
3. **No Shared Computer Activation at this tier.** RDS/VDI multi-user-per-device deployment is **not** available with Apps for business and is not enabled by this delta — that requires Business Premium (see `none--office-shared-computer-activation`). Do not plan shared-device deployments off this transition.

## Reports to run before the transition

- **Installed-base / activation report** to size deployment and the 5-device-per-user limit.
- **Update-channel inventory** if any devices already run Office from another source.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Deployment | Deploy via Click-to-Run; use the Office Deployment Tool for managed/large rollouts. | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#activating-microsoft-365-apps |
| Update channel | Set Current / Monthly Enterprise / Semi-Annual per change-management posture. | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#activating-microsoft-365-apps |
| Policy | Apply available Cloud Policy / GPO (note: Business is limited to web-app + privacy policies; full client-app GPO is an Apps-for-enterprise capability). | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability |

## Citations

Claims derive from [[microsoft-365-apps-for-business]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Apps inclusion, Access/Publisher Windows-only, install/offline limits | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability | 2026-06-15 |
| Install limit 5+5+5; auto-deactivation past 10; 30-day offline | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#activating-microsoft-365-apps | 2026-06-15 |
| SCA not available on Apps for business (Premium only) | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation | 2026-06-15 |
