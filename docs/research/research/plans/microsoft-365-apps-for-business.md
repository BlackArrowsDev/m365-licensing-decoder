# Microsoft 365 Apps for business

**Exact Microsoft name:** Microsoft 365 Apps for business — service plan `OFFICE_BUSINESS` (legacy: "Office 365 Business"; "Office 365 ProPlus" is the *enterprise* sibling).
**Type:** Component plan (canonical). This file is the authoritative feature set for the Microsoft 365 Apps for business service plan wherever it appears (Microsoft 365 Business Standard, Business Premium, and the standalone Microsoft 365 Apps for business SKU). Business Basic does **not** include it (web/mobile apps only). Bundle and delta research reference this file.
**Classification reference:** [[feature-classification]]

> **Scope notes.**
> 1. **The enterprise sibling is the tier axis.** Business bundles carry **Apps for business** (`OFFICE_BUSINESS`); Microsoft 365 / Office 365 E3 and E5 carry **Microsoft 365 Apps for enterprise** (`OFFICESUBSCRIPTION`). Apps-for-enterprise-only capabilities are listed under "Not included" because they define the Apps for business → Apps for enterprise delta.
> 2. **FLAGGED divergence — canonical-plan assumption does not hold cleanly (same pattern as [[exchange-online-plan-1]]).** Microsoft's own feature table gives **different capabilities to standalone "Apps for business" vs. the same apps inside "Business Standard and Premium," and again splits Standard vs. Premium.** Examples: Shared Computer Activation, desktop virtualization (VDI) rights, manual sensitivity labeling, multilingual UI, ActiveX/BHO add-in support, and "Tap to find and reuse content" are **absent from standalone Apps for business**, present in **Business Premium**, and several are **absent from Business Standard**. The cause is that some of these are gated by other suite entitlements (e.g., AIP P1 in Premium) rather than by the Office apps plan itself. This file documents the baseline and records the Standard/Premium/Enterprise variance explicitly; it does not assume uniformity. Reconcile in bundle composition research.
> 3. **Publisher retirement — FLAGGED.** The feature table still lists Microsoft Publisher as included (Windows only). Microsoft has separately announced Publisher's retirement (reported October 2026). Treat Publisher as currently included but verify the retirement date against a dedicated source before relying on it in a delta. Not asserted here.

---

## Applications included (desktop, via Click-to-Run)

| Application | Availability | Classification |
|---|---|---|
| Word, Excel, PowerPoint, OneNote, Outlook | Windows and Mac | user-facing |
| Access | **Windows only** (not on Mac) | user-facing |
| Publisher | **Windows only** (not on Mac) — see retirement flag | user-facing |
| Microsoft Teams | Included (separate service plan; see Teams plan file) | user-facing |
| Office Mobile (iPad/iPhone/Android) | Included; tablet editing free on screens ≤ 10.9" | user-facing |
| InfoPath | **Not included** (Office 365 E3/E5 only) | — |

Apps are updated regularly (as often as monthly) via Click-to-Run on configurable update channels.

---

## Install, activation, and offline limits (features)

| Limit | Value | Classification |
|---|---|---|
| Installs per user | 5 PCs or Macs **+** 5 tablets **+** 5 phones | user-facing |
| Auto-deactivation | Installing on > 10 devices auto-deactivates the least-recently-used device (Windows only) | user-facing |
| Offline grace | Fully functional if the device connects to the internet at least once every 30 days; beyond 30 days → reduced-functionality mode until reconnect | user-facing |
| Activation model | Per-user product-key activation (online). Shared Computer Activation is a separate capability — **not** in standalone Apps for business; see below | admin-facing |

---

## Features INCLUDED (baseline Apps for business)

### Productivity / client — user-facing
- Full desktop Word, Excel, PowerPoint, OneNote, Outlook (Win/Mac); Access & Publisher (Win)
- Windows 10/11 apps; Apps for Mac; Outlook for Android; Office Mobile (iOS/Android)
- PowerPivot for Excel (Windows)
- Automated user account provisioning; client push deployment; offline support for client apps
- Client support for on-premises Exchange and on-premises SharePoint; control of software updates
- Information Rights Management (consume/apply, requires AIP entitlement — see prerequisites)

### Management — admin-facing
- Group Policy support — **limited** (footnote: limited to policies for web apps and privacy policies for client apps)
- Cloud Policy support — limited (web-app policies)
- Update-channel control (Current / Monthly Enterprise / Semi-Annual)

### Present in Business Standard AND Premium (suite context adds these over standalone Apps for business) — see flagged divergence
- Multilingual user interface (user-facing)
- Office Add-in ActiveX / BHO support (user-facing)

