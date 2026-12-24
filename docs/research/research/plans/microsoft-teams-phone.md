# Microsoft Teams Phone

**Exact Microsoft name:** Microsoft Teams Phone — service plan `MCOEV` (GUID `4828c8ec-dc2e-4779-b502-87ac9ce28ab7`; friendly name in the licensing reference: "Microsoft 365 Phone System"). **Legacy name(s):** "Phone System"; "Cloud PBX."
**Type:** Component plan (canonical). Authoritative feature set for the Teams Phone (Phone System) service plan wherever it appears (Microsoft 365 / Office 365 E5, A5, G5; Microsoft Teams Rooms Pro/Premium; Business Voice bundles; Teams Phone with Calling Plan; and the standalone Teams Phone add-on). **Add-on for Business Basic/Standard/Premium, E1, and E3; included only at E5 tier.**
**Classification reference:** [[feature-classification]] — both: an admin enables/configures voice (policies, resource accounts, auto attendants/call queues), and users directly experience the calling capabilities (PSTN call/answer, call park, delegation, forwarding, voicemail).

> **Scope notes — delta axes.**
> 1. **Downward: no Phone System → Teams Phone.** Without `MCOEV`, Teams provides only the native VoIP calling features included with the Teams Enterprise license (Teams-to-Teams calls, voicemail, music on hold, call answer/initiate by name, simultaneous-ring to other Teams users, video calls, federated calling, device switching). Teams Phone unlocks PBX-class calling: auto attendants, call queues, call park/retrieve, call delegation (shared line), call groups, call by PSTN number/extension, external caller ID, call blocking, busy-on-busy, dial plans, private/multi-line, emergency calling. This is the Business/E3 → E5 (or + Teams Phone add-on) gain. Do not re-document base Teams calling — see [[microsoft-teams]].
> 2. **PREREQUISITE / MIGRATION BLOCKER: Teams Phone alone does NOT include PSTN minutes or phone numbers.** A separate PSTN solution is required to make/receive external calls — a Microsoft Calling Plan, Operator Connect, Direct Routing, or Teams Phone Mobile. The Teams Phone license entitles the user to enhanced in-tenant calling and *access* to a PSTN solution; the PSTN solution is licensed/contracted separately. See Prerequisites.
> 3. **Resource accounts** for auto attendants and call queues require a separate **Teams Phone Resource Account** license (Microsoft Teams Phone Resource Account — free/$0 SKU), not the user `MCOEV` license.

---

## Features INCLUDED in Microsoft Teams Phone (gained over base Teams calling)

> The features below require the Teams Phone license. Those that also place/receive external calls additionally require a PSTN solution (see Prerequisites). Items already in base Teams (voicemail, music on hold, call answer/initiate by name, simultaneous ring, video calls, federated calling, device switching, presence-based routing, secondary ringer, distinctive ring, busy-on-busy, common area phones) are NOT re-listed — see [[microsoft-teams]].

