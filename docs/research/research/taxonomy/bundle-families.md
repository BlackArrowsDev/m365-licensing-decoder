# Bundle Families

**Purpose:** Define the bundle families in scope, their seat constraints, and the family-boundary rules that govern when a family-level delta applies. A bundle-to-bundle comparison applies a family-level delta only when the two bundles sit in different families. This file is the authoritative reference for family membership.

**In-scope families (this build):** Business, Enterprise, **Frontline** (Frontline added to scope 2026-07-05 — maintainer). Education, Government (GCC/GCC High/DoD), and Non-profit variants are out of scope per CLAUDE.md guardrails.

---

## Business family

Small and medium business suites, designed for organizations with **up to 300 users**.

Members:
- Microsoft 365 Business Basic (formerly Office 365 Business Essentials)
- Microsoft 365 Business Standard (formerly Office 365 Business Premium)
- Microsoft 365 Business Premium (formerly Microsoft 365 Business)

(Microsoft 365 Apps for business is a related SKU but is an app-only plan, not a full suite. Track separately if added to scope.)

### Seat limit — hard constraint

The 300-seat cap is enforced **across the entire Business family combined**, not per plan. An organization may provision at most 300 seats total across Business Basic + Business Standard + Business Premium. Example from Microsoft: an org with 250 Business Premium seats may provision only 50 more across the Business family. Microsoft reserves the right to enforce the tenant limit of 300 provisioned licenses.

Implication for comparisons: an organization at or near 300 seats that needs to grow cannot do so within the Business family. This is the structural driver for crossing the Business → Enterprise boundary, independent of any feature need.

---

## Enterprise family

Designed for large organizations; **no user cap** (Microsoft states "unlimited number of users"; SharePoint service limits document a practical ceiling of 1–500,000 licensed users).

Members in scope:
- Microsoft 365 E3 (includes Office 365 E3)
- Microsoft 365 E5 (includes Office 365 E5)

Related Office 365 Enterprise SKUs (Office 365 E1/E3/E5) exist in this family but are app/service suites without the Microsoft 365 security and management layer. Office 365 E1/E3/E5 are noted where Microsoft sources group them, but the in-scope Enterprise bundles for this build are the **Microsoft 365** E3 and E5 suites.

---

## Frontline family

Designed for a mobile, shift-based, deskless workforce that primarily interacts with customers or the general public. Members in scope:
- Microsoft 365 F3 (`SPE_F1`) — the fuller Frontline bundle: 2 GB Exchange mailbox, Office web + mobile **edit**, Teams, Intune P1, Entra ID P1, Windows 10/11 Enterprise E3 (Local Only — see flag in [[bundle-level-features]]).
- Microsoft 365 F1 (worldwide with-Teams string ID/GUID not yet captured — see [[m365-f1]]) — the thinnest Frontline bundle: Office web + mobile **read-only**, Teams, Intune P1, Entra ID P1; **no usable mailbox** (Exchange Kiosk plan is provisioned for Teams calendar only — no mailbox rights), no Windows Enterprise, no Power Apps/Automate, no To Do/Forms authoring.

Related add-ons in scope (layer onto an F1/F3 base, not standalone bundles): **F5 Security**, **F5 Compliance** (and the combined **F5 Security + Compliance**), and **Teams Phone Standard for Frontline Workers**. See the composition files in research/bundles/.

Office 365 F3 (`DESKLESSPACK`) is the O365-only Frontline bundle (no EMS/Intune/Entra P1 layer). **Out of scope for this build** per the 2026-07-05 scope decision (maintainer).

### No 300-seat cap, but Frontline use rights are the family constraint

Frontline SKUs are provisioned under the Enterprise service family and carry **no 300-seat cap**. In place of a seat ceiling, Microsoft imposes **Frontline Worker use rights**: an F license may be assigned only to a user who meets **one or more** of the following:
- Uses a primary work device with a single integrated screen **smaller than 10.9"**, **or**
- Shares a primary work device with other F-licensed users (during or across shifts), **or**
- Other F-licensed users also use the device as their primary work device, **or**
- Any software/service accessed from the shared device requires the device/user to hold a license covering that software/service.

