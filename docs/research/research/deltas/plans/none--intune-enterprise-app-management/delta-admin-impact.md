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

# Admin impact: (none) → Enterprise App Management

Enterprise App Management is an **admin-efficiency** capability: it reduces the effort of packaging, deploying, and updating Win32 apps by supplying a Microsoft-curated, Microsoft-hosted catalog with prefilled packaging and detection logic. There is no new end-user entitlement to enable — see delta-user-impact.md.

## Prerequisites / migration blockers (resolve first)

1. **Base Intune license required — EAM is an add-on, not standalone device management.** The Learn page states EAM "requires a subscription **in addition to** Microsoft Intune Plan 1 or Plan 2." In the M365 model this arrives as the Intune Suite capability set in E5; the base Intune tier (Plan 2 in E3) must already be present. Confirm every targeted user/device holds the base Intune license plus the Suite/EAM entitlement. See [[microsoft-intune-plan-2]] and [[prerequisite-patterns]].
2. **Windows-only scope.** The Enterprise App Catalog covers **Windows Win32 apps (exe/msi)** on Windows 10/11. Non-Windows estate gains nothing from this delta.
3. **Win32 deployment prerequisites inherited from Plan 1.** Catalog apps deploy through the standard Win32 app pipeline (Intune Management Extension, enrolled/managed Windows devices). These prerequisites are inherited from Intune Plan 1 and are unchanged by this delta.
4. **Vendor network rules for self-updating apps.** Some self-updating catalog apps require the tenant to have **network rules configured to allow updates from the app vendor**; validate outbound access before relying on auto-update for those apps.
5. **Third-party app licensing is the customer's responsibility.** Licensed (paid) apps can be obtained from the catalog, but purchasing the vendor license and distributing it remains the customer's responsibility — EAM does not confer app licenses.

## Reports to run before the transition

- **Current Win32 app packaging inventory / effort** — enumerate manually packaged Win32 and LOB apps, who maintains them, and their update cadence; this is the baseline EAM is meant to reduce. Identify which of these apps exist in the Enterprise App Catalog (candidates to migrate to catalog-sourced deployment + auto-update).
- **Update-workflow inventory** — existing supersedence relationships and manual update processes for Win32 apps, to plan which move to catalog auto-update vs. Guided update supersedence.
- **Assignment-type audit** — which app assignments are **Required** vs **Available**; only Required assignments are eligible for catalog auto-update.
- **Network/egress check** — confirm any vendor endpoints needed by self-updating catalog apps are reachable under existing network rules.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Browse the Enterprise App Catalog | In the Intune admin center, discover apps in the Enterprise App Catalog and select apps to add. | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management |
| Add a catalog app | Add the Enterprise App Catalog app; review Intune-prefilled install/detection/requirement settings and adjust where needed. | https://learn.microsoft.com/intune/app-management/deployment/add-enterprise-catalog-app |
| Assign the app | Assign as **Required** (eligible for auto-update) or **Available for enrolled devices** (existing update workflow). | https://learn.microsoft.com/intune/app-management/deployment/add-enterprise-catalog-app#step-6-assignments |
| Enable auto-update | For Required assignments, enable auto-update so Intune applies new catalog versions automatically (Windows 10/11); note no rollout rings, no rollback/uninstall remediation. | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management |
| Or use Guided update supersedence | Where you need to test updates before applying, use Guided update supersedence instead of auto-update to create a superseding app for each update. | https://learn.microsoft.com/intune/app-management/deployment/update-enterprise-supersedence |

## Downgrade note (loss direction: Enterprise App Management → none)

Removing EAM (e.g., E5 → E3) removes access to the Enterprise App Catalog, catalog auto-update, and Microsoft-hosted catalog content. **Apps already deployed to devices persist** — removal is not a device wipe. However, admins lose ongoing catalog-sourced updates: previously catalog-managed apps must revert to **manual Win32 packaging and supersedence** to keep receiving updates. Plan the manual update path for any business-critical app currently maintained via catalog auto-update before the entitlement lapses.

## Citations

Claims derive from [[microsoft-intune-plan-2]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| EAM requires a subscription in addition to Intune Plan 1 or Plan 2; standalone SKU or Microsoft Intune Suite; Windows apps only; catalog apps hosted by Microsoft | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |
| Auto-update (Required assignments, Windows 10/11) and its constraints; Guided update supersedence as the test-before-apply alternative; self-updating apps may need vendor network rules | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |
| Adding a catalog app and enabling auto-update at assignment time (Step 6: Assignments) | https://learn.microsoft.com/intune/app-management/deployment/add-enterprise-catalog-app | 2026-07-15 |
| Guided update supersedence workflow | https://learn.microsoft.com/intune/app-management/deployment/update-enterprise-supersedence | 2026-07-15 |
| Licensed apps available from catalog; customer responsible for purchasing vendor license | https://learn.microsoft.com/intune/app-management/deployment/enterprise-app-management | 2026-07-15 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
