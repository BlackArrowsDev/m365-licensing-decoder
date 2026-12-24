---
delta_type: family
from_key: business
to_key: enterprise
direction: upgrade
scope_note: >
  Family-level differences that apply when a bundle transition crosses the
  Business -> Enterprise family boundary, independent of component-plan
  composition. Plan-tier changes (Exchange P1->P2, Entra P1->P2, MDE P1->P2,
  MDO, Apps, etc.) are NOT captured here; they live in research/deltas/plans/.
  The overall bundle verdict is composition + family combined, not this file alone.
source_files:
  - research/taxonomy/bundle-families.md
  - research/taxonomy/bundle-level-features.md
  - research/taxonomy/prerequisite-patterns.md
  - docs/decisions/2026-05-28-windows-enterprise-entitlement-scope.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Family delta: Business -> Enterprise

**What this is:** the differences that apply when a bundle comparison crosses the **Business -> Enterprise** family boundary, regardless of which component plans differ in tier. Per [[bundle-families]], this is the only family boundary among in-scope bundles. Apply this delta in addition to the relevant plan-level deltas only when the two bundles sit in different families.

**Direction:** these three family-level items are **gains** when moving Business -> Enterprise. This does not mean every Business->Enterprise bundle pair is an upgrade overall — the bundle verdict is computed from component-plan deltas **plus** this family delta. (E.g., Business Premium -> E3 is a security *downgrade* on the endpoint and email-collab axes per the plan deltas, even though these family-level items are gains.)