This eligibility rule is the Frontline-family analogue of the Business 300-seat cap: it is a licensing-compliance constraint that governs *who* may hold the license, not a feature. Frontline apps are additionally **limited to devices with integrated screens < 10.9"** for the Microsoft 365 mobile apps.

---

## Family-boundary rules

A **family-level delta** (research/deltas/families/) is applied to a bundle comparison only when the two bundles belong to different families. Within a single family, only plan-level deltas (research/deltas/plans/) and bundle-level feature differences apply.

In-scope boundaries for this build:
- **Business ↔ Enterprise** — original boundary; family delta built and validated.
- **Enterprise ↔ Frontline** — NEW (2026-07-05). Primary source: "Changing from a Microsoft 365 E plan to a Microsoft 365 F plan."
- **Business ↔ Frontline** — NEW (2026-07-05). Derivable largely from the Enterprise↔Frontline and Business↔Enterprise material, but researched as its own boundary because the Windows entitlement and security baselines differ from the E-tier.

What differs at the Frontline boundaries independent of component-plan composition (family-level, per [[bundle-level-features]]):
- **No desktop Office** (web + mobile only; F1 read-only). Family-level: applies to every F bundle regardless of the Office web/mobile service plan tier.
- **Windows 10/11 Enterprise E3 (Local Only)** on F3 (VDI-on-shared-device restriction — **flagged**, see [[bundle-level-features]]); **no Windows Enterprise** on F1.
- **Teams feature restrictions**: no Town hall, no Webinars, Teams Phone only via the Frontline add-on; frontline app pinning (Walkie Talkie, Shifts, Viva Connections home) by default.
- **Frontline Worker use rights** (screen < 10.9" / shared-device eligibility above) — replaces the seat cap.
- **Shared-device sign-in and kiosk** device models — the Frontline-defining device paradigm; see [[prerequisite-patterns]].

What differs at the boundary as a seat/eligibility matter:
- Business cap (300) and Enterprise (uncapped) both differ from Frontline, which is uncapped **but** gated by Frontline Worker use rights.

Family-level differences are researched once per boundary and reused for every bundle pair crossing that boundary. See docs/decisions for methodology calls, including docs/decisions/2026-07-05-frontline-family-scope-and-delta-backlog.md.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Business family designed for up to 300 users; 300-seat cap enforced across the combined Business family (Basic + Standard + Premium) | https://learn.microsoft.com/microsoft-365/business-premium/microsoft-365-business-faqs | 2026-05-28 |
| Plan-options table: Business (max 300 users) vs. Enterprise (unlimited users); family/plan membership | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options#service-families-and-plans | 2026-05-28 |
| Business Premium = Business Standard + Defender for Business + Defender for Office 365 Plan 1; designed for 1–300 users | https://learn.microsoft.com/microsoft-365/business-premium/microsoft-365-business-faqs | 2026-05-28 |
| SharePoint plan-category table: Business "Up to 300"; Enterprise "1–500,000" licensed users | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-limits | 2026-05-28 |
| Frontline = M365 F3 and F1; E3/E5 can also implement frontline scenarios; F3 adds Power Apps/Automate over F1 | https://learn.microsoft.com/microsoft-365/frontline/flw-overview | 2026-07-05 |
| E-vs-F key differences: no desktop apps; mobile limited to screens < 10.9"; frontline app pinning; F3 web+mobile edit, F1 read-only; F3 2 GB mailbox, F1 no mailbox rights; F3 Windows 11 Enterprise (VDI-only on shared device), F1 none; no Town hall/Webinars | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline | 2026-07-05 |
| Frontline Worker use rights (screen < 10.9" OR shared-device eligibility criteria) governing who may hold an F license | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |
| M365 F3 = `SPE_F1`; O365 F3 = `DESKLESSPACK`; F5 add-on product identifiers; service-plan rosters | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-07-05 |

*Created 2026-05-28. Frontline family added 2026-07-05 (maintainer scope decision); re-verify Frontline sources after 2027-01-05. Re-verify pre-existing Microsoft sources after 2026-11-28 (6-month rule).*
