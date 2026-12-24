# Bundle-Level Features

**Purpose:** Catalog features and entitlements that exist at the bundle level and are **not** attributable to a single named component-plan SKU. These are the features that bundle research documents directly (component-plan features are documented once in research/plans/ and never re-documented). A feature belongs here only if it cannot be cleanly mapped to one component plan's canonical feature set.

**Status:** Taxonomy. Each entry is sourced. One entry (Windows Enterprise entitlement) carries a **flagged source conflict** — see below — and must not be treated as resolved until the maintainer signs off.

---

## Entry: Windows OS edition entitlement — RESOLVED 2026-06-15

**What it is:** A per-user subscription right to step up a device's Windows edition, bundled with certain suites. It is not a property of Intune, Entra ID, or any Office workload SKU, so it is documented here at the bundle level. CLAUDE.md cites Windows Enterprise as the canonical bundle-level feature example.

**Resolution (maintainer sign-off 2026-06-15):** The two Windows entitlements are distinct service plans and differ by family:

| Suite | Windows service plan | Edition granted |
|---|---|---|
| Microsoft 365 Business Premium | `WINBIZ` | **Windows 10/11 Business** (Pro → Business step-up) |
| Microsoft 365 E3 / E5 | `WIN10_PRO_ENT_SUB` | **Windows 10/11 Enterprise** (Pro → Enterprise step-up) |

Windows 10/11 **Enterprise** unlocks OS features not in Business/Pro — Credential Guard, Personal Data Encryption, Windows Experience customization, organizational messages — plus Enterprise use rights and (E5) Defender for Endpoint Plan 2. Windows 10/11 **Business** is the narrower right that ships with Business Premium.

**Consequence:** Windows Enterprise **is** a genuine Business→Enterprise family-boundary differentiator. The Business→Enterprise family delta may assert Windows Enterprise (and its gated OS features) as a gain when crossing the boundary. Business Premium must be recorded as carrying Windows 10/11 Business, **not** Windows Enterprise.

**On the earlier conflict:** The Windows 365 Flex/Reserve pages that listed Business Premium alongside E3/E5 under "Windows Enterprise eligibility" concern **Windows 365 Cloud PC licensing eligibility**, a different question from which Windows OS service plan the suite grants. That conflation was the source of the prior conflict. Closed in docs/decisions/2026-05-28-windows-enterprise-entitlement-scope.md.

---

## Entry: Windows entitlement on Microsoft 365 F3 — RESOLUTION PROPOSED 2026-07-05 (pending maintainer sign-off)

**What it is:** The Windows OS-edition entitlement carried by Microsoft 365 F3. F1 carries **no** Windows Enterprise entitlement.

**Resolution (proposed 2026-07-05, awaiting sign-off):** F3 grants a genuine **Windows Enterprise E3** subscription license (service plan `WIN10_ENT_LOC_F1`). The authoritative Windows Commercial Licensing overview states directly: *"Windows Enterprise E3 subscription license in Microsoft 365 F3 has **all the OS features, and most of the cloud services and use rights**, included with regular Windows Enterprise E3."* It differs from the regular Windows Enterprise E3 user subscription (as in M365 E3/E5) only by **not** including three Software Assurance–derived use rights:

- Microsoft Desktop Optimization Pack (MDOP)
- Windows LTSC Enterprise
- Windows Autopatch (as a Windows-Enterprise SA benefit — see residual flag below)

**OS-feature parity:** because F3 carries *all OS features* of Windows Enterprise E3, the Enterprise-gated OS features (Credential Guard, Personal Data Encryption, Windows Experience customization, Organizational messages — see [[prerequisite-patterns]]) are **available on F3**, same as E3/E5. F3 Windows is therefore **OS-feature-equivalent to the E-tier**, not a lesser tier.

**Virtualization/VDI/AVD:** Microsoft 365 F3 is an **eligible license for Azure Virtual Desktop and Windows 365** (Windows 10/11 Enterprise) per the AVD/Windows 365 prerequisites tables — so F3 **does** grant VDI/AVD access rights via subscription activation, and supports local Pro→Enterprise step-up on physical devices (5 devices/user).