> **Add-on bridge — the family boundary is not the only path to Enterprise-class workloads (2026-06-24).** A Business Premium tenant can acquire several Enterprise-class **component-plan** workloads (Entra ID P2, Defender for Identity, Defender for Endpoint Plan 2, Defender for Office 365 Plan 2, Defender for Cloud Apps; and E5-compliance-class Purview via the Purview Suite add-on) **without crossing into the Enterprise family**, by adding the Microsoft Defender Suite / Purview Suite for Business Premium add-ons (≤300 seats). **This does NOT affect the three family-level items above** — Windows Enterprise edition entitlement, removal of the 300-seat cap, and the Autopatch "Submit support requests" feature remain genuinely Enterprise-only and are NOT delivered by any Business Premium add-on. The add-on bridge changes which *plan-level* deltas apply to a Business-family tenant; it does not change this family delta. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`.

> **July 2026 packaging update — STAGED (re-verified 2026-07-16; items HELD, not validated).** Refreshes for the 2026-07-01 packaging change (`docs/decisions/2026-07-09-...`). None alters the three validated family-level items. Status after the 2026-07-16 live re-verify:
> 1. **BP → E3 email downgrade collapse — HELD (blog-only).** Microsoft is adding **Defender for Office 365 Plan 1 to E3** (Microsoft Defender / packaging blog), which would collapse the BP → E3 email-collab downgrade to **endpoint-only** (BP's Defender for Business vs E3's MDE Plan 1). **As of 2026-07-16 this is NOT yet on Learn** — the licensing service-plan reference (SPE_E3) and the Defender service description still exclude E3. **Do not treat the collapse as validated;** the pre-July `none--defender-for-office-365-plan-1` (reversed) email downgrade still stands in validated data until Learn updates (~2026-08-01). Flagged-imminent.
> 2. **BP → E3 Intune gain grew (plan-level) — VALIDATED path.** BP carries Intune Plan 1; **E3 now carries Intune Plan 2** (confirmed on Learn 2026-07-16). The BP → E3 Intune step is a genuine P1 → P2 gain via the now-validated `intune-plan-1--intune-plan-2` delta. (Plan-level; not a family item.)
> 3. **Windows QMR / post-quantum APIs — REMOVED (2026-07-16 re-verify).** These are **not** Windows Enterprise E3 licensing entitlements: Quick Machine Recovery is a Windows 11 24H2 OS feature gated by edition/version, and post-quantum crypto is a platform/SymCrypt capability. They are OS-edition/platform features, **not** a Business → Enterprise licensing delta, and do not belong in this family delta.

---

## Family-level changes when crossing Business -> Enterprise

### 1. Windows OS edition entitlement: Business/none -> Windows 10/11 **Enterprise**

Enterprise bundles (M365 E3, E5) grant the `WIN10_PRO_ENT_SUB` service plan = **Windows 10/11 Enterprise** edition step-up. Business bundles do not: Business Premium grants `WINBIZ` = **Windows 10/11 Business** (tracked in `research/deltas/bundle-features/none--windows-business/`); Business Basic/Standard grant **no** Windows step-up right. So crossing into Enterprise yields the Enterprise edition entitlement regardless of the Business source bundle. Resolved + signed off 2026-06-15 — see docs/decisions/2026-05-28-windows-enterprise-entitlement-scope.md and [[bundle-level-features]].

**OS features unlocked by Windows Enterprise edition that are NOT available on Pro/Business** (Microsoft `windows-licensing` Pro-vs-Enterprise tables, verified 2026-06-23):

| Enterprise-gated OS feature | Windows Pro/Business | Windows Enterprise | Classification |
|---|---|---|---|
| **Credential Guard** (VBS-isolated credential protection vs. pass-the-hash / pass-the-ticket) | No | Yes | both (admin-enabled; protects user credentials) |
| **Personal Data Encryption (PDE)** (file-level encryption tied to Windows Hello for Business) | No | Yes | both |
| **Windows Experience customization** (Experience CSP lockdown, Shell Launcher / Unified Write Filter for kiosks/frontline) | No | Yes | admin-facing |
| **Organizational messages** (Intune-delivered messages in the Windows UI) | No | Yes | both |

**Explicitly NOT a family gain — these run on Windows Pro too** (so they are not unlocked by crossing the boundary): Windows subscription activation, Windows Autopatch (the service itself), Universal Print, Microsoft Connected Cache, Endpoint analytics proactive remediation, Microsoft Defender Application Guard (MDAG), Modern BitLocker Management, Direct Access, Always On VPN. Do not attribute these to the family boundary.

**Edition prerequisite (necessary but not sufficient):** the gated features require the device to actually **run** Windows Enterprise edition, not merely hold the license. The per-user entitlement enables the Pro->Enterprise step-up; the features light up only after the device is on Enterprise edition. See [[prerequisite-patterns]] §"OS edition / version prerequisite." PDE additionally requires Windows 11 22H2+ (24H2+ for known-folder PDE), Entra join/hybrid join, and Windows Hello sign-in.

**E5 note:** Windows 10/11 Enterprise **E5** adds Defender for Endpoint Plan 2 as a Windows use right. That is captured in the plan-level delta `defender-for-endpoint-plan-1--plan-2`, **not** here, to avoid double-counting at the family level.

### 2. Seat ceiling: 300 (Business, combined) -> unlimited (Enterprise)

The Business family is capped at **300 provisioned licenses total across Basic + Standard + Premium combined** (not per plan). Microsoft reserves the right to enforce the 300-license tenant limit across the Business family. The Enterprise family has **no user cap** ("unlimited number of users"; SharePoint service limits document a practical ceiling of 1–500,000 licensed users). Crossing Business -> Enterprise removes the cap. This is the structural driver for the boundary crossing independent of any feature need: an org at/near 300 seats that needs to grow cannot do so within the Business family. See [[bundle-families]].

### 3. Windows Autopatch: **Submit support requests** feature entitlement (E3+/F3 only)

Within Windows Autopatch, the **Submit support requests** feature (open/manage/edit support tickets with the Windows Autopatch Service Engineering Team via the Intune admin center) is entitled to **E3+ and F3 licenses only**. It is **not** available to Microsoft 365 Business Premium or A3+. Verified 2026-06-23.

Scope precision — this is the **only** Autopatch differentiator at the family boundary. Every other Autopatch capability (releases, update rings, quality/feature/driver-and-firmware updates, Autopatch groups, change/release communications, RBAC, Intune reports, device-readiness reporting) is available to Business Premium as well, so none of those are family-boundary gains.

Composition dependency: support requests require the Autopatch entitlement to be present at all. Business Premium carries the Autopatch entitlement (so the gain from Business Premium -> Enterprise is purely the support-request feature). Business Basic/Standard carry **no** Autopatch entitlement (no Intune; WUfB/Autopatch entitlement is wholly absent) — for those sources the Autopatch entitlement itself is gained via the Enterprise Windows/Intune stack, with the underlying entitlement tracked in `research/deltas/bundle-features/none--wufb-deployment-service/` and the support-request feature added at the family level here.

---

## Not in this family delta (handled elsewhere — do not duplicate)

- **Component plan tier changes** (Exchange P1->P2, SharePoint P1->P2, Entra P1->P2, MDE P1->P2, MDO P1->P2, Apps-for-business->Apps-for-enterprise, Defender for Business->MDE P1, etc.) -> `research/deltas/plans/`.
- **Windows 10/11 Business (WINBIZ)** within-Business entitlement -> `research/deltas/bundle-features/none--windows-business/`.
- **WUfB / Autopatch base entitlement** within-Business (gained Standard->Premium) -> `research/deltas/bundle-features/none--wufb-deployment-service/`.
- **Defender for Endpoint Plan 2** as a Windows Enterprise E5 use right -> `defender-for-endpoint-plan-1--plan-2` plan delta.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Business = max 300 users (300 combined across Basic+Standard+Premium; Microsoft reserves right to enforce); Enterprise = unlimited users | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options#service-families-and-plans | 2026-06-23 |
| Business Premium designed for 1–300 users; 300-seat combined Business-family cap | https://learn.microsoft.com/microsoft-365/business-premium/microsoft-365-business-faqs | 2026-06-23 |
| SharePoint plan-category licensed-user ceiling: Business "Up to 300"; Enterprise "1–500,000" | https://learn.microsoft.com/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-limits | 2026-05-28 |
| Windows Enterprise edition gates Credential Guard, Personal Data Encryption, Windows Experience customization, Organizational messages (Pro = No, Enterprise = Yes); subscription activation/Autopatch/Universal Print/MDAG/BitLocker/Direct Access/Always On VPN run on Pro | https://learn.microsoft.com/windows/whats-new/windows-licensing#use-a-windows-pro-device-with-the-windows-enterprise-user-subscription-license | 2026-06-23 |
| Credential Guard edition + license requirement (Windows Enterprise E3/E5; Pro = No) | https://learn.microsoft.com/windows/security/identity-protection/credential-guard/#windows-edition-and-licensing-requirements | 2026-06-23 |
| Personal Data Encryption edition + license requirement (Windows Enterprise E3/E5; Pro = No); prerequisites Win11 22H2+/24H2, Entra join, Windows Hello | https://learn.microsoft.com/windows/security/operating-system-security/data-protection/personal-data-encryption/ | 2026-06-23 |
| Business Premium = WINBIZ (Windows 10/11 Business); E3/E5 = WIN10_PRO_ENT_SUB (Windows 10/11 Enterprise) — distinct service plans | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Windows Autopatch "Submit support requests" = E3+ and F3 only (Business Premium ❌, A3+ ❌, E3+ ✔️, F3 ✔️) | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#licenses-and-entitlements | 2026-06-23 |
| "You can only submit a support request if you have E3+ or F licenses" | https://learn.microsoft.com/windows/deployment/windows-autopatch/manage/windows-autopatch-support-request | 2026-06-23 |
| Autopatch support requests listed under E3+/F3-only feature set | https://learn.microsoft.com/windows/deployment/windows-autopatch/overview/windows-autopatch-overview#features-and-capabilities | 2026-06-23 |

*Created 2026-06-23. Validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
