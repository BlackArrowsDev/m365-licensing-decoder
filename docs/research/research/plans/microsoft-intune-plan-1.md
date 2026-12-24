# Microsoft Intune Plan 1

**Exact Microsoft name:** Microsoft Intune Plan 1 — service plan `INTUNE_A`.
**Type:** Component plan (canonical). This file is the authoritative feature set for Intune Plan 1 wherever it appears (Microsoft 365 Business Premium, Microsoft 365 E3/E5, EMS E3/E5, and the standalone Intune Plan 1 SKU). **Not** in Business Basic or Business Standard — those carry only the baseline **Basic Mobility and Security** (service plan `INTUNE_O365`, "Mobile Device Management for Office 365").
**Classification reference:** [[feature-classification]] — Intune is predominantly admin-facing; user-facing surfaces are enrollment/Company Portal and MAM restrictions on personal devices.

> **Scope notes — two delta axes.**
> 1. **Downward (within Business family): Basic Mobility & Security → Intune Plan 1.** Business Basic/Standard include only `INTUNE_O365` (a limited MDM subset). Business Premium adds full Intune Plan 1. A Basic/Standard → Premium transition is therefore a **management-tier change (Basic Mobility & Security → Intune Plan 1)**, not "Intune added from nothing." The baseline's gaps are documented below as the downward delta.
> 2. **Upward: Intune Plan 1 → Intune Plan 2 / Intune Suite.** Advanced capabilities (EPM, Advanced Analytics, Remote Help, Microsoft Tunnel for MAM, Cloud PKI, Enterprise App Management, specialty-device mgmt, FOTA) are **not** in Plan 1. Documented as the upward delta. Per CLAUDE.md this nuance (EPM, advanced analytics, Autopilot generations) must be explicit.
> 3. **PRIMARY STATE = July 2026+ (per [[2026-06-15-target-july-2026-capability-state]]).** This research targets the state effective **on/after 2026-07-01** as authoritative, because the consuming app operates in that window. From that date Microsoft redistributes Intune Suite capabilities across M365 tiers: **M365 E3** includes **Intune Plan 2 + Remote Help + Advanced Analytics**; **M365 E5/E7** include everything in E3 **plus Endpoint Privilege Management, Microsoft Cloud PKI, and Enterprise Application Management.** The pre-July state (E3/E5 = Intune Plan 1 with Plan 2/Suite as add-ons) is retained below as **change-timeline history**, not the primary state. Business Premium is unaffected: it remains Intune Plan 1 (no Suite) unless add-ons are purchased.

---

## Capabilities INCLUDED in Intune Plan 1

### Device management (MDM) — admin-facing
- Cross-platform MDM: iOS/iPadOS, Android, Samsung Knox, Windows, **macOS**, Linux (broader than Basic Mobility & Security)
- Device enrollment (user-driven and admin); device compliance policies (PIN/lock, jailbreak/root detection, encryption, OS version)
- Device configuration profiles: email, **Wi-Fi**, **VPN**, certificate, restriction profiles (e.g., disable camera)
- **Windows Autopilot** zero-touch enrollment and provisioning (incl. Autopilot device preparation / "v2"); Autopilot reset
- Full remote device actions: remote lock, remote/selective wipe (retire) and factory reset (full wipe), BitLocker key recovery, Fresh Start, locate device, Lost mode (iOS), PIN reset, remote restart, rename, run Defender AV scan, send custom notifications, device sync

### Application management (MAM) — both
- Mobile application management / app protection policies (control copy/cut/paste/save-as; PIN; selective wipe of org data) — usable on unenrolled/BYOD devices; the user feels the in-app restrictions
- Mobile application **deployment** (line-of-business and store apps); managed browser (Microsoft Edge)

### Identity / access integration — admin-facing (user feels access decisions)
- Device-compliance signal to Entra for **Conditional Access** (full, including Windows PCs) — requires Entra ID P1 (prerequisite)
- RBAC for Intune roles; scope tags

### Reporting — admin-facing
- Device/app/compliance reporting; basic endpoint reporting (advanced analytics is Plan 2/Suite)

---

## Downward delta — what Basic Mobility & Security (`INTUNE_O365`, Basic/Standard) LACKS vs Intune Plan 1

Basic Mobility & Security (a free MDM subset in Basic/Standard) does **not** provide:

| Missing capability | Classification |
|---|---|
| macOS and Linux management (BM&S = iOS/Android/Samsung Knox/Windows only) | admin-facing |
| Mobile application management (MAM) / app protection policies | both |
| Mobile application deployment (LOB + store apps) | admin-facing |
| Managed browser (Edge) | both |
| Wi-Fi and VPN configuration profiles (BM&S has email profiles only) | admin-facing |
| Zero-touch enrollment / Windows Autopilot | admin-facing |
| Full Conditional Access based on device compliance (BM&S limited to Exchange/SharePoint/Outlook; **not** Windows PCs) | admin-facing |
| Full device compliance and configuration depth (BM&S = "limited") | admin-facing |
| The full remote-action set (BM&S = retire + factory reset only; no remote lock, BitLocker recovery, Fresh Start, locate, PIN reset, restart, rename, Defender scan, custom notifications, sync, TeamViewer) | admin-facing |

> Implication: a Business Standard → Business Premium move upgrades device management from Basic Mobility & Security to full Intune Plan 1. Treat as a tier change with the above gains, not a binary "Intune on/off."

---

## Upward delta — Intune Plan 1 → Plan 2 / Intune Suite (NOT in Plan 1)