**On the source conflict (documented, not silently resolved):** the Frontline "Changing from an E plan to an F plan" guidance article footnotes F3's Windows 11 Enterprise as *"VDI only for licensed users of a shared device with a Qualifying OS (except Azure Virtual Desktop)."* This reads narrower than — and in the AVD clause, opposite to — the Windows Commercial Licensing overview and the AVD prerequisites table (which list F3 as AVD-eligible). Per the CLAUDE.md source hierarchy, the **product/commercial-licensing reference beats the scenario/how-to guidance page**; the footnote is treated as outdated/narrower. Conflict recorded in docs/decisions/2026-07-05-frontline-family-scope-and-delta-backlog.md.

**Consequence for comparisons:** model F3 Windows with its own key `windows-enterprise-e3-f3` (`WIN10_ENT_LOC_F1`) for SKU traceability, but treat it as **OS-feature parity with the E-tier `windows-enterprise` (`WIN10_PRO_ENT_SUB`)**. The only genuine deltas vs the E-tier Windows Enterprise are the three SA use rights above. F1 → `none`. So Enterprise↔Frontline is **not** a Windows OS-feature downgrade on F3 (it is on F1); it is a narrow SA-use-rights delta.

**Autopatch sub-item — RESOLVED (proposed 2026-07-05):** the Windows Commercial Licensing overview bullet "F3 does not come with … Windows Autopatch" describes the **Windows Enterprise E3 component's SA-style use rights** and is mis-scoped for a *service*-eligibility determination. Every operative Windows Autopatch surface (Prerequisites "Licenses and entitlements", Overview features table, FAQ, Maintain-environment critical-actions list, Graph `windowsupdates` prerequisites, Intune update-management overview) lists **Microsoft 365 F3 as a qualifying Autopatch license**, and the `SPE_F1` roster carries `Windows_Autopatch`. **F3 IS Autopatch-licensed and compliant** (full feature set incl. E3+/F3-only support requests); Autopatch reaches F3 via the suite entitlement. **F1 is NOT** an Autopatch license. Full determination + compliance conditions in docs/decisions/2026-07-05. Pending maintainer sign-off.

---

## Entry: No desktop Office on Frontline (family-level, added 2026-07-05)

**What it is:** No F bundle includes the installable Microsoft 365 desktop apps (Word/Excel/PowerPoint/Outlook/etc.). F3 grants Office **for the web + mobile edit**; F1 grants Office for the web + mobile **read-only**. This is a Frontline-family property that holds regardless of which Office web/mobile service-plan tier a given F bundle carries, so it is documented here rather than only in the Office app plan files.

**Limits/thresholds (user-facing, exact):** F3/F1 OneDrive = **2 GB**; F3 Exchange mailbox = **2 GB** (F1 = no mailbox rights); mobile apps limited to devices with integrated screens **< 10.9"**. Exact values per CLAUDE.md "limits are features."

---

## Entry: Exchange Online Archiving inclusion (bundle-determined)

**What it is:** Whether a mailbox gets included cloud archive + auto-expanding archiving (up to 1.5 TB) without an add-on.

**Why noted here:** Archiving inclusion tracks the bundle, not just the Exchange plan tier. Microsoft lists bundles that **include** archiving (no add-on needed): Exchange Online Plan 2, Business Premium, M365 E3, M365 E5, Office 365 E3/E5, plus F5 Compliance and A3/A5. Bundles that **require** the Exchange Online Archiving add-on: Exchange Online Plan 1, Exchange Online Kiosk, Business Basic, Business Standard, Office 365 E1, Office 365 F3, M365 F3. This is a bundle-level rollup of an underlying plan-tier behavior; when deriving comparisons, prefer the component-plan delta (Exchange P1→P2) but record the bundle inclusion here for cross-checking.

---

## Entry: Microsoft 365 Copilot Chat — all-suite baseline (added 2026-07-09, STAGED, pending sign-off)

**What it is:** the July 2026 packaging update expands **Copilot Chat** in Outlook (open-content awareness across the inbox/calendar/meetings the user has open, Roadmap 531910), plus Word/Excel/PowerPoint agents and — for admins — the **Copilot Chat usage report**. **Web-grounded only — NOT grounded in organizational/enterprise data** (org-data grounding is the paid Microsoft 365 Copilot). No Microsoft 365 Copilot ($30) license required. *(Corrected on the 2026-07-16 live re-verify: prior "enterprise-data reasoning" and "Copilot Chat Analytics" wording overstated the free baseline.)*

**Why bundle-level, not plan-level:** it is delivered **uniformly across every in-scope suite** (Business Basic/Standard/Premium, Office 365 E1, Microsoft 365 E3/E5, Frontline F1/F3) as a baseline, not attributable to a single component-plan SKU.

