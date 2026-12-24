# Microsoft 365 Business Standard

**Exact Microsoft name:** Microsoft 365 Business Standard (formerly Office 365 Business Premium).
**Family:** Business (≤ 300 seats, combined-family cap). See [[bundle-families]].
**SKU identifiers:** with-Teams = `O365_BUSINESS_PREMIUM` (`f245ecc8-75af-4f8e-b61f-27d8114de5f3`); no-Teams = `MICROSOFT_365_BUSINESS_STANDARD_NO_TEAMS` (`5a1c7b8d-0739-4ca8-bf69-ec87e69133ac`).
**Purpose of this file:** composition only. Component-plan features are **not** re-documented here. Source: [[business-family-plan-roster]] (Microsoft licensing service-plan reference, 2026-06-15).

> **Teams variants:** with-Teams includes `Microsoft Teams (TEAMS1)`; no-Teams omits it. Otherwise identical.

---

## Composition relative to Business Basic

Standard = **everything in [[m365-business-basic]]**, **plus**:

> **key/sku convention** (per docs/decisions/2026-06-17-composition-keys-and-delta-naming.md): `key` = friendly slug; `sku` = Microsoft service-plan string ID.

| Added workload | key | sku | Plan / tier | Plan file |
|---|---|---|---|---|
| **Desktop Office apps** | `microsoft-365-apps-for-business` | `OFFICE_BUSINESS` | **Microsoft 365 Apps for business** (Word/Excel/PowerPoint/Outlook/OneNote; Access & Publisher Windows-only) | [[microsoft-365-apps-for-business]] |
| Video editing | `clipchamp` | `CLIPCHAMP` | Microsoft Clipchamp | (Tier 2 — pending) |
| Collaborative docs | `microsoft-loop` | `MICROSOFT_LOOP` | Microsoft Loop | (Tier 2 — pending) |

> **Corrections (verified 2026-06-16):**
> - **Microsoft Invoicing is NOT an active inclusion.** Microsoft Invoicing is retired ("no longer available"). The `DYN365BC_MS_INVOICING` service plan appears in the SKU only as a legacy remnant. Do not count Invoicing as a Standard feature.
> - **No meaningful Project tier gain over Basic.** Both Basic (`PROJECT_O365_P1`) and Standard (`PROJECT_O365_P2`) grant only **view-only / basic-edit access to Project for the web** (retired to **Microsoft Planner** on 2025-08-01) for projects shared with the user. **Full Microsoft Project is NOT included** in any Business bundle (plan-options table shows Project = No); creating projects/roadmaps requires a separate Project Plan 1/3/5. The P1/P2 service-plan naming tracks the suite tier, not a user-facing Project capability difference.

Unchanged from Basic (same tiers): Exchange Online (Plan 1) + OneDrive 1 TB, SharePoint (Plan 1), Office for the Web, Teams (with-Teams), Bookings, Forms E1, Planner, To-Do, Sway, Whiteboard, Stream, Viva Engage Core, Power Apps/Automate/Virtual Agents, Microsoft Search, Lighthouse P1, MyAnalytics.

**Still baseline (NOT upgraded vs Basic):** Microsoft Entra ID **Free**; **Basic Mobility & Security** (`INTUNE_O365`), not full Intune; Azure RMS **basic**, not AIP P1. No Exchange Online Archiving (add-on). No Defender for Business / Defender for Office 365.

---

## Bundle-level features (not attributable to a component-plan SKU)

**Pre-July-2026 baseline:** None. Standard's only material gain over Basic was the desktop Office apps component plan and the minor productivity additions above.

**July 2026 packaging update (staged 2026-07-09, PENDING RE-VALIDATION):** same three as [[m365-business-basic]] —

- **+50 GB email storage** (primary mailbox 50 GB → **100 GB**, additive; bundle-level, not an EXO Plan 1 base-quota change). **Evidenced but NOT yet authoritatively confirmed** — Exchange Online limits table still shows Business = 50 GB as of 2026-07-09 (doc lag); do not promote until it updates. Investigation: [[2026-07-09-business-mailbox-50gb-validation]]. User-facing.
- **URL checks** (Microsoft's term; protection against **known malicious** sites — reputation/blocklist, **narrower than** Safe Links time-of-click detonation of unknown URLs; **NOT** MDO Plan 1). Named micro-entitlement. **2026-07-16 re-verify: packaging/blog only, not on Learn — HOLD.** Both.
- **Copilot Chat baseline** + **Copilot Chat Analytics** (admin). All-suite baseline, net-zero for comparison.

Sources: Microsoft licensing packaging/pricing page + Exchange Online limits (lag noted), 2026-07-09.

---

## Reconciliation notes (flagged divergences)
- **Office Apps capability variance:** Standard ships **Microsoft 365 Apps for business** but does **not** include Shared Computer Activation, VDI rights, manual sensitivity labeling, or "Tap to find and reuse" — those are **Business Premium-only** within the Business family (see [[microsoft-365-apps-for-business]] §"Present in Business Premium only"). So the Apps line item is **not** identical between Standard and Premium even though both say "Apps for business."
- **Exchange Plan 1 compliance divergence:** as with Basic, Standard shows **No** for *manual retention policies* in Microsoft's bundle column. No AIP P1/DLP, so no sensitivity labeling or DLP. See [[exchange-online-plan-1]].

---

## What distinguishes Standard within the family (for derivation)
- **vs Basic:** + Microsoft 365 Apps for business (desktop), Clipchamp, Loop. (Invoicing and a "Project E3" tier are NOT material gains — see Corrections above.)
- **vs Premium:** Premium adds the security/identity/management/OS layer (Entra ID P1, Intune Plan 1, Defender for Business, MDO P1, AIP P1, Exchange Online Archiving, Windows 10/11 Business) **and** unlocks the Premium-only Apps capabilities (SCA, VDI, manual labeling).

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| Business Standard service-plan composition (with & no-Teams), SKU IDs | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Standard = desktop Office apps + 1 TB OneDrive + Teams | https://learn.microsoft.com/microsoft-365/admin/admin-overview/what-is-microsoft-365-for-business | 2026-06-15 |
| Shared Computer Activation is Business Premium only (not Standard) | https://learn.microsoft.com/microsoft-365-apps/licensing-activation/overview-shared-computer-activation | 2026-06-15 |
| Archiving is an add-on for Business Standard (not included) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| Microsoft Invoicing retired ("no longer available") | https://learn.microsoft.com/dynamics365/business-central/about-reuse-company-invoicing | 2026-06-16 |
| Project = No for Business bundles; O365 license gives view-only/basic-edit Project-for-web access only; full Project needs Project Plan 1/3/5; Project for the web → Planner | https://learn.microsoft.com/project-for-the-web/office-365-user-view-access-to-project-and-roadmap | 2026-06-16 |

*Created 2026-06-16. Composition derived; component features live in plan files. Validated in place 2026-06-18 (maintainer sign-off); see data/citations/index.md + data/changelog/2026-06-18.md. key/sku columns retrofitted 2026-06-23 (presentation/traceability only — no claim changes).*
