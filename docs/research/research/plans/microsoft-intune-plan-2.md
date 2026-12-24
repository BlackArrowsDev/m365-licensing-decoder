# Microsoft Intune Plan 2

**Exact Microsoft name:** Microsoft Intune Plan 2 — additive to Intune Plan 1.
**Type:** Component plan (canonical). This file is the authoritative feature set for Intune Plan 2 wherever it appears. **Primary consumer (July 2026+):** Microsoft 365 E3 carries Intune Plan 2 (per the July 2026 redistribution). Microsoft 365 E5 carries Plan 2 **plus** the three Suite-only capabilities (EPM, Cloud PKI, Enterprise App Management) — i.e., the full Intune Suite capability set. See [[2026-07-09-intune-suite-and-packaging-modeling]].
**Relationship:** Plan 2 = **everything in [[microsoft-intune-plan-1]]** plus the additive capabilities below. Plan 1 features are **not** re-documented here.
**Classification reference:** [[feature-classification]] — Intune is predominantly admin-facing; Remote Help is both (users receive assisted sessions; helpers are admins).

> **PRIMARY STATE = July 2026+** (per [[2026-06-15-target-july-2026-capability-state]]). Before 2026-07-01, M365 E3/E5 carried Intune **Plan 1** with Plan 2/Suite capabilities as paid add-ons. From 2026-07-01, E3 = Plan 2 and E5 = Suite-equivalent. The pre-July state is retained as change-timeline history in [[microsoft-intune-plan-1]].

> **Naming:** slug `microsoft-intune-plan-2`. No single `INTUNE_P2` service-plan string is asserted here — in M365 bundles the Plan 2 / Suite capabilities are delivered as discrete service plans (e.g., `Intune_EDU`-style advanced-capability plans); the exact per-bundle service-plan strings are confirmed at bundle-composition build, not in this canonical file.

---

## Capabilities ADDED over Intune Plan 1 (the Plan 1 → Plan 2 delta)

### Included in Plan 2 (additive to Plan 1)

| Capability | What it adds over Plan 1 | Classification |
|---|---|---|
| **Remote Help** | Cloud-based, RBAC-controlled remote help-desk sessions (view/take control) for enrolled and, per platform, unenrolled devices. Requires a Remote Help license for both helper and sharer. | both (user receives the session; admin/helper drives it) |
| **Advanced Analytics** | Analytics-driven endpoint insights: device query (near-real-time on-device querying), resource performance, anomaly detection, battery health, richer endpoint-analytics beyond Plan 1's basic reporting. | admin-facing |
| **Microsoft Tunnel for Mobile Application Management (Tunnel for MAM)** | Extends the Microsoft Tunnel VPN gateway to Android/iOS devices that are **not** enrolled in Intune (MAM-only access to on-prem resources). | admin-facing |
| **Firmware-over-the-air (FOTA) update** | Remotely deliver firmware updates to supported Android devices over the air, without user action. | admin-facing |
| **Specialty / specialized device management** | Manage AR/VR headsets, large smart-screen devices, and conference-room/meeting devices. | admin-facing |

> **Flagged source conflict (see [[2026-07-09-intune-suite-and-packaging-modeling]] decision 6):** the Intune **plan-definition page** and **planning guide** place **Remote Help and Advanced Analytics inside Plan 2**; the Intune **add-ons capability table** shows them under the Standalone/Suite columns only (Plan 2 column = Tunnel-MAM, FOTA, specialty devices). Proposed resolution (pending maintainer sign-off): the plan-definition page + planning guide govern; RH + AA are modeled as Plan 2. Not silently resolved. **RESOLVED 2026-07-16 (maintainer sign-off): modeled as Plan 2; the add-ons capability table has since been removed from Learn.**

### NOT in Plan 2 — Suite-only (present in E5, absent in E3)

These are the E3 → E5 Intune differentiators. Modeled as discrete `none--<capability>` bundle-feature deltas.

