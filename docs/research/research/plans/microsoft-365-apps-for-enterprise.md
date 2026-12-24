# Microsoft 365 Apps for enterprise

**Exact Microsoft name:** Microsoft 365 Apps for enterprise — service plan `OFFICESUBSCRIPTION` (GUID `43de0ff5-c92c-492b-9116-175376d08c38`). **Legacy name(s):** "Office 365 ProPlus" (renamed to Microsoft 365 Apps for enterprise starting Version 2004, April 2020); friendly name "Microsoft 365 Apps for Enterprise" in the licensing reference.
**Type:** Component plan (canonical). Authoritative feature set for Microsoft 365 Apps for enterprise wherever it appears (Microsoft 365 E3/E5, Office 365 E3/E5, and the standalone Microsoft 365 Apps for enterprise SKU). Bundle and delta research reference this file; they do not re-document these features.
**Classification reference:** [[feature-classification]] — the Apps-for-business → Apps-for-enterprise delta is mostly admin-facing manageability (full Group Policy, SCA as standard, ODT/servicing) plus a few user-facing Excel/roaming features.

> **Scope notes — delta axes.**
> 1. **Downward: Microsoft 365 Apps for business → Apps for enterprise.** The enterprise client adds (over [[microsoft-365-apps-for-business]]): full **Group Policy support** for client apps (business is limited to web-app + privacy policies), **Shared Computer Activation** as a standard entitlement (not bundle-gated as it is for business), **3D Maps / Power Query** in Excel, **Roaming settings**, **Database Compare / Excel Spreadsheet Compare / Excel Spreadsheet Inquire / Office Telemetry**, **Multilingual UI**, **ActiveX/BHO add-in support**, **manual + automatic sensitivity labeling** (auto-labeling is E5-tier), **InfoPath**, **desktop virtualization (VDI) use rights**, and uncapped seat scaling. See [[microsoft-365-apps-for-business]] which lists these under "Not included."
> 2. **Bundle-context caveat.** Several of these (SCA, VDI rights, manual sensitivity labeling, "Tap to find and reuse," blocking cloud-based file storage) are *also* present in **Microsoft 365 Business Premium** (which ships Apps for business) because Premium adds the supporting entitlements — so for the Standard→Premium comparison they are bundle-context items, but for the canonical Apps-for-business plan they are absent. See [[microsoft-365-apps-for-business]] scope note 2 and [[bundle-level-features]].
> 3. **Headline manageability blockers.** Full client-app Group Policy and SCA-by-default are the enterprise client's defining admin capabilities; the Office Deployment Tool (ODT) + servicing channels are the deployment model. See Prerequisites.

---

## Applications included (desktop, via Click-to-Run)

