---
delta_type: plan
workload: Telephony (Teams Phone)
from_key: none
from_sku: ""
to_key: teams-phone
to_sku: MCOEV
direction: upgrade
source_plan_files:
  - research/plans/microsoft-teams-phone.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: (none) → Microsoft Teams Phone

**What this is:** the telephony diff where the lower bundle has no Teams Phone (Phone System) workload at all and the higher bundle adds Microsoft Teams Phone (`MCOEV`). This is the net-new PBX-class calling layer gained at the E5 tier (and via the Teams Phone add-on on Business Basic/Standard/Premium, E1, and E3). It is the reusable building block the app joins to whenever a bundle pair has `none` on one side and `teams-phone` on the other — most importantly the E3 → E5 transition.

> **`from_key: none` modeling note.** The floor below Teams Phone is **base Teams Enterprise calling** (Teams-to-Teams VoIP calls, voicemail, music on hold, call answer/initiate by name, simultaneous-ring to other Teams users, video calls, federated calling, device switching), which is part of the Microsoft Teams workload and documented under [[microsoft-teams]] — not a separate Teams Phone tier. The Teams Phone (Phone System / `MCOEV`) workload is genuinely **absent** below E5 (confirmed: `SPE_E3` contains no `MCOEV`; `SPE_E5` adds it), so `from_key` is `none`. Base Teams calling persists unchanged on both sides and is not part of this delta.

Feature definitions are not restated — see [[microsoft-teams-phone]].

## Capabilities gained ((none) → +Teams Phone)

| Capability | Classification |
|---|---|
| Auto attendants (menu routing; dial-by-name/number directory search) — requires a Teams Phone Resource Account license | both |
| Call queues (greeting, music on hold, agent routing, channel-based, conference/transfer mode) — requires a Teams Phone Resource Account license | both |
| Call park and retrieve (unique retrieval code) | both |
| Call delegation / shared line appearance (delegates act on the delegator's behalf; barge; shared history) | both |
| Call groups (members receive calls on the user's behalf; ring all at once or in order) | both |
| Call answer/initiate by PSTN phone number or internal extension | both |
| Call forwarding and simultaneous ring to any Teams colleague OR a PSTN number | both |
| Integrated dial pad (dial by name or number from search bar / dial pad) | user-facing |
| Call blocking (PSTN numbers added to a blocked list) | both |
| Unassigned number routing (to users, auto attendants, call queues, or an announcement) | admin-facing |
| Private Line (inbound-only private phone line) | both |
| Multi-line (multiple numbers per user; alternate numbers may sit outside the primary usage location) | both |
| Redirect external phone calls (inbound external calls to forwarding settings without affecting internal calls) | both |
| External Caller ID (corporate-directory caller ID for internal calls; carrier-provided for external) | admin-facing |
| Dial plans (process/route calls by customizable dial plans) | admin-facing |
| Manage telephone numbers for the organization (number types, acquisition, management) | admin-facing |
| Emergency calling with location support / dynamic location and emergency call event notification | both |
| Media bypass support (Direct Routing only — media kept between SBC and client) | admin-facing |
| Teams Phone extensibility (contact-center integration models; full PSTN routing requires Teams Phone) | admin-facing |

## Limits / thresholds (exact)

- **No PSTN minutes or phone numbers are included.** The Teams Phone license entitles enhanced in-tenant calling and *access* to a PSTN solution; the PSTN solution is licensed/contracted separately (see boundary below and delta-admin-impact.md).
- **Auto attendant and call queue resource accounts** each require a separate **Microsoft Teams Phone Resource Account** license ($0 SKU) — distinct from the user `MCOEV` license.
- **Music on Hold (custom) is unavailable** for Shared Line Appearance (delegation) and when Call Park is used (standard MoH plays); custom MoH requires TeamsOnly mode.
- **SMS in Teams** requires a Microsoft Calling Plan number (US/PR/Canada) — not part of `MCOEV`.

## Not affected / boundary

- **Teams Phone does NOT include a Calling Plan or any PSTN connectivity.** To place/receive external calls each user additionally needs ONE of: Microsoft Calling Plan, Operator Connect, Direct Routing, or Teams Phone Mobile — separate license/contract. The `MCOEV` license alone yields enhanced in-tenant calling only.
- **Audio Conferencing (dial-in/dial-out to meetings)** is a separate workload — see [[microsoft-365-audio-conferencing]] (`MCOMEETADV`), tracked in `none--audio-conferencing`. Not part of this delta.
- **Toll-free / international dial-out usage** requires Communications Credits — separate from `MCOEV`.
- **Base Teams calling** (VoIP, voicemail, MoH, by-name answer, sim-ring to Teams users, video, federated, device switch) is unchanged and is not a Teams Phone gain — see [[microsoft-teams]].

## Citations

Derived from [[microsoft-teams-phone]]; underlying Microsoft sources are cited there. Primary:

| Claim | Source | Accessed |
|---|---|---|
| `MCOEV` = "Microsoft 365 Phone System"; included in M365 E5 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Teams Phone = call control + PBX in the cloud; PSTN solution separate from the license; needs a Teams Phone license + at least one PSTN operator solution | https://learn.microsoft.com/microsoftteams/what-is-phone-system-in-office-365 | 2026-06-19 |
| Feature split: auto attendants, call queues, call park, delegation, call groups, PSTN-number answer/initiate, forwarding/sim-ring to PSTN, dial pad, call blocking, external caller ID, dial plans, manage numbers, emergency calling, media bypass, unassigned number routing, private line, multi-line require Teams Phone | https://learn.microsoft.com/microsoftteams/here-s-what-you-get-with-phone-system | 2026-06-19 |
| Four PSTN options (Calling Plan, Operator Connect, Direct Routing, Teams Phone Mobile); combinations supported | https://learn.microsoft.com/microsoftteams/pstn-connectivity#pstn-connectivity-considerations | 2026-06-19 |
| Auto attendants/call queues require Teams Phone Resource Account licenses | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing | 2026-06-19 |
| Music on Hold restrictions (TeamsOnly mode; not for SLA delegation or Call Park) | https://learn.microsoft.com/microsoftteams/music-on-hold#feature-availability | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
