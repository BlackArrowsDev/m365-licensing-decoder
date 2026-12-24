---
delta_type: plan
workload: Office productivity apps
from_key: office-for-the-web
from_sku: SHAREPOINTWAC      # Office for the web; Office Mobile also present at baseline
to_key: microsoft-365-apps-for-business
to_sku: OFFICE_BUSINESS
direction: neutral
source_plan_file: research/plans/microsoft-365-apps-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: Office for the web → Microsoft 365 Apps for business

**What this is:** the Office-apps-workload diff between a bundle whose Office tier is web/mobile only (e.g., Business Basic) and one that adds the installed desktop suite (e.g., Business Standard). This is the whole of the Basic → Standard story for the Office-apps workload.

Office for the web and Office Mobile **persist** across this boundary; the delta is the **addition of the installed desktop apps**. Feature definitions are not restated — see [[microsoft-365-apps-for-business]].

> **Scope boundary:** the Business Premium-only Apps capabilities (Shared Computer Activation, VDI rights, manual sensitivity labeling) are **not** part of this delta. They ride on the Premium tier and are captured in `none--office-shared-computer-activation`.

## Capabilities gained (web/mobile → +desktop)

| Capability | Classification |
|---|---|
| Installed desktop Word, Excel, PowerPoint, OneNote, Outlook (Windows + Mac) | user-facing |
| Access and Publisher (**Windows only**) | user-facing |
| Offline use of client apps (vs. browser dependency) | user-facing |
| PowerPivot for Excel (Windows) | user-facing |
| Client connectivity to on-premises Exchange / SharePoint | user-facing |
| Click-to-Run deployment, update-channel control (Current / Monthly Enterprise / Semi-Annual) | admin-facing |
| Limited Group Policy / Cloud Policy support (web-app + privacy policies only) | admin-facing |

## Limits / thresholds (features)

| Limit | Value |
|---|---|
| Installs per user | 5 PCs/Macs + 5 tablets + 5 phones |
| Auto-deactivation | installing on > 10 devices auto-deactivates the least-recently-used (Windows) |
| Offline grace | full function if online at least once every 30 days; beyond 30 days → reduced-functionality mode until reconnect |

## Not affected by this delta (define later boundaries)

- **Apps for business → Apps for enterprise** (E3/E5): 3D Maps, Power Query (as classified), roaming settings, full GPO for client apps, InfoPath — none move here; they belong to the `microsoft-365-apps-for-business--microsoft-365-apps-for-enterprise` delta. See [[microsoft-365-apps-for-business]] §"Features NOT included."
- **Publisher** is currently listed as included (Windows) but is under a flagged retirement (~Oct 2026); verify before asserting in any dated delta.