### Present in Business PREMIUM only (NOT Business Standard, NOT standalone Apps for business)
- Shared Computer Activation (admin-facing) — Business Premium is the **only** Business plan that supports SCA; enables RDS/VDI/multi-user-per-device scenarios
- Desktop virtualization (VDI) use rights (admin-facing)
- Manual sensitivity labeling in Office apps (both) — rides on Business Premium's AIP P1
- Tap to find and reuse content (user-facing)
- Support for blocking cloud-based file storage (admin-facing)

---

## Features NOT included in Apps for business (define the Apps for business → Apps for enterprise / E3·E5 delta)

| Feature | Where it lives | Classification |
|---|---|---|
| Excel **3D Maps** (Power Map) | Apps for enterprise (E3/E5) | user-facing |
| Excel **Power Query** (as classified by Microsoft; downloadable add-in otherwise) | Apps for enterprise (E3/E5) | user-facing |
| **Database Compare, Excel Spreadsheet Compare, Excel Spreadsheet Inquire, Office Telemetry** | Apps for enterprise (E3/E5) | user/admin-facing |
| **Roaming settings** | Apps for enterprise (E3/E5) | user-facing |
| **Automatic** sensitivity labeling in Office apps | Apps for enterprise + **E5-tier** (requires M365 E5 / Office 365 E5 / EMS E5 / M365 E5 Information Protection & Governance). **Not in Business Premium** | both |
| Full **Group Policy support** for client apps | Apps for enterprise (E3/E5) — Business is limited to web-app + privacy policies | admin-facing |
| **InfoPath** | Office 365 E3/E5 | user-facing |
| Volume activation (KMS/MAK) | Perpetual Office only — not in any subscription plan (noted for completeness) | admin-facing |
| Seat scaling | Apps for business is for the Business family (≤ 300 seats); Apps for enterprise is uncapped | admin-facing |

> **Within-Business split (Standard → Premium gain), not a Plan-tier delta but a bundle-context delta:** Shared Computer Activation, VDI rights, manual sensitivity labeling, "Tap to find and reuse," and blocking cloud-based file storage are absent in Business Standard but present in Business Premium. Document these in the Business Standard ↔ Business Premium derivation, not as Apps-plan-tier features.

---

## Feature-level prerequisites

- **Shared Computer Activation:** requires a plan that supports it — Apps for enterprise (E3/E5), a Project/Visio desktop plan, or **Microsoft 365 Business Premium**. Standalone Apps for business and Business Standard do **not** support SCA. Cannot be enabled via Group Policy on Apps for business (use ODT/registry/SARA). RDS/VDI deployment requires SCA. See [[prerequisite-patterns]].
- **Manual sensitivity labeling in Office apps:** requires an AIP/Purview Information Protection entitlement. Available in Business Premium (AIP P1); the standalone AIP add-in can enable it elsewhere. See [[bundle-level-features]] finding F5.
- **Automatic sensitivity labeling:** requires E5-tier Information Protection (not available in Business Premium). Hard tier gate.
- **IRM (consume/protect):** requires Azure Information Protection (standalone or in a suite).
- **Desktop apps connecting to Exchange/SharePoint Online:** require the user to also be licensed for those workloads.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Apps feature availability table (apps included; InfoPath E3/E5 only; SCA, VDI, manual/auto sensitivity labeling, roaming, 3D Maps, Power Query, GPO scope, MUI, ActiveX/BHO, Tap; Standard vs Premium footnote 8/21; auto-labeling E5 footnote 15/16) | https://learn.microsoft.com/office365/servicedescriptions/office-applications-service-description/office-applications-service-description#feature-availability | 2026-06-15 |
| Install limit 5 PC/Mac + 5 tablets + 5 phones; auto-deactivation past 10 (Windows); 30-day offline reduced-functionality | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-licensing-activation-microsoft-365-apps#activating-microsoft-365-apps | 2026-06-15 |
| Shared Computer Activation supported on Apps for enterprise, Project/Visio desktop, and **Business Premium only** (not Business Standard); GPO cannot enable SCA on Apps for business | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation | 2026-06-15 |
| RDS/VDI deployment requires SCA; Business Premium SCA is a Business Premium entitlement, not a general Apps-for-business feature | https://learn.microsoft.com/microsoft-365-apps/deploy/deploy-microsoft-365-apps-remote-desktop-services | 2026-06-15 |
| Business bundle app inclusion (desktop apps; Access/Publisher PC-only; 5-device install; 1 TB OneDrive) | https://learn.microsoft.com/microsoft-365/admin/admin-overview/what-is-microsoft-365-for-business | 2026-06-15 |

*Created 2026-06-15. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-15 (6-month rule).*
