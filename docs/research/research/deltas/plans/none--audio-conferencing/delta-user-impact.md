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
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft 365 Audio Conferencing

Audio Conferencing is **both** (admin assigns the per-organizer license and configures bridges/numbers; organizers and dial-in/dial-out participants directly experience PSTN access to meetings). Severity is stated for the **removal** direction (Audio Conferencing → VoIP-only meetings). No user data is lost, but removal eliminates the phone-join option for the organizer's meetings.

| User-facing change | Gain ((none) → +Audio Conferencing) | Removal (Audio Conferencing → VoIP-only) | Severity (on removal) |
|---|---|---|---|
| **Dial-in to meetings** | The organizer's meetings carry a dial-in number + conference ID; anyone can join the audio bridge by phone. | Meetings lose the dial-in number; participants must join via the Teams app or browser (VoIP). | **disruptive** — phone-join capability lost for those who relied on it |
| **Dial-out / "Call me at"** | From within a meeting, add an external participant by calling their phone; "Call me at" rings the user's phone. | Dial-out and "Call me at" unavailable; no PSTN bridge into the meeting. | **disruptive** — capability lost |
| **Find a local number** | Invites list all bridge dial-in numbers; callers pick any number on the bridge. | No dial-in numbers listed. | **disruptive** — capability lost (tied to dial-in) |
| **Toll-free dial-in for invitees** | Invitees can join without paying (where toll-free is configured/available). | Toll-free join unavailable. | **disruptive** — convenience/access lost where used |

## Notes for the classifier

- This is a genuine `none → present` net-new workload; on the **upgrade** direction every row is a new user-facing capability (rate as a clear gain). The benefit accrues to the *organizer's* meetings and to any phone-joining participant; only the organizer is licensed.
- All rows are **disruptive** on removal (loss of access/capability), not **destructive** — no user data or non-recoverable configuration is lost by the license removal. Meeting content and recordings live in Teams and are unaffected.
- **Attendee asymmetry (project-critical):** attendees who dial in or are dialed out to need no license, so the user-facing benefit of a bundle gain extends beyond the licensed organizer to everyone they invite. The app should attribute dial-in value to organizer roles, not to every seat.
- **Caveat:** toll-free dial-in and international dial-out depend on Communications Credits and regional availability; absent those, the toll-free/international rows deliver no value even with the license present.

## Citations

Claims derive from [[microsoft-365-audio-conferencing]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Dial-in/dial-out PSTN to meetings; "Call me at"; only organizers licensed; attendees join unlicensed | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365 | 2026-06-19 |
| Find-a-local-number; toll vs toll-free | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365#audio-conferencing-bridges | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