**Modeling rule — NET-ZERO for inter-bundle comparison:** because Copilot Chat is present on every in-scope bundle, it contributes **nothing** to any bundle-to-bundle delta. Documented here so it is not mistaken for a differentiator, and so a reviewer sees it was consciously excluded from deltas rather than missed. Classification: user-facing (Chat) + admin-facing (Copilot Chat usage report) → **both**. See [[feature-classification]].

**Do not conflate with:** Microsoft 365 Copilot (the $30/user add-on) and Copilot Business — both **excluded** from this baseline; and Microsoft **Security Copilot** (E5 capacity-metered inclusion — see the `none--security-copilot` delta), a different product.

**Status:** staged 2026-07-09, **NOT validated** — pending maintainer sign-off. Open sub-flag: confirm Copilot Chat Analytics admin scope and whether any in-scope suite is excluded.

Sources: https://learn.microsoft.com/microsoft-365/copilot/release-notes#july-01,-2026 (Roadmap 531910; no Copilot license required, accessed 2026-07-09); https://learn.microsoft.com/copilot/overview#differences-between-copilot-chat-and-microsoft-365-copilot (Copilot Chat vs Microsoft 365 Copilot boundary, 2026-07-09); https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates (2026-07-09).

---

## Rules for adding entries

1. An entry belongs here only if it cannot be attributed to one component-plan SKU's canonical feature set. If it can, document it in research/plans/ instead.
2. Every entry needs a Microsoft Learn citation and access date.
3. If sources conflict, flag the conflict explicitly and open a decision record. Never pick a side silently (CLAUDE.md guardrail).
4. Seat limits and family-wide constraints live in [[bundle-families]], not here, unless they manifest as a discrete feature entitlement.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Business Premium = WINBIZ (Windows 10/11 Business); E3/E5 = WIN10_PRO_ENT_SUB (Windows 10/11 Enterprise) — distinct service plans | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Windows 11 Enterprise E3/E5 per-user subscription; OS features, cloud capabilities, use rights; E5 adds Defender for Endpoint P2; F3 includes Windows Enterprise E3 (minus MDOP/LTSC/Autopatch) | https://learn.microsoft.com/windows/whats-new/windows-licensing | 2026-05-28 |
| Windows Enterprise + Intune + Entra ID P1 included in M365 E3, E5, F3, A3, A5, and Business Premium | https://learn.microsoft.com/windows-365/enterprise/windows-365-flex-license | 2026-05-28 |
| Same eligibility list (Windows Enterprise/Intune/Entra P1 incl. Business Premium) | https://learn.microsoft.com/windows-365/enterprise/windows-365-reserve-license | 2026-05-28 |
| Bundles that include archiving vs. require Exchange Online Archiving add-on | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#exchange-online-archiving-plans | 2026-05-28 |
| F3 `SPE_F1` roster includes `WIN10_ENT_LOC_F1` = "Windows 10 Enterprise E3 (Local Only)"; F1 roster carries no Windows Enterprise plan | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-07-05 |
| F3 Windows 11 Enterprise entitlement footnoted "VDI only for licensed users of a shared device with a Qualifying OS (except AVD)"; no desktop apps on F plans; F3/F1 OneDrive 2 GB; F3 mailbox 2 GB, F1 no mailbox rights; mobile limited to screens < 10.9" | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline | 2026-07-05 |
| **Resolution source:** "Windows Enterprise E3 in Microsoft 365 F3 has all the OS features, and most of the cloud services and use rights, included with regular Windows Enterprise E3"; F3 does not come with MDOP, Windows LTSC Enterprise, Windows Autopatch (as SA benefits) | https://learn.microsoft.com/windows/whats-new/windows-licensing#windows-11-enterprise | 2026-07-05 |
| M365 F3 is an eligible license for Windows 10/11 Enterprise on Azure Virtual Desktop and Windows 365 (grants VDI/AVD access rights) | https://learn.microsoft.com/azure/virtual-desktop/prerequisites#operating-systems-and-licenses | 2026-07-05 |
| Subscription activation: Pro→Enterprise step-up, per-user, up to 5 devices/user, Entra joined/hybrid joined required | https://learn.microsoft.com/windows/deployment/windows-subscription-activation | 2026-07-05 |

*Created 2026-05-28. Frontline (F-tier) entries added 2026-07-05; re-verify after 2027-01-05. Re-verify pre-existing Microsoft sources after 2026-11-28 (6-month rule).*
