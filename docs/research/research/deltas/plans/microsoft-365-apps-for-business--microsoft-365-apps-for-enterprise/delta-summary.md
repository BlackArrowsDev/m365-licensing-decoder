---
delta_type: plan
workload: Office productivity apps
from_key: microsoft-365-apps-for-business
from_sku: OFFICE_BUSINESS
to_key: microsoft-365-apps-for-enterprise
to_sku: OFFICESUBSCRIPTION
direction: upgrade
source_plan_files:
  - research/plans/microsoft-365-apps-for-business.md
  - research/plans/microsoft-365-apps-for-enterprise.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: Microsoft 365 Apps for business → Microsoft 365 Apps for enterprise

**What this is:** the Office desktop-client diff between two **present, full** Office app plans — Microsoft 365 Apps for business (`OFFICE_BUSINESS`, in Business Standard / Business Premium and the standalone SKU) and Microsoft 365 Apps for enterprise (`OFFICESUBSCRIPTION`, legacy "Office 365 ProPlus", in Microsoft 365 / Office 365 E3 and E5 and the standalone SKU). Neither is `none`; both deliver the same core desktop apps. The delta is predominantly **admin-facing manageability** (full Group Policy, SCA-by-default, device-based licensing, ODT/servicing) plus a few **user-facing** Excel/roaming features and **InfoPath**.

This is the reusable building block the app joins to whenever a bundle pair has `microsoft-365-apps-for-business` on one side and `microsoft-365-apps-for-enterprise` on the other — most importantly **Business Standard / Business Premium → E3 / E5** on the Office-client axis. Feature definitions are not restated — see [[microsoft-365-apps-for-business]] and [[microsoft-365-apps-for-enterprise]].

> **Canonical-plan caveat (carry, do not resolve).** Microsoft's feature table gives **different capabilities to standalone "Apps for business" vs. the same apps inside Business Standard/Premium**. Several enterprise-only items below (Shared Computer Activation, VDI rights, manual sensitivity labeling, Multilingual UI, ActiveX/BHO, "Tap to find and reuse," blocking cloud-based file storage) are *also* present in **Business Premium** because Premium adds the supporting suite entitlements (e.g., AIP P1). This delta documents the **canonical Apps-for-business plan baseline**; the within-Business Standard→Premium variance is a bundle-context matter handled in the bundle derivation, not here. See [[microsoft-365-apps-for-business]] scope note 2.

## Capabilities gained (Apps for business → Apps for enterprise)

| Capability | Classification |
|---|---|
| **Full Group Policy support for client apps** (business is limited to web-app + privacy policies) — Office ADMX/ADML templates | admin-facing |
| **Cloud Policy support** (full; business is limited to web-app policies) | admin-facing |
| **Shared Computer Activation as a standard plan entitlement** (any plan incl. Apps for enterprise; enable via GPO, ODT `SharedComputerLicensing=1`, registry, or SARA — business cannot enable SCA via GPO and only via Business Premium) | admin-facing |
| **Device-Based Licensing** (license assigned to an Entra-joined device; any signed-in user; no per-user activation or Entra account) | admin-facing |
| **Office Deployment Tool (ODT) deployment** (`setup.exe /configure configuration.xml`; Office Customization Tool, Configuration Manager, Intune) | admin-facing |
| **Servicing / update channel control** (Current / Monthly Enterprise / Semi-Annual Enterprise) | admin-facing |
| **Office Telemetry** | admin-facing |
| **Support for blocking cloud-based file storage** (Windows; in business only via Business Premium) | admin-facing |
| **Excel 3D Maps (Power Map)** | user-facing |
| **Excel Power Query** (as a classified included feature) | user-facing |
| **Roaming settings** | user-facing |
| **Database Compare, Excel Spreadsheet Compare, Excel Spreadsheet Inquire** | user/admin-facing |
| **Multilingual user interface (MUI)** (in business only in Standard/Premium suite context; absent from standalone) | user-facing |
| **Office Add-in ActiveX / BHO support** (in business only in suite context; absent standalone) | user-facing |
| **Microsoft InfoPath** (not in Apps for business) | user-facing |
| **Manual sensitivity labeling** in Office apps (requires a Purview IP / AIP entitlement; business has this only in Premium via AIP P1) | both |
| **Automatic sensitivity labeling** surface in Office apps — **E5-tier gate**, see below | both |
| **Desktop virtualization (VDI) use rights** (standalone business lacks these; Business Premium has them via SCA) | admin-facing |
| **Volume activation (KMS/MAK)** — limited to Windows Server (RDS role) / Windows To Go with licensed Apps-for-enterprise users (footnote 22); not general desktop volume activation | admin-facing |

