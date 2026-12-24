# Microsoft 365 Business Premium

**Exact Microsoft name:** Microsoft 365 Business Premium (formerly Microsoft 365 Business).
**Family:** Business (≤ 300 seats, combined-family cap). See [[bundle-families]].
**SKU identifiers:** with-Teams = `SPB` (`cbdc14ab-d96c-4c30-b9f4-6ada7cdc1d46`); no-Teams = `Microsoft_365_Business_Premium_(no Teams)` (`00e1ec7b-e4a3-40d1-9441-b69b597ab222`).
**Purpose of this file:** composition only. Component-plan features are **not** re-documented here. Source: [[business-family-plan-roster]] (Microsoft licensing service-plan reference, 2026-06-15).

> **Teams variants:** with-Teams includes `Microsoft Teams (TEAMS1)`; no-Teams omits it. Otherwise identical.

---

## Composition relative to Business Standard

Premium = **everything in [[m365-business-standard]]**, **plus** the security / identity / management / OS layer:

> **key/sku convention** (per docs/decisions/2026-06-17-composition-keys-and-delta-naming.md): `key` = friendly slug (the app's join key + delta-folder name); `sku` = Microsoft service-plan string ID. Rows that **replace** a Standard baseline show the baseline key they supersede.

| Added workload | key | sku | Plan / tier | Plan file |
|---|---|---|---|---|
| Identity & access | `entra-id-p1` | `AAD_PREMIUM` | **Microsoft Entra ID P1** — replaces `entra-id-free` | [[microsoft-entra-id-p1]] |
| Device management | `intune-plan-1` | `INTUNE_A` | **Microsoft Intune Plan 1** — replaces `basic-mobility-security` | [[microsoft-intune-plan-1]] |
| Endpoint security | `defender-for-business` | `MDE_SMB` | **Microsoft Defender for Business** | [[microsoft-defender-for-business]] |
| Email/collab security | `defender-for-office-365-plan-1` | `ATP_ENTERPRISE` | **Microsoft Defender for Office 365 Plan 1** | [[microsoft-defender-for-office-365-plan-1]] |
| Information protection | `azure-information-protection-p1` | `RMS_S_PREMIUM` (+ `RMS_S_ENTERPRISE`, replaces `azure-rms-basic`) | **Azure Information Protection P1** + Azure RMS enterprise | [[azure-information-protection-p1]] |
| Email archiving | `exchange-online-archiving` | `EXCHANGE_S_ARCHIVE_ADDON` | **Exchange Online Archiving** — auto-expand to 1.5 TB + holds | [[exchange-online-archiving]] |
| Data loss prevention | `data-loss-prevention` | `BPOS_S_DlpAddOn` | Data Loss Prevention | (via Purview — pending) |
| MFA | `mfa` | `MFA_PREMIUM` | Microsoft Azure Multi-Factor Authentication (rides with Entra P1) | [[microsoft-entra-id-p1]] |
| Cloud app discovery | `cloud-app-discovery` | `ADALLOM_S_DISCOVERY` | Microsoft Defender for Cloud Apps **Discovery** | (subset — see [[microsoft-defender-for-cloud-apps]]) |
| Compliance | `purview-discovery` | `PURVIEW_DISCOVERY` (+ `EXCHANGE_S_FOUNDATION`) | Purview Discovery; Exchange Foundation | (pending) |
| Print | `universal-print` | `UNIVERSAL_PRINT_01` | Universal Print | (Tier 3 — pending) |
| App activation | `office-shared-computer-activation` | `OFFICE_SHARED_COMPUTER_ACTIVATION` | Office Shared Computer Activation | [[microsoft-365-apps-for-business]] |
| MSP mgmt | `lighthouse-partner-plan1` | `M365_LIGHTHOUSE_PARTNER_PLAN1` | Microsoft 365 Lighthouse Partner Plan 1 — Basic/Standard carry only Customer Plan 1 (`M365_LIGHTHOUSE_CUSTOMER_PLAN1`), so Premium adds Partner Plan 1 (there is no "Lighthouse Plan 2") | (Tier 3 — pending) |
| Video | `stream-o365-e1` | `STREAM_O365_E1` | Stream for Office 365 E1 (vs Standard's SMB) | (Tier 2 — pending) |

> **Corrections (verified 2026-06-16):**
> - **Project:** `PROJECT_O365_P3` grants only view-only / basic-edit access to Project for the web (→ **Microsoft Planner**, 2025-08-01); **full Microsoft Project is NOT included** in Business Premium. Not a meaningful Project tier over Basic/Standard. Creating projects/roadmaps requires a separate Project Plan.
> - **Microsoft Invoicing** is retired ("no longer available"); the `DYN365BC_MS_INVOICING` service plan is a legacy remnant, not an active inclusion.

Unchanged from Standard: Exchange Online (Plan 1) + OneDrive 1 TB, SharePoint (Plan 1), Office for the Web, **Microsoft 365 Apps for business** (now with SCA/VDI/manual-labeling unlocked — see reconciliation), Teams, and all Tier 2/3 productivity plans.

---

## Bundle-level features (not attributable to a component-plan SKU)

- **Windows 10/11 Business OS step-up entitlement** — key `windows-business`, sku `WINBIZ`. Per the resolved decision record, this is the narrower **Windows 10/11 Business** right — **not** Windows Enterprise (which is E3/E5, key `windows-enterprise`). See [[bundle-level-features]] and docs/decisions/2026-05-28-windows-enterprise-entitlement-scope.md.
- **Windows Update for Business Deployment Service** — key `wufb-deployment-service`, sku `WINDOWSUPDATEFORBUSINESS_DEPLOYMENTSERVICE` — managed Windows update orchestration (quality/feature/driver update rings, expedite, pause/rollback, reporting). Delivered through **Windows Autopatch**, accessed from the Intune admin center. As of the April 2025 Autopatch change, Business Premium carries the **Autopatch entitlement**; the capability decomposes into **Intune Plan 1 + Entra ID P1 + the Autopatch entitlement**, all present in Premium. **Per-user license floor, not a tenant-wide switch:** every in-scope user must hold Intune + Entra ID P1 + an Autopatch-bearing license, and devices must be Intune-enrolled and Entra-joined/hybrid-joined (Entra *registered* devices are excluded from Autopatch-backed policies). Support requests within Autopatch are E3+/F3 only — **not** Business Premium. See [[prerequisite-patterns]] and the `none--wufb-deployment-service` bundle-feature delta. Verified 2026-06-18.
- **Exchange Online Archiving inclusion** — bundle-level rollup of an underlying plan behavior; included here (no add-on), unlike Basic/Standard. See [[exchange-online-archiving]].

**July 2026 packaging update (staged 2026-07-09, PENDING RE-VALIDATION):**

- **+50 GB email storage (bundle-level).** Primary mailbox rises from **50 GB → 100 GB** (additive; archive unchanged at 1.5 TB auto-expand). Premium **is** included in the +50 GB update (packaging page lists it alongside Basic/Standard). **Evidenced but NOT yet authoritatively confirmed** — Exchange Online limits table still shows Business Premium = 50 GB as of 2026-07-09 (doc lag); do not promote until it updates. Investigation: [[2026-07-09-business-mailbox-50gb-validation]]. User-facing.
- **Copilot Chat baseline** (inbox/calendar/enterprise-data reasoning; Word/Excel/PowerPoint agents) + **Copilot Chat Analytics** (admin). All-suite baseline — net-zero for comparison.
- **No URL time-of-click micro-entitlement here:** Business Premium already carries full **MDO Plan 1** (`ATP_ENTERPRISE`), which includes Safe Links time-of-click. The packaging update's "URL time-of-click" addition targets Basic/Standard/O365 E1 only. Confirms parity — not a gap.

Source: Microsoft licensing packaging/pricing page + Exchange Online limits (lag noted), 2026-07-09.

> **AIP P1 status (verified 2026-06-16):** the AIP P1 **entitlement** (`RMS_S_PREMIUM`) is **not** being retired — it persists, rebranded under Microsoft Purview Information Protection with built-in labeling (see [[azure-information-protection-p1]]). Retirements to date: standalone AIP P1 SKU (Jan 2024), AIP Unified Labeling add-in (Apr 2024), and the AIP labeling client for **perpetual** Office (per the April 2026 partner announcement). None remove Business Premium's labeling capability.

---

## Reconciliation notes (flagged divergences — resolved here)

- **Exchange Plan 1 compliance divergence — RESOLVED at this layer.** The standalone-vs-bundle differences flagged in [[exchange-online-plan-1]] (manual retention policies; Microsoft Purview Message Encryption Basic) are explained by separate compliance entitlements. Business Premium **adds** AIP P1, the DLP add-on, and Purview Discovery, so sensitivity labeling, DLP, and Message Encryption flows are present in Premium — attributable to those components, not to Exchange Plan 1. **This reconciliation clears the blocker holding Exchange Online Plan 1 in raw; EXO P1 is ready to promote pending maintainer sign-off.**
- **Apps capability variance — RESOLVED.** Business Premium unlocks the Apps-for-business capabilities that Standard lacks: Shared Computer Activation, desktop virtualization (VDI) rights, manual sensitivity labeling in Office apps, "Tap to find and reuse," and blocking cloud-based file storage. These are Premium entitlements layered on the same `OFFICE_BUSINESS` plan. See [[microsoft-365-apps-for-business]].

---

## Cross-bundle nuances (critical for the app — carry into family/derivation logic)

- **Business Premium → M365 E3 is a security DOWNGRADE on two workloads:**
  - Endpoint: Business Premium has **Defender for Business** (≈ MDE P1 + several P2 features); E3 carries only **Defender for Endpoint Plan 1** → loses EDR, AIR, attack disruption, vuln management. See [[microsoft-defender-for-business]].
  - Email/collab: Business Premium has **MDO Plan 1**; **E3 has no Defender for Office 365** → loses Safe Links/Safe Attachments/impersonation. See [[microsoft-defender-for-office-365-plan-1]].
  - The clean security upgrade from Premium is **E5** (MDE P2 + MDO P2). AIP is equal (E3 also has AIP P1).
- **Windows Enterprise IS gained** moving Premium → E3/E5 (Business = Windows 10/11 Business; Enterprise = Windows 10/11 Enterprise).
- **Seat cap:** crossing to Enterprise removes the 300-seat Business-family ceiling. See [[bundle-families]].

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| Business Premium service-plan composition (with & no-Teams), SKU IDs, incl. WINBIZ, AAD_PREMIUM, INTUNE_A, MDE_SMB, ATP_ENTERPRISE, RMS_S_PREMIUM, EXCHANGE_S_ARCHIVE_ADDON | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Premium = Standard + Defender for Business + Defender for Office 365 P1; includes Entra ID P1, Intune Plan 1, Purview Information Protection + DLP | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/add-defender-suite-business-premium | 2026-06-15 |
| Business Premium = Windows 10/11 Business (WINBIZ) vs Enterprise = WIN10_PRO_ENT_SUB | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Exchange Online Archiving included in Business Premium (no add-on) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| WUfB deployment service delivered via Windows Autopatch; Business Premium carries the Autopatch entitlement (April 2025 change); requires Intune + Entra ID P1; Support requests E3+/F3 only | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites | 2026-06-18 |

*Created 2026-06-16. Composition derived; component features live in plan files. Validated in place 2026-06-18 (maintainer sign-off); see data/citations/index.md + data/changelog/2026-06-18.md. key/sku columns retrofitted 2026-06-23 (presentation/traceability only — no claim changes; keys align with existing delta-folder names).*
