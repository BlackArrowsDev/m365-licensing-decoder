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
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft Teams Phone

Teams Phone is **both** (admin configures voice policies, resource accounts, AA/CQ; users directly place/answer PSTN calls, park, delegate, forward). Severity is stated for the **removal** direction (Teams Phone → base Teams calling). No user data is lost, but removal eliminates a primary communication channel for users who relied on it for external phone calls — a high-impact functional loss where deployed.

| User-facing change | Gain ((none) → +Teams Phone) | Removal (Teams Phone → base Teams) | Severity (on removal) |
|---|---|---|---|
| **External PSTN calling** (with a PSTN solution) | Users place and receive ordinary phone calls by number/extension; answer/initiate by PSTN number; sim-ring/forward to a phone number. | External calling stops; only Teams-to-Teams VoIP and federated calling remain. | **disruptive** — primary calling capability lost where in use |
| **Auto attendants / call queues** | Inbound callers reach menus and agent queues; agents take queued calls. | AA/CQ routing stops; queued/menu call handling unavailable. | **disruptive** — call handling capability lost |
| **Call park & retrieve** | Park a call and retrieve it elsewhere via a code. | Park/retrieve unavailable. | **disruptive** — workflow capability lost |
| **Call delegation / shared line** | Delegates make/receive on the delegator's behalf; shared history, barge. | Shared-line/delegate calling stops. | **disruptive** — capability lost |
| **Call groups** | Designated members receive calls on the user's behalf (ring all/in order). | Call-group answering stops. | **disruptive** — capability lost |
| **Private / multi-line, call blocking, dial pad** | Multiple numbers per user, inbound-only private line, PSTN call blocking, full dial pad. | Revert to base Teams; no PSTN numbers, no blocking list, dial-by-name only. | **disruptive** — capability lost |
| **Emergency calling** | Dial emergency services with location support / dynamic location. | Emergency PSTN calling unavailable through Teams. | **disruptive** — safety-relevant capability lost |

## Notes for the classifier

- This is a genuine `none → present` net-new workload; on the **upgrade** direction every row above is a new user-facing capability (rate as a clear gain), gated on a PSTN solution being provisioned.
- All rows are rated **disruptive** on removal (loss of capability/access), not **destructive** — no user data or non-recoverable configuration is lost by the license removal itself. Numbers and voice configuration may be lost when the associated PSTN solution is decommissioned, but that is the PSTN-solution lifecycle, not the `MCOEV` license per se.
- **Practical caveat:** until a Calling Plan / Operator Connect / Direct Routing / Teams Phone Mobile solution is in place, the *external* rows deliver no user-visible value — the license alone unlocks in-tenant enhancements only. The app should not show external-calling user benefit for a bundle gain unless PSTN connectivity is also present.

## Citations

Claims derive from [[microsoft-teams-phone]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Feature split — PBX-class calling requires Teams Phone; base Teams = VoIP/voicemail/by-name/sim-ring to Teams users/video/federated | https://learn.microsoft.com/microsoftteams/here-s-what-you-get-with-phone-system | 2026-06-19 |
| PSTN solution separate from the license; needs a Teams Phone license + a PSTN operator solution for external calls | https://learn.microsoft.com/microsoftteams/what-is-phone-system-in-office-365 | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
