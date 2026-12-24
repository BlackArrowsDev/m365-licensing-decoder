# Microsoft 365 Business Basic

**Exact Microsoft name:** Microsoft 365 Business Basic (formerly Office 365 Business Essentials).
**Family:** Business (≤ 300 seats, enforced across the combined Business family). See [[bundle-families]].
**SKU identifiers:** with-Teams = `O365_BUSINESS_ESSENTIALS`; no-Teams = `Microsoft_365_Business_Basic_(no Teams)` (`21502a13-c8dc-4744-be9c-177fd9d2eafc`).
**Purpose of this file:** composition only — which component plans at which tiers, plus any bundle-level features. Component-plan features are **not** re-documented here; follow the plan-file links. Source of composition: [[business-family-plan-roster]] (Microsoft licensing service-plan reference, accessed 2026-06-15).

> **Teams variants:** with-Teams includes the `Microsoft Teams (TEAMS1)` service plan; no-Teams omits it (add via Microsoft Teams Enterprise / Teams EEA). All other composition is identical. `Skype for Business Online (Plan 2)` (`MCOSTANDARD`) is present in both.

---

## Component plans (at tier)

> **key/sku convention** (per docs/decisions/2026-06-17-composition-keys-and-delta-naming.md): `key` = friendly slug (the app's join key + delta-folder name); `sku` = Microsoft service-plan string ID. A present row with an **empty `sku`** is a baseline tier (e.g., Entra ID Free), **not** `none`.

| Workload | key | sku | Plan / tier | Plan file |
|---|---|---|---|---|
| Email | `exchange-online-plan-1` | `EXCHANGE_S_STANDARD` | Exchange Online (Plan 1) | [[exchange-online-plan-1]] |
| Files / sites | `sharepoint-online-plan-1` | `SHAREPOINTSTANDARD` | SharePoint (Plan 1) — incl. OneDrive 1 TB/user | [[sharepoint-online-plan-1]] |
| Office apps | `office-for-the-web` | `SHAREPOINTWAC` (+ Office Mobile `OFFICEMOBILE_SUBSCRIPTION`) | **Office for the Web + Office Mobile only — NO desktop apps** | [[microsoft-365-apps-for-business]] (for contrast; Basic does not include it) |
| Meetings/chat | `microsoft-teams` | `TEAMS1` | Microsoft Teams (with-Teams variant) | [[microsoft-teams]] |
| Identity | `entra-id-free` | *(empty — baseline)* | Microsoft Entra ID **Free** (not P1) | [[microsoft-entra-id-p1]] (for contrast) |
| Device mgmt | `basic-mobility-security` | `INTUNE_O365` | **Basic Mobility & Security** — not full Intune | [[microsoft-intune-plan-1]] (for contrast) |
| Rights mgmt | `azure-rms-basic` | `RMS_S_BASIC` | Azure RMS **basic** — not AIP P1 | [[azure-information-protection-p1]] (for contrast) |

Also present (Tier 2/3 service plans, plan files pending): Microsoft Bookings, Forms (Plan E1), Planner, To-Do (Plan 1), Sway, Whiteboard (Plan 1), Stream for Office 365 (SMB), Viva Engage Core + Yammer Enterprise, Power Apps / Power Automate / Power Virtual Agents for Office 365, Microsoft Search, Microsoft 365 Lighthouse (Plan 1), Insights by MyAnalytics, Kaizala Pro, plus infrastructure (Nucleus, Graph Connectors, Places Core, Avatars/Immersive for Teams).

> **Project note (verified 2026-06-16):** the `PROJECT_O365_P1` service plan grants **view-only / basic-edit access to Project for the web** (retired to **Microsoft Planner** 2025-08-01) for shared projects only. **Full Microsoft Project is NOT included** (plan-options table: Project = No); creating projects/roadmaps requires a separate Project Plan. Not a meaningful workload distinction between Basic and Standard.

---

## Bundle-level features (not attributable to a component-plan SKU)

**Pre-July-2026 baseline:** None. Business Basic added no entitlement beyond its component plans. In particular: **no** desktop Office apps, **no** Exchange Online Archiving (auto-expanding archive is an add-on — see [[exchange-online-archiving]]), **no** Windows OS step-up entitlement, **no** Defender for Business / Defender for Office 365 / Intune Plan 1 / Entra ID P1 / AIP P1.

**July 2026 packaging update (staged 2026-07-09, PENDING RE-VALIDATION):**

- **+50 GB email storage (bundle-level).** Primary mailbox rises from **50 GB → 100 GB** (additive, not a relabel of the existing 50 GB; archive unchanged). Attributed at the bundle level — the Exchange Online Plan 1 base quota is **not** changed, so `exchange-online-plan-1` (the plan file) is unchanged. **Validation status:** the 100 GB figure is **evidenced but NOT yet authoritatively confirmed** — the authoritative Exchange Online limits service description still shows Business = 50 GB as of 2026-07-09 (rollout/doc lag). The additive **mechanism** (a discrete "50 GB additional storage" component) is **community-observed, not authoritatively documented** — do not treat as validated. Full investigation: [[2026-07-09-business-mailbox-50gb-validation]]. Do not promote to 100 GB until the limits table updates. User-facing (storage threshold — "limits are features").
- **URL checks (micro-entitlement, NOT MDO Plan 1).** Microsoft's term is **"URL checks"** — protection against **known malicious websites** when clicking links in email/Office apps (reputation/blocklist), **narrower than** Safe Links time-of-click detonation of *unknown* URLs. Explicitly **not** full Defender for Office 365 Plan 1: no Safe Attachments, no anti-phishing/impersonation, no unknown-URL detonation. **2026-07-16 re-verify: packaging/blog only — NOT on Microsoft Learn or any service description; HOLD, do not promote until Learn documents it.** Both (user sees warning pages; minimal admin surface).
- **Copilot Chat baseline** (inbox/calendar/enterprise-data reasoning; Word/Excel/PowerPoint agents) + **Copilot Chat Analytics** (admin). All-suite baseline — net-zero for inter-bundle comparison. See [[bundle-level-features]] / [[feature-classification]].

---

## What distinguishes Basic within the family (for derivation)
- **vs Business Standard:** Standard adds Microsoft 365 Apps for business (desktop), Clipchamp, Loop, Invoicing, and a higher Project-for-web tier. Basic is web/mobile Office only.
- **vs Business Premium:** Premium adds everything in Standard plus the full security/identity/management/OS layer (Entra ID P1, Intune Plan 1, Defender for Business, MDO P1, AIP P1, Exchange Online Archiving, Windows 10/11 Business).

---

## Reconciliation notes (flagged divergences)
- **Exchange Plan 1 compliance divergence:** Microsoft's feature table shows Business Basic as **No** for *manual retention policies* (unlike the standalone Exchange Online Plan 1 SKU, which shows Yes). Attribute Basic's mailbox behavior to the bundle column, not the standalone P1 column. See the flagged note in [[exchange-online-plan-1]]. Basic has no AIP P1 / DLP, so sensitivity labeling and DLP are absent.

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| Business Basic service-plan composition (with & no-Teams), SKU IDs | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Basic = web/mobile Office, no desktop apps; 1 TB OneDrive; Teams | https://learn.microsoft.com/microsoft-365/admin/admin-overview/what-is-microsoft-365-for-business | 2026-06-15 |
| Archiving is an add-on for Business Basic (not included) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| 300-seat Business-family cap | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options | 2026-06-15 |

*Created 2026-06-16. Composition derived from validated-source roster; component features live in plan files. Validated in place 2026-06-18 (maintainer sign-off); see data/citations/index.md + data/changelog/2026-06-18.md. key/sku columns retrofitted 2026-06-23 (presentation/traceability only — no claim changes; SKU IDs from the licensing service-plan reference / [[business-family-plan-roster]]).*
