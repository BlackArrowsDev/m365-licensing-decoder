---
delta_type: family
from_key: enterprise
to_key: frontline
direction: downgrade
scope_note: >
  Family-level differences that apply when a bundle transition crosses the
  Enterprise -> Frontline family boundary, independent of component-plan
  composition. Plan-tier changes (Exchange P2->Kiosk, SharePoint P2->Kiosk,
  M365 Apps for enterprise -> Office web/mobile, etc.) are NOT captured here;
  they live in research/deltas/plans/. The overall bundle verdict is
  composition + family combined, not this file alone.
source_files:
  - research/taxonomy/bundle-families.md
  - research/taxonomy/bundle-level-features.md
  - research/taxonomy/prerequisite-patterns.md
  - docs/decisions/2026-07-05-frontline-family-scope-and-delta-backlog.md
status: raw
validated_by: none — awaiting maintainer sign-off
created: 2026-07-05
reverify_after: 2027-01-05
open_flags:
  - "Autopatch on F3: RESOLVED (proposed) — F3 IS Autopatch-licensed; item 2. Pending maintainer sign-off (reverses his prior)."
---

# Family delta: Enterprise -> Frontline

**What this is:** the differences that apply when a bundle comparison crosses the **Enterprise -> Frontline** family boundary, regardless of which component plans differ in tier. Apply this delta in addition to the relevant plan-level deltas only when the two bundles sit in different families (e.g., E3 -> F3, E5 -> F1). Per [[bundle-families]], Enterprise↔Frontline is one of two new Frontline boundaries added 2026-07-05.

**Direction:** these family-level items are **losses/restrictions** when moving Enterprise -> Frontline. This does not make every Enterprise->Frontline pair a uniform downgrade at every layer — the bundle verdict is computed from component-plan deltas **plus** this family delta. But unlike Business->Enterprise (a clean set of gains), Enterprise->Frontline is a repositioning to a mobile/shared-worker tier and is dominated by losses.

> **Reverse direction (Frontline -> Enterprise) is the common real-world move too** (a frontline worker promoted to an information-worker role). Read each item's inverse as a gain. The user/admin severities in the companion files are written primarily for the Enterprise->Frontline (downgrade) direction and flagged where the reverse is materially different.

---

## Family-level changes when crossing Enterprise -> Frontline

### 1. Windows OS edition entitlement: Windows Enterprise E3/E5 -> F3 Windows Enterprise E3 (near-parity) / F1 none

- **E-tier -> F3:** Both grant a **Windows Enterprise E3** subscription with the **same OS feature set**. Per the Windows Commercial Licensing overview, "Windows Enterprise E3 in Microsoft 365 F3 has all the OS features, and most of the cloud services and use rights, included with regular Windows Enterprise E3." So the Enterprise-gated OS features (Credential Guard, Personal Data Encryption, Windows Experience customization, Organizational messages) remain available on F3 — **this boundary is NOT a Windows OS-feature downgrade for F3.** The only Windows losses E-tier -> F3 are the Software-Assurance use rights F3 lacks: **MDOP, Windows LTSC Enterprise**, and **Autopatch as an SA benefit** (see item 2 — flagged). See [[bundle-level-features]] "Windows entitlement on Microsoft 365 F3" and docs/decisions/2026-07-05.
- **E5 -> F3 additional:** E5 carries Windows Enterprise **E5** (Defender for Endpoint Plan 2 as a Windows use right). Dropping to F3 loses MDE P2 — but that is captured in the `defender-for-endpoint-plan-1--defender-for-endpoint-plan-2` / `none--defender-for-endpoint-plan-2` **plan** delta, not here, to avoid double-counting.
- **E-tier -> F1:** F1 carries **no Windows entitlement**. This is a full loss of the Windows Enterprise edition step-up: devices that relied on the subscription-activation Pro->Enterprise upgrade revert toward Pro, and all Enterprise-gated OS features stop being entitled. Model key: `windows-enterprise` -> `none`.

### 2. Windows Autopatch — RESOLVED (proposed 2026-07-05, pending sign-off): F3 IS Autopatch-licensed; F1 is NOT

**F3 is a licensed, compliant Autopatch entitlement — this is NOT a family-boundary loss for F3.** Deep dive (2026-07-05) found six independent Microsoft surfaces affirming F3 (Autopatch Prerequisites "Licenses and entitlements" naming "Windows 10/11 Enterprise E3 or E5 **included in Microsoft 365 F3**, E3, or E5"; Autopatch Overview features table with a full F3 column; Autopatch FAQ; Maintain-environment critical-actions license list; Graph `windowsupdates` prerequisites; Intune update-management overview; plus the `SPE_F1` roster carrying `Windows_Autopatch`). F3 gets the **full** feature set, including the E3+/F3-only **Submit support requests** feature.

The lone contradicting source — Windows Commercial Licensing overview, "Windows Enterprise E3 in Microsoft 365 F3 does not come with … Windows Autopatch" — enumerates the **SA-style use rights of the Windows Enterprise E3 component** and is mis-scoped for a *service*-eligibility determination. Autopatch reaches F3 via the M365 F3 **suite** entitlement. Per source hierarchy, the service's own licensing-requirements page governs; conflict recorded (not silently discarded). See docs/decisions/2026-07-05.

**This confirms — does not revise — the validated `business--enterprise` family delta**, which already encodes F3 = Autopatch support requests. No downstream edit to validated data required.

**F1: NOT Autopatch-eligible.** F1 carries no Windows Enterprise E3 and is absent from every Autopatch license list. So on the Autopatch axis, **E-tier -> F3 = no change** (both Autopatch-entitled), but **E-tier -> F1 = loss of Autopatch entitlement.** F1 Windows devices needing Autopatch are not compliant on F1 alone.