Same core app set as [[microsoft-365-apps-for-business]] (Word, Excel, PowerPoint, OneNote, Outlook on Windows + Mac; Access and Publisher Windows-only; Office Mobile; Teams installable but not a bundled service plan in standalone Apps for enterprise). **Publisher retirement (resolved 2026-06-23):** Microsoft Publisher is no longer supported for Microsoft 365 subscribers after October 2026 (subscription Publisher can no longer open/edit .pub files thereafter); perpetual Publisher LTSC 2021 reaches end of support 2026-10-13 (https://learn.microsoft.com/lifecycle/products/publisher-ltsc-2021). This does not affect the Apps-for-business → Apps-for-enterprise delta (Publisher is in both). The application-level addition over Apps for business:

| Application | Availability | Classification |
|---|---|---|
| **Microsoft InfoPath** | Included in Apps for enterprise / Office 365 E3/E5 — **not** in Apps for business | user-facing |

Mac note: Publisher, Access, and InfoPath are not available on Mac (Windows-only), same as business.

---

## Install, activation, and offline limits (features)

| Limit | Value | Classification |
|---|---|---|
| Installs per user | 5 PCs or Macs **+** 5 tablets **+** 5 phones (identical to Apps for business) | user-facing |
| Auto-deactivation | Installing on > 10 devices auto-deactivates the least-recently-used device (Windows) | user-facing |
| Offline grace | Functional if the device connects at least once every 30 days; beyond 30 days → reduced-functionality (or viewer) mode until reconnect | user-facing |
| **Shared Computer Activation** | **Standard capability** — installs on a shared device for multiple users; each user gets a per-user licensing token valid 30 days, auto-renewed; SCA installs do **not** count against the 5-device limit. Required for RDS and multi-user VDI. | admin-facing |
| **Device-Based Licensing** | Available for Apps for enterprise — license assigned to the device (Entra-joined); any signed-in user can use the apps; no per-user activation or Entra account required. Not available on the business plan. | admin-facing |

> The 5 PC/5 Mac/5 mobile per-user shared install allowance is the same per-user entitlement as the business plan; the enterprise differentiator is that **SCA and device-based licensing are first-class activation modes** (business only supports SCA when delivered via Business Premium, and has no device-based licensing).

---

## Features INCLUDED (gained over [[microsoft-365-apps-for-business]])

### Management — admin-facing
- **Full Group Policy support for client apps** (business is limited to web-app + privacy policies, footnote 11). Uses the Office ADMX/ADML templates under Computer Configuration\\Policies\\Administrative Templates\\Microsoft Office 2016 (Machine).
- **Cloud Policy support** (full; business is limited to web-app policies, footnote 11/12).
- **Shared Computer Activation as a standard plan entitlement** (any plan including Apps for enterprise supports SCA; can be enabled via GPO, ODT `SharedComputerLicensing=1`, registry, or SARA — note business plans cannot enable SCA via GPO).
- **Office Deployment Tool (ODT) deployment** — `setup.exe /configure configuration.xml` for on-prem + cloud install/update from a local source or CDN; Office Customization Tool (config.office.com), Configuration Manager, and Intune deployment paths.
- **Servicing / update channels** — Current Channel (newest features, no set schedule), Monthly Enterprise Channel (second Tuesday monthly, predictable), Semi-Annual Enterprise Channel (six-monthly, Jan/Jul; **FLAGGED**: from July 2026 Semi-Annual Enterprise Channel begins receiving feature+security updates monthly per Microsoft's update-channel notice). Channel changes happen via the update engine (no reinstall). Cloud update + update validation available via the Microsoft 365 Apps admin center.
- **Office Telemetry** (admin-facing) — not in business.
- **Support for blocking cloud-based file storage** (Windows; admin-facing) — present in business only via Business Premium.
- **Volume activation (KMS/MAK)** — limited: only on Windows Server 2008 R2+ with the RDS role enabled or Windows To Go installations; users must be licensed for Apps for enterprise (footnote 22). Not general desktop volume activation.

### Productivity / client — user-facing (Windows unless noted)
- **Excel 3D Maps (Power Map)** — not in business.
- **Excel Power Query** (as a classified included feature; downloadable add-in otherwise) — not in business.
- **Roaming settings** — not in business.
- **Database Compare, Excel Spreadsheet Compare, Excel Spreadsheet Inquire** — not in business.
- **Multilingual user interface (MUI)** — present in business only in Standard/Premium suite context, absent from standalone Apps for business.
- **Office Add-in ActiveX / BHO support** — present in business only in suite context, absent standalone.

### Information protection — both
- **Manual sensitivity labeling** in Office apps (requires a Purview Information Protection entitlement; in E3/E5 it rides on the suite). Business has this only in Premium (AIP P1).
- **Automatic sensitivity labeling** in Office apps — **E5-tier only** (requires M365 E5 / Office 365 E5 / EMS E5 / M365 E5 Information Protection & Governance, footnote 15). Apps for enterprise enables the capability surface; auto-labeling itself is an E5 entitlement. Not in Business Premium. Hard tier gate.

### Virtualization — admin-facing
- **Desktop virtualization (VDI) use rights** (footnote 7). Apps for enterprise supports user-dedicated VDI; RDS only when obtained through Volume Licensing or CSP and only via SCA. Not in standalone Apps for business (Business Premium has VDI rights via its SCA entitlement).

### Seat scaling — admin-facing
- **Uncapped seats** — Apps for enterprise is not subject to the Business family ≤300-seat cap that bounds Apps for business.

---

## Microsoft 365 Apps for business baseline (defines the downward delta)

Apps for business ([[microsoft-365-apps-for-business]]) provides the same desktop app set (minus InfoPath), the same 5+5+5 install allowance, Click-to-Run updates with channel control, and **limited** Group Policy / Cloud Policy (web-app + privacy policies only). It lacks full client-app GPO, standard SCA (only via Business Premium), device-based licensing, 3D Maps, Power Query, Roaming settings, Database/Spreadsheet Compare, Office Telemetry, MUI/ActiveX/BHO (standalone), InfoPath, VDI rights (standalone), and auto/manual sensitivity labeling (standalone). Those are the Apps-for-business → Apps-for-enterprise gains above.

---

## Features NOT included (define the delta to E5-tier capabilities)

| Feature | Where it lives | Classification |
|---|---|---|
| **Automatic sensitivity labeling** in Office apps | E5-tier Information Protection (M365 E5 / O365 E5 / EMS E5 / M365 E5 IP&G) — Apps for enterprise alone is insufficient | both |
| Premium compliance (Premium eDiscovery, Customer Key, etc.) | E5 compliance family — not an Office-client feature | admin-facing |

> The Apps-for-enterprise client is the *same* in E3 and E5; the E3 → E5 office-client delta is essentially **automatic sensitivity labeling** (the auto-labeling entitlement), not the client binaries.

---

## Prerequisites / migration blockers

- **Shared Computer Activation prerequisites (admin):** needs reliable internet for the device to reach the Office Licensing Service (30-day token renewal); for non-persistent VDI, configure licensing-token roaming (ODT/GPO/registry). RDS/multi-user requires SCA. Apps for **business** cannot enable SCA via Group Policy (use ODT/registry/SARA) and only supports it via Business Premium — the enterprise plan removes that constraint.
- **Automatic sensitivity labeling requires an E5-tier Information Protection entitlement** (footnote 15). Apps for enterprise alone (e.g., in E3) does not grant auto-labeling. Hard tier gate.
- **Manual sensitivity labeling requires a Purview Information Protection / AIP entitlement** (present in E3/E5 suites; the standalone AIP add-in can enable it elsewhere).
- **Group Policy management requires the current Office ADMX/ADML templates** deployed to AD; a GPO that sets the update channel overrides ODT channel settings.
- **Device-based licensing requires the device to be synced to Microsoft Entra ID.**
- **Volume activation (KMS/MAK)** is restricted to Windows Server (RDS role) / Windows To Go scenarios with licensed Apps-for-enterprise users (footnote 22) — not a general perpetual-style volume activation.
- **Desktop apps connecting to Exchange/SharePoint Online** require the user to also be licensed for those workloads.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Service plan OFFICESUBSCRIPTION = Microsoft 365 Apps for enterprise, GUID 43de0ff5-c92c-492b-9116-175376d08c38; present in Office 365 E3 / E5 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Feature table: 3D Maps, Power Query, Roaming settings, full Group Policy, SCA, Database/Spreadsheet Compare, Office Telemetry, MUI, ActiveX/BHO = Apps for enterprise Yes / Apps for business No; manual labeling enterprise Yes; auto labeling footnote 15 (E5-tier); VDI footnote 7; volume activation footnote 22; InfoPath E3/E5 only; SCA footnote 8 (not Business Standard) | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability | 2026-06-19 |
| SCA supported on any plan including Apps for enterprise; Business Premium is only business plan with SCA; Apps for business cannot enable SCA via Group Policy; 30-day token, no count against 5-device limit; ODT SharedComputerLicensing=1 | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation | 2026-06-19 |
| Licensing modes: subscription user-based (5+5+5), Shared Computer Activation (RDS/VDI), Device-Based Licensing (device synced to Entra) | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#licensing-modes | 2026-06-19 |
| Update channels: Current / Monthly Enterprise (2nd Tuesday) / Semi-Annual Enterprise (Jan & Jul); July 2026 change — Semi-Annual moves to monthly updates; channel change via update engine | https://learn.microsoft.com/microsoft-365-apps/updates/overview-update-channels | 2026-06-19 |
| ODT deployment (setup.exe /configure configuration.xml), Office Customization Tool, Configuration Manager, Intune; choose-how-to-manage-updates | https://learn.microsoft.com/microsoft-365-apps/deploy/plan-microsoft-365-apps#step-2---choose-how-to-manage-updates | 2026-06-19 |
| Office 365 ProPlus renamed to Microsoft 365 Apps for enterprise (Version 2004, April 2020) | https://learn.microsoft.com/microsoft-365-apps/deploy/whats-new#may-2020 | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
