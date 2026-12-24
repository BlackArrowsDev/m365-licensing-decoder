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

# Admin impact: (none) → Microsoft 365 Audio Conferencing

## Prerequisites / migration blockers (resolve first)

1. **Communications Credits are required for toll-free dial-in and certain international/zone dial-out usage** (and for pay-per-minute Audio Conferencing). The `MCOMEETADV` license alone does not fund toll-free or international dial-out usage — set up Communications Credits before relying on those scenarios.
2. **Country/region availability is a hard constraint.** Audio Conferencing and toll-free numbers are not available in all countries/regions. Confirm regional availability before relying on dial-in for a given location.
3. **Per-organizer license floor (cost/scoping, not a hard blocker).** Only users who schedule/host audio meetings need the license; attendees who dial in or are dialed out to need none. Assigning to non-organizers is unnecessary spend.

## Reports to run before the transition

- **Meeting-organizer inventory** — which users schedule/host meetings and therefore need `MCOMEETADV` (to right-size license count).
- **Regional coverage check** — countries/regions where attendees dial in, to confirm number availability and toll-free support.
- **Dial-out usage expectations** — anticipated international/toll-free/US-Canada dial-out volume, to plan Communications Credits and the Extended US/Canada dial-out add-on.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Get service numbers | Acquire conferencing-bridge service numbers via the Teams admin center, by porting, or via request form. | https://learn.microsoft.com/microsoftteams/set-up-audio-conferencing-in-teams#step-3-get-service-numbers-for-your-conferencing-bridges |
| Configure the bridge | Assign toll/toll-free numbers; choose dedicated vs shared; set dial-in language(s) for dedicated numbers (multilingual auto-attendant). | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365#audio-conferencing-bridges |
| Assign organizer licenses | Assign `MCOMEETADV` to users who schedule/host audio meetings only. | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365 |
| Communications Credits | Enable Communications Credits for toll-free dial-in and international/zone dial-out; consider the Extended US/Canada dial-out add-on. | https://learn.microsoft.com/microsoftteams/audio-conferencing-pay-per-minute |
| Operator Connect (optional) | If sourcing operator numbers, configure Operator Connect Conferencing (note: still requires a calling plan for external PSTN calls). | https://learn.microsoft.com/microsoftteams/operator-connect-conferencing-plan |

## Downgrade note (loss direction: Audio Conferencing → none)

Removing `MCOMEETADV` (e.g., E5 → E3 with no Audio Conferencing add-on) **removes the PSTN leg from the organizer's meetings**: meetings no longer carry a dial-in number/conference ID, and dial-out / "Call me at" stops. Attendees who relied on phone dial-in must switch to the Teams app or browser (VoIP). Teams meeting features themselves are unaffected. Re-source the Audio Conferencing add-on (or move to E5) before the transition if any organizer depends on dial-in. Treat as a pre-transition check for affected organizers.

## Citations

Claims derive from [[microsoft-365-audio-conferencing]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Only license users who schedule/lead meetings; attendees join unlicensed | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365 | 2026-06-19 |
| Get/assign service numbers via Teams admin center, port, or request form | https://learn.microsoft.com/microsoftteams/set-up-audio-conferencing-in-teams#step-3-get-service-numbers-for-your-conferencing-bridges | 2026-06-19 |
| Toll/toll-free; dedicated vs shared numbers; dedicated allows language change | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365#audio-conferencing-bridges | 2026-06-19 |
| Pay-per-minute (Volume/Licensing) requires Communications Credits | https://learn.microsoft.com/microsoftteams/audio-conferencing-pay-per-minute | 2026-06-19 |
| Operator Connect Conferencing = operator numbers on the bridge; still need a calling plan for external PSTN calls | https://learn.microsoft.com/microsoftteams/operator-connect-conferencing-plan | 2026-06-19 |
| Country/region availability varies | https://learn.microsoft.com/microsoftteams/calling-plan-overview#want-to-learn-more-about-these-services | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
