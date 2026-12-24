---
delta_type: plan
workload: Audio conferencing
from_key: none
from_sku: ""
to_key: audio-conferencing
to_sku: MCOMEETADV
direction: upgrade
source_plan_files:
  - research/plans/microsoft-365-audio-conferencing.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: (none) → Microsoft 365 Audio Conferencing

**What this is:** the audio-conferencing diff where the lower bundle has no Audio Conferencing workload at all and the higher bundle adds Microsoft 365 Audio Conferencing (`MCOMEETADV`). This is the net-new PSTN dial-in/dial-out layer for Teams meetings gained at the E5 tier (and via an add-on on Business Basic/Standard/Premium, E1, and E3). It is the reusable building block the app joins to whenever a bundle pair has `none` on one side and `audio-conferencing` on the other — most importantly the E3 → E5 transition.

> **`from_key: none` modeling note.** The floor below Audio Conferencing is **VoIP-only Teams meetings** (join via the Teams app or browser), which is part of the Microsoft Teams workload and documented under [[microsoft-teams]] — not a separate Audio Conferencing tier. The Audio Conferencing (`MCOMEETADV`) workload is genuinely **absent** below E5 (confirmed: `SPE_E3` contains no `MCOMEETADV`; `SPE_E5` adds it), so `from_key` is `none`. Teams meeting features (scheduling, lobby, recording, capacity) persist unchanged on both sides; Audio Conferencing adds only the PSTN leg.

Feature definitions are not restated — see [[microsoft-365-audio-conferencing]].

## Capabilities gained ((none) → +Audio Conferencing)

| Capability | Classification |
|---|---|
| PSTN dial-in to Teams meetings — the licensed organizer's meetings include a dial-in number and conference ID; callers join the audio bridge from any phone (audio only — no chat/screen-share/files over the phone leg) | both |
| Dial-out from a meeting — add external participants by calling their PSTN number from within the meeting; includes "Call me at" (Teams calls the user's phone) | both |
| Find a local number — every invite lists all dial-in numbers for the bridge; a caller may use any number assigned to the bridge | user-facing |
| Toll and toll-free service numbers for conferencing bridges (toll: invitee pays; toll-free: invitee doesn't, availability varies by country/region) | admin-facing |
| Dedicated vs. shared numbers (dedicated: org-only, dial-in language changeable / multilingual auto-attendant; shared: cross-org, language fixed) | admin-facing |
| Acquire service numbers via Teams admin center, porting, or request form (country/region dependent) | admin-facing |
| Audio Conferencing pay-per-minute (Volume/Licensing only) — per-minute alternative to the per-user license; requires Communications Credits | admin-facing |
| Extended US/Canada dial-out add-on — virtually unlimited dial-out to US/Canada (fair use), not deducted from the Zone A pool or Communications Credits | admin-facing |
| Operator Connect Conferencing — source bridge numbers from a participating operator alongside or instead of Microsoft numbers (see boundary) | admin-facing |

## Limits / thresholds (exact)

- **Per-organizer license floor:** only the meeting **organizer** needs `MCOMEETADV`. Attendees who dial in (or are dialed out to) need **NO license** of their own. This is a per-scheduler/per-organizer license, not per-attendee.
- **Phone leg is audio only** — no chat, screen-share, or files over the dial-in connection.
- **Toll-free dial-in usage and certain international/zone dial-out usage require Communications Credits**; pay-per-minute Audio Conferencing also requires Communications Credits.
- **Extended US/Canada dial-out** is "virtually unlimited" under fair use and is not deducted from the Zone A dial-out pool or Communications Credits.
- **Country/region availability:** Audio Conferencing and toll-free numbers are not available in all countries/regions.

## Not affected / boundary

- **Audio Conferencing is NOT a Calling Plan and NOT PBX calling.** It provides PSTN access to *meetings* only. Making/receiving ordinary external phone calls requires [[microsoft-teams-phone]] (`MCOEV`) **plus** a PSTN solution — a separate workload (`none--teams-phone`). Even Operator Connect Conferencing covers *meeting* audio only; a separate calling plan is still required for external PSTN calls.
- **Operator-numbers-only conferencing** (no Microsoft numbers) requires a separate Operator Connect Conferencing license add-on, distinct from `MCOMEETADV`.
- **Teams meeting features** (scheduling, lobby, recording, capacity) are unchanged and governed by [[microsoft-teams]].

## Citations

Derived from [[microsoft-365-audio-conferencing]]; underlying Microsoft sources are cited there. Primary:

| Claim | Source | Accessed |
|---|---|---|
| `MCOMEETADV` = "Microsoft 365 Audio Conferencing"; included in M365 E5 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Audio Conferencing = dial-in/dial-out PSTN to Teams meetings; only license users who schedule/lead meetings; attendees join unlicensed with number + conference ID | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365 | 2026-06-19 |
| Toll vs toll-free; dedicated vs shared numbers; dedicated allows language change; find-a-local-number; any bridge number may be used | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365#audio-conferencing-bridges | 2026-06-19 |
| Pay-per-minute (Volume/Licensing) requires Communications Credits | https://learn.microsoft.com/microsoftteams/audio-conferencing-pay-per-minute | 2026-06-19 |
| Extended US/Canada dial-out add-on — virtually unlimited (fair use), not deducted from Zone A pool / Communications Credits | https://learn.microsoft.com/microsoftteams/dial-out-minutes-canada-us | 2026-06-19 |
| Operator Connect Conferencing = use operator numbers on the bridge; still need a calling plan for external PSTN calls; participants need no license | https://learn.microsoft.com/microsoftteams/operator-connect-conferencing-plan | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
