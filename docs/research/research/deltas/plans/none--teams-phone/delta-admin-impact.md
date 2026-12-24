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

# Admin impact: (none) → Microsoft Teams Phone

## Prerequisites / migration blockers (resolve first)

1. **PSTN connectivity is a hard prerequisite for any external calling — the license alone is not sufficient.** Teams Phone (`MCOEV`) provides no phone numbers and no PSTN minutes. To call/receive on the PSTN, each user needs ONE of: **Microsoft Calling Plan** (Microsoft is the carrier — Domestic/International/Pay-as-you-go), **Operator Connect** (participating carrier, carrier-managed SBCs), **Direct Routing** (customer-provided SBC; required where Calling Plan is unavailable or third-party PBX/analog interop is needed), or **Teams Phone Mobile** (SIM-enabled carrier number). Combinations are supported. Until a PSTN solution is in place, Teams Phone yields enhanced in-tenant calling only. See [[prerequisite-patterns]].
2. **Auto attendants and call queues require a Teams Phone Resource Account license** ($0 SKU) for each AA/CQ resource account — distinct from the user `MCOEV` license. Provision these before standing up AA/CQ routing.
3. **Communications Credits** are required for toll-free and certain international/zone dial-out usage. Set up Communications Credits if those calling scenarios are needed.
4. **Music on Hold (custom) constraints.** Custom MoH requires TeamsOnly mode and is unavailable for Shared Line Appearance (delegation) and when Call Park is used. Plan MoH expectations accordingly.

## Reports to run before the transition

- **Existing PSTN/PBX inventory** — current carrier contracts, number ranges, and any third-party PBX/analog endpoints that would dictate Direct Routing vs Calling Plan vs Operator Connect.
- **User-to-number mapping plan** — which users need external numbers, multi-line, or private lines.
- **Emergency calling / location readiness** — sites and dynamic location data needed before enabling emergency calling.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Choose PSTN connectivity | Select and provision a PSTN option (Calling Plan / Operator Connect / Direct Routing / Teams Phone Mobile) per user. | https://learn.microsoft.com/microsoftteams/setting-up-your-phone-system#step-2-choose-a-pstn-connectivity-option |
| Acquire/assign numbers | Obtain and assign telephone numbers for users and resource accounts. | https://learn.microsoft.com/microsoftteams/what-is-phone-system-in-office-365 |
| Resource accounts | Assign Teams Phone Resource Account ($0) licenses; create resource accounts for auto attendants and call queues. | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing |
| Auto attendants / call queues | Configure AA menus and call queue routing (greetings, MoH, agent routing). | https://learn.microsoft.com/microsoftteams/here-s-what-you-get-with-phone-system |
| Calling policies / dial plans | Configure dial plans, external caller ID, call blocking, unassigned number routing, and emergency calling with location. | https://learn.microsoft.com/microsoftteams/here-s-what-you-get-with-phone-system |
| Communications Credits | Enable Communications Credits for toll-free / international dial-out where required. | https://learn.microsoft.com/microsoftteams/pstn-connectivity#pstn-connectivity-considerations |

## Downgrade note (loss direction: Teams Phone → none)

Removing `MCOEV` (e.g., E5 → E3 with no Teams Phone add-on) **loses all PBX-class calling**: auto attendants, call queues, call park, delegation/shared line, call groups, PSTN-number answer/initiate, forwarding/sim-ring to PSTN, dial plans, external caller ID, private/multi-line, emergency calling, and unassigned number routing revert to base Teams VoIP calling only. Any associated PSTN solution and resource accounts must be decommissioned or re-sourced before the transition, or external calling lapses. Treat as a hard pre-transition check.

## Citations

Claims derive from [[microsoft-teams-phone]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| PSTN solution is separate from the Teams Phone license; needs a Teams Phone license + at least one PSTN operator solution | https://learn.microsoft.com/microsoftteams/what-is-phone-system-in-office-365 | 2026-06-19 |
| Four PSTN options (Calling Plan, Operator Connect, Direct Routing, Teams Phone Mobile); combinations supported | https://learn.microsoft.com/microsoftteams/pstn-connectivity#pstn-connectivity-considerations | 2026-06-19 |
| Choose a PSTN connectivity option | https://learn.microsoft.com/microsoftteams/setting-up-your-phone-system#step-2-choose-a-pstn-connectivity-option | 2026-06-19 |
| Auto attendants/call queues require Teams Phone Resource Account licenses | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing | 2026-06-19 |
| Music on Hold restrictions (TeamsOnly mode; not for SLA delegation or Call Park) | https://learn.microsoft.com/microsoftteams/music-on-hold#feature-availability | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
