---
delta_type: family
from_key: enterprise
to_key: frontline
direction: downgrade
source_files:
  - research/taxonomy/bundle-families.md
  - research/taxonomy/bundle-level-features.md
  - research/taxonomy/prerequisite-patterns.md
  - docs/decisions/2026-07-05-frontline-family-scope-and-delta-backlog.md
status: raw
validated_by: none — awaiting maintainer sign-off
created: 2026-07-05
reverify_after: 2027-01-05
severity_legend: "transparent = user notices nothing; disruptive = user loses access/capability; destructive = user loses data or non-auto-recoverable configuration"
---

# User impact: Enterprise -> Frontline family delta

Family-level, end-user-perceptible changes only. Plan-tier user impact — the 100 GB->2 GB mailbox and loss of archive (F3) / loss of mailbox entirely (F1), desktop Office -> web/mobile (F3 edit, F1 read-only), OneDrive 1+ TB -> 2 GB — is the dominant user-facing story of this transition and lives in the **plan deltas**, not here. This file covers the family-level items.

## Family-level user-facing changes (Enterprise -> Frontline)

### Windows edition entitlement

- **E-tier -> F3: transparent.** F3 retains Windows Enterprise E3 with the same OS features; the user sees no OS-level change. (The lost items — MDOP, Windows LTSC Enterprise, Autopatch-as-SA-benefit — are admin/servicing concerns, not user-perceptible.)
- **E-tier -> F1: disruptive, and destructive if PDE is in use.** The device loses the Windows Enterprise entitlement and reverts toward Pro. Enterprise-gated features the user relied on stop working: Credential Guard (background, transparent), **Personal Data Encryption** (user-facing — PDE-protected files become inaccessible if the feature is removed before decryption → **destructive**; decrypt first), Windows Experience customizations, and Organizational messages. For a frontline shared/kiosk device this is often acceptable by design, but for a former information-worker device it is a real loss.

### Teams

- **Town hall / Webinars: disruptive for organizers.** A user who hosted town halls or webinars on the E-tier can no longer create them on F. Attending an externally hosted event via link is generally unaffected; *organizing* is lost.
- **Teams Phone (PBX calling): disruptive.** Without the Teams Phone Standard for Frontline Workers add-on, a user who had a Teams phone number/calling on the E-tier loses PBX calling. Peer-to-peer VoIP within Teams still works. If calling is essential, the add-on restores it (separate PSTN still required).
- **Frontline app experience: transparent-to-mildly-disruptive (mixed).** Teams pins the frontline app set (Walkie Talkie, Shifts, Planner, Approvals, Viva Connections as home) by default. Net gain of frontline-oriented apps; a changed default layout the user will notice.

### Shared-device / kiosk workflow (if the org adopts the shared-device model on the F tier)

- **Shift sign-in / single sign-out: disruptive (by design).** On a shared device in Entra shared device mode, the worker signs in once at shift start (device becomes "theirs") and signs out device-wide at shift end, which **purges cached data** across supporting apps. Compared with an always-signed-in personal Enterprise device, this is a changed daily workflow.
- **Outlook offline unavailable on shared devices: disruptive.** In shared device mode, Outlook has no offline support and purges data at sign-out — relevant only where F3 has a mailbox (F1 has none). No cross-shift retention of drafts/local search state.

### Frontline Worker eligibility (licensing, not a feature)

- **Transparent to the user experience.** The screen-size / shared-device use rights govern *who may hold the license*; they are not a feature the user perceives. Noted so the app does not surface it as a user-facing capability change.

### Windows Autopatch

- **Transparent to users either way** (updates are a background/servicing function). The F3 Autopatch conflict (see delta-summary item 2) is a licensing/admin matter with no direct user-perceptible difference; do not surface it as user impact.

## Reverse direction (Frontline -> Enterprise): user-facing gains

- Windows Enterprise features restored (F1 users regain the Enterprise step-up where devices qualify); Town hall/Webinars and inline Teams Phone become available (with appropriate Teams licensing); desktop Office restored (plan delta). Generally non-destructive — adding capability. Shared-device shift sign-out workflow typically no longer imposed on a 1:1 Enterprise device.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| F3 retains all Windows Enterprise E3 OS features; F1 has no Windows entitlement (reverts to Pro) | https://learn.microsoft.com/windows/whats-new/windows-licensing#windows-11-enterprise | 2026-07-05 |
| PDE prerequisites/edition requirement (removal risks access to protected content) | https://learn.microsoft.com/windows/security/operating-system-security/data-protection/personal-data-encryption/ | 2026-07-05 |
| No Town hall/Webinars on F; Teams Phone via frontline add-on; frontline app pinning; F1 no mailbox | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline | 2026-07-05 |
| Shared device mode: shift sign-in/single sign-out, data purge, Outlook no offline | https://learn.microsoft.com/exchange/clients-and-mobile-in-exchange-online/outlook-for-ios-and-android/setup-with-modern-authentication#shared-device-mode-in-outlook-for-ios-and-android | 2026-07-05 |
| Frontline Worker use-rights eligibility (licensing, not user-facing) | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |

*Created 2026-07-05. Staged research — NOT validated. Re-verify after 2027-01-05.*
