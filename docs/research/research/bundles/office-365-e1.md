# Office 365 E1

**Exact Microsoft name:** Office 365 E1.
**Family:** Enterprise (no seat cap). See [[bundle-families]]. **Office 365** E-family (productivity-only; no Windows/EMS/security layer), distinct from the Microsoft 365 E-family (E3/E5).
**SKU identifiers:** with-Teams = `STANDARDPACK`. **Worldwide commercial GUID and the no-Teams variant string ID NOT captured this pass — flagged, do not fill by inference.** Confirm against the live licensing service-plan reference at validation (the GCC High variant is `STANDARDPACK_USGOV_GCCHIGH` / `f698ca06-024f-4562-b029-9cb1f1e02646` — a proxy for the roster shape, not the commercial GUID).
**Purpose of this file:** composition only. Component-plan features are **not** re-documented here. Created 2026-07-09 to support the app's 8-SKU scope (E1 is the entry Enterprise tier and the only in-scope Office 365 E-family bundle). Sources: Microsoft 365/Office 365 plan-options service-family table + licensing service-plan reference (roster), 2026-07-09.

> **Status:** staged research, **NOT validated**. New file. Awaiting maintainer sign-off.

> **Naming convention:** workload rows carry `key` + `sku`; delta folders `[from-key]--[to-key]`; `none` only for genuinely absent workloads; a present row with an empty `sku` is a baseline tier (per docs/decisions/2026-06-17).

> **Teams variants:** with-Teams includes `Microsoft Teams (TEAMS1)`; a no-Teams variant exists (confirm string ID/GUID at validation). Otherwise identical.

---

## Component-plan composition

| Workload | key | sku | Tier | Plan file |
|---|---|---|---|---|
| Email | `exchange-online-plan-1` | `EXCHANGE_S_STANDARD` | Exchange Online (Plan 1) — **50 GB** mailbox, no included archive | [[exchange-online-plan-1]] |
| Files / sites | `sharepoint-online-plan-1` | `SHAREPOINTSTANDARD` | SharePoint (Plan 1) — incl. OneDrive | [[sharepoint-online-plan-1]] |
| Office apps | `office-for-the-web` | `SHAREPOINTWAC` (+ Office Mobile `OFFICEMOBILE_SUBSCRIPTION`) | **Office for the web + Office Mobile only — NO desktop client apps** | [[microsoft-365-apps-for-enterprise]] (for contrast; E1 does not include it) |
| Meetings / chat | `microsoft-teams` | `TEAMS1` | Microsoft Teams (with-Teams variant); legacy `MCOSTANDARD` (Skype for Business Online Plan 2) substrate present | [[microsoft-teams]] |
| Identity | `entra-id-free` | *(empty — baseline)* | Microsoft Entra ID **Free** (not P1) | [[microsoft-entra-id-p1]] (for contrast) |
| Device mgmt | `basic-mobility-security` | `INTUNE_O365` | **Basic Mobility & Security** — not full Intune Plan 1 | [[microsoft-intune-plan-1]] (for contrast) |

**Productivity substrate (transparent):** Stream for Office 365 E1 (`STREAM_O365_E1`), Forms (Plan E1), Bookings, Planner (`PROJECTWORKMANAGEMENT`), To-Do, Sway, Whiteboard, Viva Engage Core + Yammer Enterprise, Power Apps / Power Automate for Office 365 (P1), Microsoft Search, Insights by MyAnalytics (`MYANALYTICS_P2`), Graph Connectors, Common Data Service.

---

## Bundle-level features (not attributable to a component-plan SKU)

**Pre-July-2026 baseline:** None beyond components. In particular: **no** desktop Office apps, **no** Exchange Online Archiving (add-on), **no** Windows OS entitlement, **no** Intune Plan 1 (Basic Mobility & Security only), **no** Entra ID P1, **no** Azure Information Protection (AIP not included; add-on only — plan-options note 8), **no** Defender for Office 365, **no** Power BI, **no** Project.

**July 2026 packaging update (staged 2026-07-09, PENDING RE-VALIDATION):**

- **URL checks (micro-entitlement, NOT MDO Plan 1).** Microsoft's term is **"URL checks"** — protection against **known malicious websites** (reputation/blocklist), **narrower than** Safe Links time-of-click detonation of unknown URLs; no Safe Attachments, no anti-phishing. Same micro-feature as Business Basic/Standard. **2026-07-16 re-verify: packaging/blog only, not on Learn — HOLD.** Both (user warning pages; minimal admin surface).
- **Copilot Chat baseline** (inbox/calendar/enterprise-data reasoning; Word/Excel/PowerPoint agents) + **Copilot Chat Analytics** (admin). All-suite baseline — net-zero for inter-bundle comparison.
- **No +50 GB mailbox for O365 E1.** The +50 GB email boost applies to the Business family only; O365 E1 mailbox remains 50 GB (packaging page lists only URL time-of-click + Copilot Chat for E1).

Source: Microsoft licensing packaging/pricing page, 2026-07-09.

---

## Cross-bundle nuances (for derivation)

- **O365 E1 is the thinnest Enterprise-family bundle in scope:** web/mobile Office only (no desktop), Exchange P1 (50 GB), Entra Free, Basic Mobility & Security (no full Intune), no AIP, no Defender, no Windows entitlement.
- **vs Microsoft 365 E3:** E3 adds desktop Apps for enterprise, Exchange/SharePoint Plan 2, Entra ID P1, Intune Plan 2 (July 2026), MDE P1, MDO P1 (July 2026), AIP P1, Windows Enterprise. O365 E1 → M365 E3 is a broad multi-workload upgrade (identity, device, security, OS, desktop apps, storage tiers).
- **vs Business Basic:** near-identical productivity surface (both web/mobile Office, Exchange P1, Teams). Primary differences are family (Enterprise vs Business, no 300-seat cap on E1) and substrate tiers (Stream/MyAnalytics E1). Business Basic's July 2026 +50 GB mailbox makes Basic's mailbox (100 GB) **larger** than O365 E1's (50 GB) — a rare case where a Business bundle exceeds an Enterprise one on a limit.

---

## Open flags (do not fill by inference)
- Commercial `STANDARDPACK` GUID and no-Teams variant string ID — confirm at validation.
- Azure RMS basic (`RMS_S_BASIC`) presence in O365 E1 — plan-options shows AIP = No; confirm whether any RMS basic plan rides in the roster (Business Basic carries `RMS_S_BASIC`; E1 may differ). Flagged.
- URL time-of-click exact fence (Teams / Office-apps coverage) — confirm once Microsoft documents the E1 addition.

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| O365 E1 service-family composition: Office 365 platform, Exchange Online (Plan 1), SharePoint Online (Plan 1), OneDrive, Apps for the web, **no desktop apps**, Teams, no Project, no Power BI, Viva Engage, **AIP No** | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options#service-families-and-plans | 2026-07-09 |
| E1 roster shape (Exchange_S_Standard, SharePointStandard, SharePointWAC, OfficeMobile, Teams, MCOStandard, Stream O365 E1, Forms E1, Bookings, Planner, Power Apps/Automate O365 P1, MyAnalytics P2, CDS) — GCC High variant as proxy | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-07-09 |
| Exchange Online limits: O365 E1 user mailbox = 50 GB; archive 50 GB | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-07-09 |
| July 2026: O365 E1 gains URL time-of-click protection + Copilot Chat enhancements + Copilot Chat Analytics | https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates | 2026-07-09 |

*Created 2026-07-09. Staged research — NOT validated; awaiting maintainer sign-off. Re-verify after 2027-01-09.*