| Capability | Plan 2 | Intune Suite | Standalone add-on | Classification |
|---|---|---|---|---|
| Microsoft Tunnel for Mobile Application Management | ✔ | ✔ | — | admin-facing |
| Firmware-over-the-air (FOTA) update (Android) | ✔ | ✔ | — | admin-facing |
| Specialty/specialized devices management (AR/VR, smart-screen, meeting-room) | ✔ | ✔ | — | admin-facing |
| Endpoint Privilege Management (EPM) | — | ✔ | ✔ | admin-facing (user feels elevation prompts) |
| Advanced Analytics | — | ✔ | ✔ | admin-facing |
| Remote Help | — | ✔ | ✔ | both |
| Microsoft Cloud PKI | — | ✔ | ✔ | admin-facing |
| Enterprise App Management (Enterprise App Catalog) | — | ✔ | ✔ | admin-facing |

### Change timeline — Intune in E3/E5 (primary state is the latest row)

| Effective | M365 E3 Intune | M365 E5/E7 Intune | Business Premium |
|---|---|---|---|
| **2026-07-01 → (PRIMARY)** | Plan 2 + Remote Help + Advanced Analytics | E3 set + EPM + Cloud PKI + Enterprise App Management | Intune Plan 1 (Suite items via add-on only) |
| Before 2026-07-01 (history) | Plan 1 (Plan 2/Suite as add-ons) | Plan 1 (Plan 2/Suite as add-ons) | Intune Plan 1 |

Per [[2026-06-15-target-july-2026-capability-state]], deltas crossing into E3/E5 are computed against the 2026-07-01 row. A transition dated before 2026-07-01 uses the history row.

---

## Feature-level prerequisites

- **Conditional Access on device compliance:** requires Intune **plus Microsoft Entra ID P1 or P2** for the affected users. Business Premium includes both; Basic/Standard include neither full Intune nor (universally) Entra ID P1. See [[prerequisite-patterns]] and [[microsoft-entra-id-p1]] (to be authored).
- **Each managed user/device needs an Intune license** (admins can administer Intune unlicensed).
- **Windows Autopilot:** requires Windows (supported edition) and Entra-joined/registered devices; enrollment configuration.
- **Remote Help / EPM / Advanced Analytics / Cloud PKI / Tunnel-MAM:** require a subscription **in addition to** Intune Plan 1 (Plan 2, Suite, or standalone add-on) — until the July 2026 tier redistribution.
- **Co-management with Configuration Manager:** Intune is included in the ConfigMgr license for co-management, but fully cloud-managing devices needs a separate Intune license.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Intune add-on capability matrix (EPM, Enterprise App Mgmt, Advanced Analytics, Remote Help via Suite/standalone; Tunnel-MAM, FOTA, specialty devices via Plan 2/Suite) | https://learn.microsoft.com/intune/fundamentals/add-ons#available-add-ons | 2026-06-15 |
| July 2026 redistribution: E3 = Plan 2 + Remote Help + Advanced Analytics; E5/E7 add EPM + Cloud PKI + Enterprise App Mgmt; compliance enforcement needs Intune + Entra ID P1/P2 | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-06-15 |
| Basic Mobility & Security is a limited Intune subset in Business Basic/Standard; comparison table (no macOS, no MAM, no app deploy, no Wi-Fi/VPN, no Autopilot, limited compliance/CA, limited remote actions) | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-devices-basic-mobility-security-overview#comparison-of-basic-mobility-and-security-and-microsoft-intune | 2026-06-15 |
| Business Premium includes Intune Plan 1 (MDM + MAM, more platforms incl. macOS) over Basic Mobility & Security; Defender for Business also included | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-security-overview#device-security | 2026-06-15 |
| Intune relies on Entra ID for auth, groups, and Conditional Access (compliance signal); each managed user/device needs a license | https://learn.microsoft.com/intune/fundamentals/what-is-intune#how-intune-works-with-microsoft-entra | 2026-06-15 |
| Remote Help / EPM require a subscription in addition to Intune Plan 1 or Plan 2 | https://learn.microsoft.com/intune/remote-help/plan | 2026-06-15 |

**Update 2026-07-15 (change landed — standard cadence; still RAW pending sign-off):** the July 2026 Intune redistribution is **LIVE** (effective 2026-07-01), confirmed against the Intune plan-definition, planning-guide, and add-ons pages (accessed 2026-07-09). M365 E3 = **Intune Plan 2**; M365 E5 = **Suite-equivalent**. The canonical Plan 2 feature set lives in [[microsoft-intune-plan-2]]; the modeling calls and the flagged Plan-2 attribution conflict (Remote Help / Advanced Analytics) are in [[2026-07-09-intune-suite-and-packaging-modeling]]. **Downstream now built (2026-07-15):** the E3/E5 composition files carry the staged July blocks (E3 Intune → Plan 2, E5 → Suite-equivalent) and the reusable `intune-plan-1--intune-plan-2` delta exists. This file's **Plan-1 feature set is unchanged** by the redistribution — Plan 1 remains what Business Premium and F1/F3 carry; only the E3/E5 *tier* moved up (documented in Plan 2 and the compositions, not here). The file has moved off the pre-July "change-imminent" posture onto the **standard 6-month re-verify cadence**; no further edit to its feature set is needed.

*Created 2026-06-15. Redistribution confirmed live 2026-07-09. **RAW — pending maintainer sign-off (validation gate).** Re-verify after 2027-01-09 (standard 6-month horizon post-redistribution).*
