# Microsoft 365 Audio Conferencing

**Exact Microsoft name:** Microsoft 365 Audio Conferencing — service plan `MCOMEETADV` (GUID `3e26ee1f-8a5f-4d52-aee2-b81ce45c8f40`). **Legacy name(s):** "Audio Conferencing in Office 365"; predates Teams under Skype for Business Online dial-in conferencing.
**Type:** Component plan (canonical). Authoritative feature set for the Audio Conferencing service plan wherever it appears (Microsoft 365 / Office 365 E5, A5, G5; Business Voice bundles; Teams Rooms Pro/Premium; and the standalone Audio Conferencing / Audio Conferencing Standard add-on). **Included at E5 tier; paid add-on for Business Basic/Standard/Premium, E1, and E3.**
**Classification reference:** [[feature-classification]] — both: an admin assigns the per-organizer license and configures conferencing bridges/service numbers; users (organizers and dial-in/dial-out participants) directly experience PSTN access to meetings.

> **Scope notes — delta axes.**
> 1. **Downward: no Audio Conferencing → Audio Conferencing.** Without `MCOMEETADV`, Teams meetings are VoIP-only (join via app/browser). Audio Conferencing adds a PSTN dial-in number on every meeting the licensed organizer schedules, plus dial-out from the meeting. This is the Business/E1/E3 → E5 inclusion gain (resolved 2026-06-18 for the Teams file — see docs/decisions/2026-06-18-teams-audio-conferencing-and-private-channel-conflicts.md). Do not re-document Teams meeting features — see [[microsoft-teams]].
> 2. **License floor nuance (project-critical): only the meeting ORGANIZER needs Audio Conferencing.** Attendees who dial in (or are dialed out to) need NO license of their own. This makes Audio Conferencing a per-scheduler/per-organizer license, not a per-attendee one.
> 3. **Distinct from [[microsoft-teams-phone]].** Audio Conferencing is PSTN access to *meetings*; Teams Phone is PBX *calling*. Toll-free and international dial-out incur usage costs requiring Communications Credits.

---

## Features INCLUDED in Microsoft 365 Audio Conferencing

