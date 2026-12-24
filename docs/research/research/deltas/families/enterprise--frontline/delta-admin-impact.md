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
---

# Admin impact: Enterprise -> Frontline family delta

Covers only the family-level items. Plan-tier admin impact (Exchange P2->Kiosk mailbox migration, Apps-for-enterprise->web/mobile uninstall, Entra P2->P1 loss of PIM/Identity Protection, etc.) lives in the respective plan deltas. Microsoft's "Changing from an E plan to an F plan" article is the primary operational reference for this transition.

## Prerequisites / migration blockers (resolve first)

1. **Frontline Worker use-rights eligibility is a hard licensing gate — validate WHO is being moved before moving anyone.** An F license may be assigned only to users meeting the Frontline Worker use rights (primary device screen < 10.9", or shared/primary-shared device criteria). Moving desk-based, large-screen, single-user information workers to F licenses is a licensing-compliance violation. Build the eligible-user list first; users who don't qualify must stay on E (or move to Business). See [[bundle-families]], [[prerequisite-patterns]].
2. **[F1 target] Windows Enterprise entitlement is lost entirely — devices revert toward Pro.** If any in-scope device relied on the E-tier subscription-activation Pro->Enterprise step-up, moving the user to **F1** removes the Windows Enterprise entitlement; the device reverts to Pro at the next license check and Enterprise-gated OS features (Credential Guard, PDE, Experience customization, Organizational messages) stop being entitled. **PDE-encrypted content becomes an access risk** — decrypt before the step-down (destructive; see delta-user-impact.md). **[F3 target] this does NOT apply** — F3 retains Windows Enterprise E3 OS-feature parity.
3. **Autopatch — RESOLVED (proposed): F3 retains Autopatch; F1 does not.** Moving E->**F3** requires **no** Autopatch change — F3 is a qualifying Autopatch license (Windows Enterprise E3 included in F3), with the full feature set incl. E3+/F3-only support requests. Confirm the compliance conditions hold: per-user F3 for every in-scope device, Entra ID P1/P2 + Intune (both in F3), and device gate (Intune-enrolled; Entra/hybrid joined — Entra *registered* unsupported; corporate-owned; supported edition, Pro included; GA channel; diagnostic data ≥ Required). Moving E->**F1** is a **loss of the Autopatch entitlement** — F1 is not a qualifying license; Autopatch-registered devices whose users drop to F1 fall out of compliance and Autopatch marks the tenant's affected scope via the critical "Maintain tenant access" action. Plan an alternative update path (Windows Update client policies / update rings) for F1 Windows devices, or keep those users on F3/E3+. See [[prerequisite-patterns]] and docs/decisions/2026-07-05.
4. **Desktop Office goes to reduced-functionality mode.** Desktop apps are not licensed on F. After the switch, installed Office desktop apps enter reduced-functionality (read-only) mode; plan to uninstall and move users to Office for the web + mobile. (Plan-delta territory, noted here because it's a family-wide consequence of the move.)
5. **Teams Phone continuity.** Users with Teams Phone on the E-tier lose calling unless issued a **Teams Phone Standard for Frontline Workers** add-on (F1/F3 base) plus a PSTN option. Identify Teams-Phone-enabled users before the move; they may not be appropriate F candidates. See [[teams-phone-standard-for-frontline-workers-addon]].

## Reports to run before the transition

- **Frontline-eligibility audit** — device screen size / shared-device usage per user, to confirm who legitimately qualifies for an F license. This is the gating report.
- **Windows edition + join-state inventory** (F1 targets especially) — which devices are on Enterprise via subscription activation and will revert to Pro; PDE-encrypted devices that need decryption first.
- **Autopatch registration state** — which in-scope devices are Autopatch-registered (drives the item-3 decision once the F3 conflict is ruled).
- **Mailbox size report** (`Get-MailboxStatistics`) — identify mailboxes over 2 GB before the Exchange Kiosk downgrade (plan delta, but a hard pre-switch action). Identify archive-mailbox users (archive not available on F).
- **OneDrive usage report** — users over 2 GB (OneDrive becomes read-only over quota after the switch).
- **Teams Phone-enabled users** and **Town hall/Webinar organizers** — usage that will break on F.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Confirm license swap in one operation | Remove E and assign F in the **same** operation to avoid data-loss windows (Microsoft explicit guidance). | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline |
| [F1] Disable Outlook on the web | F1 has no mailbox rights (Exchange Kiosk = Teams calendar only); disable OWA for F1 users. | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline |
| Uninstall desktop Office | Remove desktop apps; direct users to Office for the web + mobile. | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline |
| Shared device mode / kiosk (if adopting the shared-device model) | Configure Entra shared device mode via MDM (supported apps, single-account, Entra work accounts) and/or Intune kiosk profiles / Managed Home Screen. | https://learn.microsoft.com/entra/identity-platform/msal-shared-devices ; https://learn.microsoft.com/intune/device-configuration/templates/configure-kiosk |
| Teams Phone for Frontline (if retaining calling) | Assign Teams Phone Standard for Frontline Workers + a PSTN option to eligible F users. | https://learn.microsoft.com/microsoftteams/teams-phone-licensing |
| [F1] Frontline app pinning / experience | Validate the pinned frontline app set (Walkie Talkie, Shifts, Viva Connections home). | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline |

## Reverse direction (Frontline -> Enterprise)

- Family-level items invert to gains: Windows Enterprise entitlement restored (full, incl. MDOP/LTSC/Autopatch-SA); Frontline Worker use-rights constraint lifted (any worker eligible); Town hall/Webinars/inline Teams Phone available (with the appropriate Teams licensing); desktop Office restored.
- Operationally simpler than the forward move (adding capability rarely destroys data), but plan-tier migrations still apply (2 GB -> full mailbox provisioning, OneDrive quota increase, etc.) via plan deltas.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Change license in one operation; disable OWA for F1; uninstall desktop apps; reduced-functionality mode; identify Teams Phone users; mailbox/OneDrive pre-checks | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline | 2026-07-05 |
| Frontline Worker use-rights eligibility gate | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |
| F3 retains Windows Enterprise E3 OS features; F1 has no Windows entitlement | https://learn.microsoft.com/windows/whats-new/windows-licensing#windows-11-enterprise | 2026-07-05 |
| Autopatch licenses & entitlements: F3 IS eligible ("Windows 10/11 Enterprise E3 or E5 included in Microsoft 365 F3, E3, or E5"); F3 feature columns incl. support requests | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites | 2026-07-05 |
| Autopatch features & capabilities: F3 column full feature set; support requests E3+/F3 only; April 2025 change note | https://learn.microsoft.com/windows/deployment/windows-autopatch/overview/windows-autopatch-overview | 2026-07-05 |
| Autopatch device prerequisites: Intune-enrolled, Entra/hybrid joined (registered unsupported), corporate-owned, supported editions (Pro incl.); expiry → critical "Maintain tenant access" / inactive | https://learn.microsoft.com/windows/deployment/windows-autopatch/monitor/windows-autopatch-maintain-environment | 2026-07-05 |
| Subscription activation reverts to Pro when entitlement lost | https://learn.microsoft.com/windows/deployment/windows-subscription-activation#how-it-works | 2026-07-05 |
| Teams Phone Standard for Frontline Workers requires F base + separate PSTN | https://learn.microsoft.com/microsoftteams/teams-phone-licensing | 2026-07-05 |

*Created 2026-07-05. Staged research — NOT validated. Autopatch RESOLVED (proposed): F3 retains Autopatch, F1 does not — pending maintainer sign-off. Re-verify after 2027-01-05.*