| Capability | What it is | Classification |
|---|---|---|
| **Endpoint Privilege Management (EPM)** | Run standard users without local admin while allowing approved elevations; elevation rules, reporting. | admin-facing (users feel elevation prompts) |
| **Microsoft Cloud PKI** | Managed cloud certificate authority: issuance, renewal, revocation across Intune-supported platforms; removes the need for on-prem PKI/NDES for many scenarios. | admin-facing |
| **Enterprise App Management** | Microsoft-hosted Enterprise App Catalog of curated Win32 apps with prebuilt install/requirement/detection settings; Intune hosts the app content. | admin-facing |

---

## Change timeline — Intune tier by bundle (primary state = latest row)

| Effective | M365 E3 | M365 E5 / E7 | Business Premium | F1 / F3 |
|---|---|---|---|---|
| **2026-07-01 → (PRIMARY)** | **Intune Plan 2** (Plan 1 + Remote Help + Advanced Analytics + Tunnel-MAM + FOTA + specialty devices) | **Suite-equivalent** (Plan 2 + EPM + Cloud PKI + Enterprise App Management) | Intune Plan 1 | Intune Plan 1 |
| Before 2026-07-01 (history) | Intune Plan 1 (Plan 2/Suite = add-ons) | Intune Plan 1 (Plan 2/Suite = add-ons) | Intune Plan 1 | Intune Plan 1 |

---

## Feature-level prerequisites

- **Remote Help:** a Remote Help license for every targeted helper and sharer; supported platform; Intune-enrolled devices must be Entra-registered. Not available on GCC High / DoD.
- **Advanced Analytics:** devices must meet endpoint-analytics prerequisites and endpoint analytics must be configured; Windows devices Intune-managed or co-managed, Entra joined or hybrid joined. Some features (Device query, Resource performance) unavailable in DoD.
- **All Plan 2 capabilities** inherit the Plan 1 prerequisites (per-user/device Intune license; Entra ID P1/P2 for Conditional Access on compliance). See [[microsoft-intune-plan-1]] and [[prerequisite-patterns]].

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Plan 2 is additive to Plan 1; "advanced endpoint management capabilities, including Remote Help and Advanced Analytics"; Suite includes Plan 2 | https://learn.microsoft.com/intune/fundamentals/licensing | 2026-07-09 |
| July 2026 redistribution: E3 = Plan 2 + Remote Help + Advanced Analytics; E5/E7 add EPM + Cloud PKI + Enterprise Application Management | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-07-09 |
| Capability × plan matrix: Plan 2 column = Tunnel-for-MAM, FOTA, specialty-device management; EPM, Enterprise App Management, Advanced Analytics, Remote Help, Cloud PKI under Standalone/Suite | https://learn.microsoft.com/intune/fundamentals/advanced-capabilities | 2026-07-09 |
| EPM overview (least-privilege, elevation) | https://learn.microsoft.com/intune/epm/overview | 2026-07-09 |
| Enterprise App Management (Enterprise App Catalog of curated Win32 apps) | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-09 |
| Microsoft Cloud PKI (managed cloud CA) | https://learn.microsoft.com/intune/cloud-pki/ | 2026-07-09 |
| Remote Help prerequisites (per-user license, supported platform, Entra registration; GCC High/DoD exclusion) | https://learn.microsoft.com/intune/remote-help/plan | 2026-07-09 |
| Advanced Analytics prerequisites (endpoint analytics config; Entra joined/hybrid; DoD feature exclusions) | https://learn.microsoft.com/intune/advanced-analytics/#prerequisites | 2026-07-09 |

*Created 2026-07-09. **VALIDATED 2026-07-16 (maintainer sign-off)** — full live re-verify against Microsoft Learn (licensing + planning-guide, accessed 2026-07-16). RH/AA attribution RESOLVED: modeled as Plan 2 (maintainer, 2026-07-16); the Intune add-ons capability table has since been removed from Learn, so no conflicting source remains. Re-verify after 2027-01-16.*
