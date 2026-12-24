---
delta_type: plan
workload: Device & app management
from_key: none
from_sku: ""
to_key: intune-enterprise-app-management
to_sku: (Intune Suite capability — service-plan string confirmed at bundle-composition build)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
---

# Delta: (none) → Enterprise App Management

**What this is:** the device-and-app-management diff for the Intune Suite-only capability **Enterprise App Management (EAM)** — absent in a bundle whose Intune tier tops out at Plan 2, present in a bundle carrying the full Intune Suite capability set. Post-2026-07-01, Microsoft 365 **E3 carries Intune Plan 2** but **not** EAM, while Microsoft 365 **E5 adds it**; EAM is therefore one of the three **E3 → E5 Intune differentiators**, alongside Endpoint Privilege Management and Microsoft Cloud PKI. It is the reusable building block the app joins to whenever a bundle pair has `none` on one side and `intune-enterprise-app-management` on the other — chiefly **E3 → E5**.

> **`from_key: none` modeling note.** EAM is wholly **absent** below the Intune Suite tier. The Microsoft Learn page states the capability "requires a subscription **in addition to** Microsoft Intune Plan 1 or Plan 2" — i.e., neither Plan 1 (Business Premium, F1/F3) nor Plan 2 (E3 post-July) includes it; it is delivered only via the standalone SKU or the Microsoft Intune Suite (E5). There is no lower-tier baseline row for this capability, so `from_key` is `none` (not a present-but-lesser row). Standard Win32/LOB app deployment — which *does* exist from Intune Plan 1 — is **not** this delta (see boundary below).

Feature definitions are not restated — see [[microsoft-intune-plan-2]] (§"NOT in Plan 2 — Suite-only").

## Capabilities gained (none → +Enterprise App Management)

| Capability | Classification |
|---|---|
| **Enterprise App Catalog** — Microsoft-curated collection of prepared Microsoft and non-Microsoft Win32 apps, discoverable and deployable from within Intune (Windows apps only; Win32 exe/msi) | admin-facing |
| **Prebuilt (prefilled) packaging logic** — when adding a catalog app, Intune prefills install/uninstall commands, install time, allow-end-user-uninstall option, install/device-restart behavior, return codes, and system-vs-user install scope; **detection rules** (file size, file version, registry); and device **requirements** to meet before install | admin-facing |
| **Microsoft-hosted app content** — catalog apps are prepared as Win32 apps and **hosted by Microsoft**; Intune serves the app content (no admin-run repackaging or self-hosting of the installer) | admin-facing |
| **Auto-update for catalog apps** — for apps with a **Required** assignment, Intune detects a newer catalog version and updates targeted devices automatically, without creating a new app or supersedence relationship (Windows 10/11); **Guided update supersedence** is the manual/test alternative | admin-facing |

## Limits / thresholds

- **App-update availability SLO (stated):** target **80–90%** of catalog app updates processed and available in the Intune portal **within 24 hours** of ingestion; apps that fail automated checks move to manual validation and take longer.
- **Auto-update scope constraints (stated):** auto-update applies to **Required** assignments only (apps assigned as *Available for enrolled devices* keep the existing update workflow); **Windows 10/11** only; **no rollout rings / phased deployment** (a new version goes to all targeted devices at once); **no rollback or automatic uninstall remediation**; an auto-update catalog app **cannot be set as a blocking app** in the Enrollment Status Page or Autopilot device preparation; auto-update can **conflict with other app types** targeting the same app (unsupported).

## Prerequisite coupling (see delta-admin-impact.md)

- **Inherits the Intune Plan 1/Plan 2 base.** EAM is an add-on **on top of** an Intune Plan 1 or Plan 2 license per the Learn page — it does not stand alone as device management. Inherits all Plan 1/Plan 2 prerequisites (per-user/device Intune license; Win32 app-deployment prerequisites incl. the Intune Management Extension). See [[microsoft-intune-plan-2]], [[microsoft-intune-plan-1]], and [[prerequisite-patterns]].
- **Windows-only.** The Enterprise App Catalog covers Windows Win32 apps (exe/msi), Windows 10/11 devices.
- **Vendor network rules (self-updating apps):** some self-updating apps require the tenant to have network rules configured to allow an update from the app vendor.

## Reuse / boundary

- **Reused by:** any bundle pair `none` vs `intune-enterprise-app-management` — chiefly **Microsoft 365 E3 → E5** (post-2026-07-01, EAM is an E5/Suite-only capability).
- **Siblings (the other two E3 → E5 Intune differentiators):** `none--endpoint-privilege-management` and `none--microsoft-cloud-pki`. The Plan 1 → Plan 2 tier change (Remote Help, Advanced Analytics, Tunnel-for-MAM, FOTA, specialty devices) is a **separate** delta — see [[microsoft-intune-plan-2]] and the `intune-plan-1--intune-plan-2` folder.
- **Boundary — this is NOT app deployment in general.** Standard Win32 and line-of-business app packaging/deployment already exists in **Intune Plan 1**. This delta covers **only** the curated Enterprise App Catalog, Microsoft-hosted app content, prefilled packaging logic, and catalog auto-update. Do not credit this delta with "the ability to deploy Win32 apps" — that capability is present below E5.

## Citations

Derived from [[microsoft-intune-plan-2]]; underlying Microsoft sources are cited there. Primary:

| Claim | Source | Accessed |
|---|---|---|
| EAM lets admins discover, deploy, and keep up to date apps from the Enterprise App Catalog; catalog = prepared Microsoft/non-Microsoft Win32 apps, prepared as Win32 apps and **hosted by Microsoft**; requires a subscription **in addition to** Intune Plan 1 or Plan 2; standalone SKU or Microsoft Intune Suite; Windows apps only | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |
| Intune **prefills** install/uninstall commands, install time, restart behavior, return codes, system/user scope; detection rules (file size, file version, registry); device requirements | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |
| **Auto-update** for Enterprise App Catalog apps (Required assignment, Windows 10/11, no new app/supersedence needed); scope constraints (Required only, no phased rollout, no rollback/uninstall remediation, ESP/Autopilot blocking-app exclusion, conflict with other app types); Guided update supersedence alternative | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |
| App-update availability SLO — target 80–90% processed/available within 24 hours of ingestion; failed-automated-check apps go to manual validation | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |
| Enabling auto-update at assignment time (Step 6: Assignments) | https://learn.microsoft.com/intune/app-management/deployment/add-enterprise-catalog-app | 2026-07-15 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
