---
delta_type: plan
workload: Device & app management
from_key: basic-mobility-security
from_sku: INTUNE_O365
to_key: intune-plan-1
to_sku: INTUNE_A
direction: neutral
source_plan_file: research/plans/microsoft-intune-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: Basic Mobility & Security → Microsoft Intune Plan 1

**What this is:** the device-management-workload diff between a bundle carrying only Basic Mobility & Security (`INTUNE_O365`, in Business Basic/Standard) and one carrying full Microsoft Intune Plan 1 (`INTUNE_A`, in Business Premium). This is a **management-tier change, not "Intune added from nothing"** — Basic/Standard already have the limited MDM subset.

Feature definitions are not restated — see [[microsoft-intune-plan-1]] (§"Downward delta").

## Capabilities gained (Basic Mobility & Security → Intune Plan 1)

| Capability | Classification |
|---|---|
| macOS and Linux management (BM&S = iOS/Android/Samsung Knox/Windows only) | admin-facing |
| Mobile Application Management (MAM) / app protection policies — copy/paste/save-as control, app PIN, selective wipe of org data; works on unenrolled/BYOD | both |
| Mobile app deployment (LOB + store apps); managed browser (Edge) | admin-facing (managed browser: both) |
| Wi-Fi and VPN configuration profiles (BM&S = email profiles only) | admin-facing |
| Windows Autopilot zero-touch enrollment/provisioning (incl. Autopilot device preparation / "v2"); Autopilot reset | admin-facing |
| Full Conditional Access on device compliance **including Windows PCs** (BM&S limited to Exchange/SharePoint/Outlook) | admin-facing (user feels access decision) |
| Full device compliance + configuration depth | admin-facing |
| Full remote-action set: remote lock, BitLocker key recovery, Fresh Start, locate, PIN reset, restart, rename, run Defender scan, custom notifications, sync (BM&S = retire + factory reset only) | admin-facing |

## Limits / thresholds

- Each managed user/device needs an Intune license (admins may administer unlicensed).

## Prerequisite coupling (critical — see delta-admin-impact.md)

- **Conditional Access on device compliance requires Intune *plus* Microsoft Entra ID P1/P2** for affected users. Within the Business family this pairs with the `entra-id-free--entra-id-p1` delta; Business Premium supplies both. Basic/Standard supply neither full Intune nor universal P1.

## Not affected by this delta (define the upward boundary)

Intune Plan 2 / Intune Suite capabilities — Endpoint Privilege Management, Advanced Analytics, Remote Help, Microsoft Tunnel for MAM, Cloud PKI, Enterprise App Management, FOTA, specialty-device management — are **not** in Plan 1. They belong to the `intune-plan-1--intune-plan-2` delta. Note the **2026-07-01 redistribution**: from that date M365 E3 includes Intune Plan 2 + Remote Help + Advanced Analytics, and E5/E7 add EPM + Cloud PKI + Enterprise App Management; **Business Premium remains Intune Plan 1**. See [[microsoft-intune-plan-1]] and [[2026-06-15-target-july-2026-capability-state]].