### Cloud PBX / call control — both
- **Auto attendants** (menu system routing external/internal callers to users or departments; dial-by-name/number directory search). Requires a Teams Phone Resource Account license. *(Not available without Teams Phone.)*
- **Call queues** (greeting, music on hold, agent routing, channel-based queues, conference/transfer mode). Requires a Teams Phone Resource Account license. *(Not available without Teams Phone.)*
- **Call park and retrieve** (park a call in the service; unique retrieval code).
- **Call delegation / shared line appearance** (share a line; delegates make/receive on the delegator's behalf; supports barge and shared history).
- **Call groups** (designate members to receive calls on the user's behalf; ring all at once or in order).
- **Call answer/initiate by PSTN phone number or internal extension** (base Teams allows by-name only).
- **Call forwarding options and simultaneous ring to any Teams colleague OR PSTN number** (base Teams supports forwarding/sim-ring only to other Teams users).
- **Integrated dial pad** (dial by name or number from search bar / dial pad).
- **Call blocking** (add PSTN numbers to a blocked list).
- **Unassigned number routing** (route unassigned numbers to users, auto attendants, call queues, or an announcement).
- **Private Line** (inbound-only private phone line).
- **Multi-line** (multiple phone numbers per user account; alternate numbers can be outside the user's primary usage location).
- **Redirect external phone calls** (send inbound external calls to forwarding settings without affecting internal calls).

### PSTN connectivity & admin — admin-facing
- **External Caller ID** (corporate-directory caller ID for internal calls; carrier-provided for external).
- **Dial plans** (process/route calls by customizable dial plans).
- **Manage telephone numbers for the organization** (number types, acquisition, management).
- **Emergency calling** with location support / dynamic location and emergency call event notification.
- **Media bypass support** (Direct Routing only — media kept between SBC and client).
- **Teams Phone extensibility** (contact-center integration models) — note base availability per [[microsoft-teams]]; full PSTN routing requires Teams Phone.

---

## Base Teams calling baseline (defines the downward delta)

Without `MCOEV`, the Microsoft Teams Enterprise license already provides: Teams-to-Teams VoIP calls, voicemail and voicemail user settings, music on hold, call answer/initiate by name, call forwarding to voicemail, member-of-call-group / delegate answering, transfer (including consultative) between Teams users, transfer-in-progress to another device, device switching, presence-based routing, secondary ringer, distinctive ring, busy-on-busy, common area phones, federated calling, and video calls. These are documented in [[microsoft-teams]] and are NOT Teams Phone gains.

## Features NOT included (out of the Teams Phone plan — separate licenses)

| Feature | Where it lives | Classification |
|---|---|---|
| **PSTN minutes / phone numbers** (domestic, international, toll-free) | Microsoft Calling Plan, Operator Connect, Direct Routing, or Teams Phone Mobile — separate license/contract | both |
| **Auto attendant / call queue resource accounts** | Microsoft Teams Phone Resource Account license ($0 SKU) | admin-facing |
| **Audio Conferencing (dial-in/dial-out to meetings)** | [[microsoft-365-audio-conferencing]] (`MCOMEETADV`) — separate from Teams Phone | both |
| **SMS in Teams** | Requires a Microsoft Calling Plan number (US/PR/Canada) | user-facing |
| **Toll-free / international dial-out usage** | Communications Credits | both |

## Prerequisites / migration blockers

- **PSTN connectivity is a hard prerequisite for any external calling.** Teams Phone (`MCOEV`) alone provides no phone numbers and no PSTN minutes. To call/receive on the PSTN, each user needs ONE of: **Microsoft Calling Plan** (Microsoft is the carrier; Domestic/International/Pay-as-you-go), **Operator Connect** (existing/participating carrier, carrier-managed SBCs), **Direct Routing** (customer-provided SBC; required where Calling Plan is unavailable or third-party PBX/analog interop is needed), or **Teams Phone Mobile** (SIM-enabled carrier number). Combinations are supported. See [[prerequisite-patterns]].
- **Auto attendants and call queues require a Teams Phone Resource Account license** for each AA/CQ resource account — distinct from the user `MCOEV` license.
- **Teams Phone is included only at E5 tier** (M365/Office 365 E5/A5/G5). For Business Basic/Standard/Premium, E1, and E3 it is a paid add-on per user. A Business Premium / E3 → E5 transition gains Teams Phone as an inclusion.
- **Music on Hold (custom) is unavailable** for Shared Line Appearance (delegation) and when Call Park is used (standard MoH plays); MoH requires TeamsOnly mode. Feature-level limitation.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| `MCOEV` GUID `4828c8ec-dc2e-4779-b502-87ac9ce28ab7` = "Microsoft 365 Phone System"; included in M365 E5 (no-Teams) bundle, Teams Rooms Pro/Premium, Business Voice, Teams Phone with Calling Plan | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Teams Phone = call control + PBX in M365 cloud; PSTN solution is separate from the Teams Phone license; license entitles enhanced calling + access to PSTN; needs a Teams Phone license + at least one PSTN operator solution | https://learn.microsoft.com/microsoftteams/what-is-phone-system-in-office-365 | 2026-06-19 |
| Calling features split: base Teams Enterprise vs. +Teams Phone — auto attendants, call queues, call park/retrieve, delegation, call groups, answer/initiate by PSTN number/extension, forwarding/sim-ring to PSTN, integrated dial pad, call blocking, external caller ID, dial plans, manage numbers, emergency calling, media bypass, unassigned number routing, private line, multi-line require Teams Phone; voicemail, MoH, by-name answer, device switch, federated, video are base | https://learn.microsoft.com/microsoftteams/here-s-what-you-get-with-phone-system | 2026-06-19 |
| Three PSTN options: Calling Plans (Microsoft as carrier), Operator Connect (carrier-managed), Direct Routing (customer SBC); Teams Phone Mobile as fourth; combinations supported | https://learn.microsoft.com/microsoftteams/pstn-connectivity#pstn-connectivity-considerations | 2026-06-19 |
| Choose a PSTN connectivity option: Calling Plan / Operator Connect / Teams Phone Mobile / Direct Routing; Shared Calling for migration | https://learn.microsoft.com/microsoftteams/setting-up-your-phone-system#step-2-choose-a-pstn-connectivity-option | 2026-06-19 |
| Auto attendants/call queues require Teams Phone Resource Account licenses | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing | 2026-06-19 |
| Music on Hold restrictions (TeamsOnly mode; not for SLA delegation or Call Park) | https://learn.microsoft.com/microsoftteams/music-on-hold#feature-availability | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