### Dial-in / dial-out to Teams meetings — both
- **PSTN dial-in to Teams meetings** — the licensed organizer's meetings include a dial-in phone number and conference ID; callers join the audio bridge from any phone (audio only — no chat, screen-share, or files over the phone leg).
- **Dial-out from a meeting** — add external participants by calling their PSTN number from within the meeting; includes the "Call me at" feature (Teams calls the user's phone).
- **Find a local number** — every meeting invite includes a link listing all dial-in numbers available for the bridge; a caller may use any number assigned to the conferencing bridge.

### Conferencing bridge & numbers — admin-facing
- **Toll and toll-free service numbers** for conferencing bridges. Toll: invitee pays. Toll-free: invitee doesn't pay (toll-free availability varies by country/region).
- **Dedicated vs. shared numbers.** Dedicated: available only to your organization; the dial-in language(s) can be changed (multilingual auto-attendant for Audio Conferencing). Shared: can be shared across Microsoft 365 organizations; dial-in language cannot be changed.
- **Acquire service numbers** via Teams admin center, by porting existing numbers, or via request form (country/region dependent).
- **Audio Conferencing pay-per-minute** (Volume/Licensing only) — alternative to the per-user license; all dial-in/dial-out charged per minute and requires Communications Credits.
- **Extended US/Canada dial-out add-on** — virtually unlimited dial-out minutes to US/Canada (fair-use), not deducted from the Zone A dial-out pool or Communications Credits.

### Operator Connect Conferencing — admin-facing
- **Operator Connect Conferencing** — source Audio Conferencing bridge numbers from a participating third-party operator instead of (or alongside) Microsoft numbers. Two licensing paths:
  - **Audio Conferencing Standard subscription** (`MCOMEETADV`, included in E5; add-on otherwise): use Microsoft numbers AND expand the bridge with operator numbers; choose per-call whether outbound routes via Microsoft or the operator.
  - **Operator Connect Conferencing license** (separate add-on): operator numbers only, no Microsoft numbers; all outbound must route via the operator.
  - **Participants joining a meeting need neither license** — only the organizer with Operator Connect Conferencing capability does.
  - Note: Operator Connect Conferencing is for *meeting* audio; a separate calling plan is still required if users must place external PSTN *calls* (see [[microsoft-teams-phone]]).

---

## No-Audio-Conferencing baseline (defines the downward delta)

Without `MCOMEETADV`, Teams meetings have no PSTN dial-in number and no dial-out; participants must join via the Teams app or browser (VoIP). Scheduling, lobby, recording, and meeting capacity are governed by [[microsoft-teams]] and are unaffected. Audio Conferencing adds only the PSTN leg.

## Features NOT included (out of the Audio Conferencing plan — separate licenses)

| Feature | Where it lives | Classification |
|---|---|---|
| **External PSTN calling (PBX)** — make/receive ordinary phone calls | [[microsoft-teams-phone]] (`MCOEV`) + a PSTN solution | both |
| **Toll-free dial-in usage and international dial-out usage** | Communications Credits | both |
| **Operator-numbers-only conferencing** | Operator Connect Conferencing license (separate add-on) | admin-facing |

## Prerequisites / migration blockers

- **Per-organizer license floor.** Only users who schedule/host audio meetings need an Audio Conferencing license. **Attendees who dial in or are dialed out to need no license.** Assigning the license to non-organizers is unnecessary spend, not a blocker.
- **Included at E5 tier only.** M365/Office 365 E5/A5/G5 include `MCOMEETADV`. Business Basic/Standard/Premium, E1, and E3 require a separate Audio Conferencing add-on per organizer. A Business/E3 → E5 transition gains it as an inclusion.
- **Communications Credits required for toll-free dial-in and certain international/zone dial-out usage**, and for pay-per-minute Audio Conferencing.
- **Country/region availability.** Audio Conferencing and toll-free numbers are not available in all countries/regions; confirm regional availability before relying on dial-in.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| `MCOMEETADV` GUID `3e26ee1f-8a5f-4d52-aee2-b81ce45c8f40` = "Microsoft 365 Audio Conferencing"; included in M365 E5 bundle, Business Voice, Teams Rooms | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Audio Conferencing = dial-in/dial-out PSTN to Teams meetings; only need to license users who schedule/lead meetings; attendees with dial-in number + conference ID can join unlicensed | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365 | 2026-06-19 |
| Toll vs toll-free, dedicated vs shared numbers; dedicated allows language change; find-a-local-number; any bridge number may be used | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365#audio-conferencing-bridges | 2026-06-19 |
| Buy one Audio Conferencing license per person who schedules/hosts; toll & toll-free; country/region availability varies | https://learn.microsoft.com/microsoftteams/calling-plan-overview#want-to-learn-more-about-these-services | 2026-06-19 |
| Audio Conferencing Standard included in M365/Office 365 E5; add-on to a Teams license otherwise; Operator Connect Conferencing license = operator numbers only; participants need no license | https://learn.microsoft.com/microsoftteams/operator-connect-conferencing-plan#licensing-requirements-and-billing | 2026-06-19 |
| Operator Connect Conferencing = use operator numbers on the conferencing bridge; still need a calling plan for external PSTN calls | https://learn.microsoft.com/microsoftteams/operator-connect-conferencing-plan | 2026-06-19 |
| A3 requires Audio Conferencing add-on; A5 includes by default; dial-in toll/toll-free, dial-out, "call me at" | https://learn.microsoft.com/microsoft-365/education/guide/4-advanced/applications/advanced-applications-meeting-calling-chat | 2026-06-19 |
| Pay-per-minute (Volume/Licensing) requires Communications Credits | https://learn.microsoft.com/microsoftteams/audio-conferencing-pay-per-minute | 2026-06-19 |
| Extended US/Canada dial-out add-on — virtually unlimited (fair use), not deducted from Zone A pool/Communications Credits | https://learn.microsoft.com/microsoftteams/dial-out-minutes-canada-us | 2026-06-19 |
| Get/assign service numbers via Teams admin center, port, or request form | https://learn.microsoft.com/microsoftteams/set-up-audio-conferencing-in-teams#step-3-get-service-numbers-for-your-conferencing-bridges | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