## Limits / thresholds (exact values)

| Limit | Apps for business | Apps for enterprise |
|---|---|---|
| Installs per user | 5 PCs or Macs **+** 5 tablets **+** 5 phones | 5 PCs or Macs **+** 5 tablets **+** 5 phones (identical) |
| Auto-deactivation | > 10 devices auto-deactivates least-recently-used (Windows) | > 10 devices auto-deactivates least-recently-used (Windows) — identical |
| Offline grace | Connect at least once every 30 days; beyond 30 days → reduced-functionality mode | Connect at least once every 30 days; beyond 30 days → reduced-functionality (or viewer) mode |
| Shared Computer Activation token | n/a as a standard entitlement (business gets SCA only via Business Premium) | Per-user licensing token valid **30 days**, auto-renewed; SCA installs do **not** count against the 5-device limit |
| Seat scaling | Business family **≤ 300 seats** | **Uncapped** |

> The 5+5+5 per-user install allowance is **identical** on both plans — it is not a delta. The enterprise differentiators are SCA/device-based licensing as first-class activation modes and the removal of the ≤ 300-seat cap. The seat-cap removal is a **family-boundary** matter (Business → Enterprise) — surfaced here for completeness but tracked in `research/deltas/families/business--enterprise/`; do not double-count it as an Apps-plan capability gain.

## Capabilities lost (Apps for business → Apps for enterprise)

**None.** Apps for enterprise is a strict superset of the Apps for business desktop-client feature set (same core app binaries; same install allowance). This is a clean upgrade on the Office-client dimension.

## Not affected by this delta (define the upward boundary)

- **Automatic sensitivity labeling** is listed as a gain only in the sense that Apps for enterprise exposes the capability surface; the **auto-labeling entitlement itself is E5-tier** (M365 E5 / Office 365 E5 / EMS E5 / M365 E5 Information Protection & Governance, footnote 15). Apps for enterprise **alone** (e.g., in E3) does **not** grant automatic labeling. Hard tier gate — the E3 → E5 office-client delta is essentially this entitlement, not the client binaries (the client is the same in E3 and E5).
- **Premium compliance** (Premium eDiscovery, Customer Key, etc.) is an E5 compliance-family matter, not an Office-client feature.
- The same core desktop apps (Word, Excel, PowerPoint, OneNote, Outlook; Access/Publisher Windows-only; Office Mobile) are present on both plans and are not a delta. Publisher is in both (retirement after October 2026 affects both equally — see [[microsoft-365-apps-for-enterprise]]).

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary cross-plan sources:

| Claim | Source | Accessed |
|---|---|---|
| Feature table: 3D Maps, Power Query, Roaming settings, full Group Policy, SCA, Database/Spreadsheet Compare, Office Telemetry, MUI, ActiveX/BHO = Apps for enterprise Yes / Apps for business No; manual labeling enterprise Yes; auto labeling footnote 15 (E5-tier); VDI footnote 7; volume activation footnote 22; InfoPath E3/E5 only; SCA footnote 8 (not Business Standard) | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability | 2026-06-19 |
| Service plan OFFICESUBSCRIPTION = Microsoft 365 Apps for enterprise (GUID 43de0ff5-c92c-492b-9116-175376d08c38); present in Office 365 E3 / E5 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| SCA on any plan incl. Apps for enterprise; Business Premium only business plan with SCA; Apps for business cannot enable SCA via Group Policy; 30-day token; no count against 5-device limit; ODT SharedComputerLicensing=1 | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation | 2026-06-19 |
| Licensing modes: subscription user-based (5+5+5), Shared Computer Activation (RDS/VDI), Device-Based Licensing (device synced to Entra) | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#licensing-modes | 2026-06-19 |
| Install limit 5 PC/Mac + 5 tablets + 5 phones; auto-deactivation past 10 (Windows); 30-day offline reduced-functionality | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#activating-microsoft-365-apps | 2026-06-15 |
| Update channels: Current / Monthly Enterprise (2nd Tuesday) / Semi-Annual Enterprise (Jan & Jul); ODT deployment | https://learn.microsoft.com/microsoft-365-apps/updates/overview-update-channels | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