**Compliance conditions (F3):** per-user F3 (or other qualifying license) for every device in scope; Entra ID P1/P2 + Intune (both in F3); device Intune-enrolled + Entra/hybrid joined (Entra *registered* unsupported) + corporate-owned + supported edition (Pro is supported) + GA channel + diagnostic data ≥ Required. See [[prerequisite-patterns]] and docs/decisions/2026-07-05.

### 3. Seat/eligibility model: uncapped & unrestricted -> uncapped but gated by Frontline Worker use rights

Enterprise bundles have no user cap and no per-user eligibility restriction. Frontline bundles also have no 300-style seat cap, **but** an F license may be assigned **only** to a user who meets the Frontline Worker use rights: primary device with a single integrated screen **< 10.9"**, **or** shares a primary work device with other F-licensed users, **or** other F-licensed users use the device as their primary device, **or** software/services on the shared device require the device/user to be licensed. Crossing Enterprise -> Frontline therefore **imposes a per-user eligibility constraint** that Enterprise does not have. Assigning F licenses to standard desk-based information workers is a licensing-compliance violation, not a soft guideline. See [[bundle-families]] and [[prerequisite-patterns]].

### 4. Teams frontline feature restrictions (same Teams plan, restricted at the family level)

F bundles include Teams (with-Teams SKUs) but the Frontline packaging restricts Teams independent of the component plan:

- **No Town hall** and **no Webinars** on F3/F1 (on E3/E5 these require Teams Enterprise/EEA; on F they are unavailable).
- **Teams Phone only via the Frontline-specific add-on** (Teams Phone Standard for Frontline Workers) — see [[teams-phone-standard-for-frontline-workers-addon]]. Enterprise E5 includes Phone System inline; E3 adds standard Teams Phone.
- **Frontline app pinning by default** (Walkie Talkie, Shifts, Planner, Approvals, Viva Connections as home) — a changed default Teams experience.

### 5. Frontline device paradigm + no-desktop-Office family rule (context; diffs live in plan deltas)

- The Frontline family is architected around **shared devices and kiosk** deployments (shared device mode, Managed Home Screen, kiosk profiles), whereas Enterprise assumes primarily 1:1 assigned devices. Shared device mode and kiosk are not F-exclusive *features* (they work on E licenses too), but they are the Frontline-defining deployment model and carry their own prerequisites — see [[prerequisite-patterns]].
- F bundles structurally include **no installable desktop Office** (web + mobile only; F1 read-only). The actual entitlement diff (M365 Apps for enterprise -> Office web/mobile) is a **plan-tier delta**, not counted here — see below.

---

## Not in this family delta (handled elsewhere — do not duplicate)

- **Component plan tier changes:** Exchange Online Plan 2 -> Exchange Online Kiosk (100 GB+archive -> 2 GB, no archive; F1 no mailbox rights); SharePoint Plan 2 -> SharePoint Kiosk (no personal site/site mailbox); OneDrive 1+ TB -> 2 GB; **M365 Apps for enterprise -> Office web/mobile (F3 edit, F1 read-only) — the "no desktop apps" diff**; Entra ID P2 (E5) -> P1 (F); AIP P2 (E5) -> P1 (F); **Intune Plan 2 (E-tier, post-2026-07-01) -> Intune Plan 1 (F3/F1)** — new since July 2026: E3/E5 now carry Intune Plan 2 while F stays Plan 1, so the `intune-plan-1--intune-plan-2` delta (reversed) now applies at this boundary where pre-July both sides were Plan 1 and contributed nothing. All -> `research/deltas/plans/` (several to be built — see the delta backlog).
- **E5 security/compliance workloads absent at the F base** (MDE P2, MDO P2, MDI, full MDCA, Purview suite) -> plan deltas; reachable on Frontline via F5 Security / F5 Compliance add-ons ([[m365-f5-security-addon]], [[m365-f5-compliance-addon]]).
- **Voice/analytics** (Audio Conferencing, Teams Phone, Power BI Pro) -> `none--*` plan deltas.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| "Windows Enterprise E3 in Microsoft 365 F3 has all the OS features, and most of the cloud services and use rights, included with regular Windows Enterprise E3"; F3 does not come with MDOP, Windows LTSC Enterprise, Windows Autopatch | https://learn.microsoft.com/windows/whats-new/windows-licensing#windows-11-enterprise | 2026-07-05 |
| Windows Autopatch licenses-and-entitlements: F3 IS an Autopatch license; F3 column ✔️ across update-policy management, tenant management (Support requests E3+/F3 only), reporting | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites | 2026-07-05 |
| E-vs-F family differences: no desktop apps; no Town hall/Webinars; Teams Phone via frontline add-on; frontline app pinning; F1 no Windows Enterprise | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline | 2026-07-05 |
| Frontline Worker use rights (screen < 10.9" / shared-device eligibility) | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |
| M365 F3 eligible for Windows 10/11 Enterprise on AVD/Windows 365 (Windows entitlement is not VDI-restricted) | https://learn.microsoft.com/azure/virtual-desktop/prerequisites#operating-systems-and-licenses | 2026-07-05 |
| Enterprise family = unlimited users (no cap) | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options#service-families-and-plans | 2026-07-05 |

*Created 2026-07-05. Staged research — NOT validated. Autopatch line RESOLVED (proposed): F3 IS Autopatch-licensed, F1 is not — pending maintainer sign-off (reverses his prior). Re-verify after 2027-01-05.*
