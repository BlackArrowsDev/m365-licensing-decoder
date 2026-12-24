# Microsoft Teams

**Exact Microsoft name:** Microsoft Teams — service plan `TEAMS1`.
**Type:** Component plan (canonical). This file is the authoritative feature set for the Microsoft Teams service plan wherever it appears (Business Basic, Business Standard, Business Premium — *with-Teams* variants — and Office 365 / Microsoft 365 E-tier). Microsoft Teams is not sold as a standalone Microsoft 365 service plan inside suites; the standalone purchasable products are Teams Essentials, Teams Enterprise, and Teams EEA.
**Classification reference:** [[feature-classification]]

> **Scope notes.**
> 1. **With-Teams vs. no-Teams variant.** Per the Oct 2023 (EEA/Switzerland) / Apr 2024 (worldwide) unbundling, every Business suite exists in a *with-Teams* and a *no-Teams* edition. In the no-Teams editions the `TEAMS1` service plan is absent and Teams must be licensed separately via **Microsoft Teams Enterprise** (worldwide) or **Microsoft Teams EEA** (EEA/Switzerland). For a no-Teams → with-Teams (or + Teams add-on) transition, the entire capability set in this file is the gain.
> 2. **Capability is largely uniform; the differentiators are meeting scale and a few Enterprise-only items.** Teams chat/meetings/channels are the same across Business and Enterprise. The real deltas are interactive meeting size (300 vs 1,000), large-meeting view-only overflow (Enterprise only), webinar capacity, and Live Events (Enterprise only, retiring). Document those under "Not included."
> 3. **Add-ons sit on top of Teams.** Teams Phone (Phone System), Calling Plans, Teams Premium, Audio Conferencing toll-free/international (Communications Credits), Attendee Capacity Packs, Teams Rooms — all are separately licensed and out of the base `TEAMS1` plan. Noted where relevant.

---

## Limits and thresholds (features)

### Meetings and calls
| Limit | Business bundles (Basic/Standard/Premium) | Enterprise (E3/E5 etc.) | Classification |
|---|---|---|---|
| Interactive meeting participants | **300** | **1,000** | user-facing |
| Large-meeting view-only participants | not available | up to 10,000 (11,000 total) | user-facing |
| Webinar capacity | up to 300 | up to 1,000 | user-facing |
| Town hall capacity | up to 10,000 (up to 100,000 with Attendee Capacity Pack) | same | user-facing |
| Audio/video call from chat | 20 | 20 | user-facing |
| Meeting / webinar / town hall duration | 30 hours | 30 hours | user-facing |
| Meeting recording max length | 4 hours or 1.5 GB (then auto-restarts) | same | user-facing |
| Local-download retention of recordings not in Stream | 20 days | same | user-facing |
| Max PowerPoint upload in a meeting | 2 GB | 2 GB | user-facing |
| Breakout rooms | only in meetings < 300 attendees | same | user-facing |

### Teams and channels (uniform across plans unless noted)
| Limit | Value | Classification |
|---|---|---|
| Teams a user can create | subject to a 250 directory-object limit | both |
| Teams a user can be a member of | 1,000 (incl. archived) | both |
| Members in a team | 25,000 | admin-facing |
| Owners per team | 100 | admin-facing |
| Org-wide teams per tenant | 5; up to 10,000 members each | admin-facing |
| Teams per organization | 500,000 | admin-facing |
| Channels per team | 1,000 (incl. deleted, 30-day window) | both |
| Private channels per team | **30** (canonical — both the limits page and the dedicated private-channels page, live 2026-06-18). Pending increase to **1,000** per MC1134737 (per-tenant rollout, not yet in Learn docs) — see decision record | both |
| Members in a private channel | **250** (canonical — same two Learn pages, 2026-06-18). Pending increase to **5,000** per MC1134737 — see decision record | both |
| Shared channel: teams shared with | 50 (excl. parent) | admin-facing |
| Shared channel: direct members | 5,000 | admin-facing |
| Channel conversation post size | ~100 KB per post | user-facing |

> File storage: Teams files are stored in the team's SharePoint site (each private channel gets its own SharePoint site); chat files use the user's OneDrive. SharePoint/OneDrive limits therefore govern Teams files — see [[sharepoint-online-plan-1]].

---

## Features INCLUDED in Microsoft Teams (Business with-Teams bundles)

### Collaboration and communication — user-facing
- Chat (1:1, group); persistent team conversations
- Standard channels, private channels, shared channels (Teams Connect)
- Meetings (audio/video/web conferencing); screen sharing (desktop, app, PowerPoint Live)
- Webinars (up to 300 on Business plans); town halls (up to 10,000)
- Audio/video calls from chat
- Loop integrations; Teams Apps (first- and third-party); app publishing

### Voice / audio — both (admin enables, user experiences)
- **Audio Conferencing (dial-in) — NOT included in Business bundles; paid add-on** (resolved 2026-06-18, see docs/decisions/2026-06-18-teams-audio-conferencing-and-private-channel-conflicts.md). Audio Conferencing is **included only in E5-tier** plans (M365/Office 365 E5, A5, G5). For Business Basic/Standard/Premium, E1, and E3 it requires a separate Audio Conferencing license (or the Teams Phone with Calling Plan bundle). Meeting **attendees who dial in need no license**; only organizers/schedulers do. Toll-free and international dial-out additionally require **Communications Credits**. The Teams service description SMB "Yes" reflects feature availability/usability, not license inclusion for organizers; the licensing-specific pages are authoritative for this licensing question.

### Admin — admin-facing
- Teams admin center; meeting/messaging/calling policies; lobby and external/guest access controls; call quality monitoring

---

## Features NOT included (define the Business-Teams → Enterprise-Teams delta)

| Feature | Where it lives | Classification |
|---|---|---|
| **Interactive meeting participants 301–1,000** | Enterprise (E3/E5 etc.) — Business capped at 300 | user-facing |
| **Large-meeting view-only experience** (up to 10,000; 11,000 total) | Enterprise only | user-facing |
| **Webinar capacity 301–1,000** | Enterprise — Business capped at 300 | user-facing |
| **Live Events** (up to 10,000/20,000) | Enterprise only. **Retiring July 2026** (scheduled events supported to 2027-02-28); Town Hall is the replacement and **is** available to Business | user-facing |
| **Teams Phone (Phone System)** | Add-on for Business and E3; **included in E5**. Requires a Teams Phone license + (for PSTN) a Calling Plan / Operator Connect / Direct Routing | both |
| **Audio Conferencing — included in E5-tier** (E5/A5/G5); **add-on** for Business Basic/Standard/Premium, E1, E3. A Business → E5 inclusion gain (resolved 2026-06-18) | E5-tier inclusion; add-on elsewhere | both |
| **Teams Premium** | Separate add-on across all plans (advanced meeting protection, intelligent recap, advanced webinars/town halls, etc.) | both |

---

## Feature-level prerequisites

- **Teams entirely** requires the `TEAMS1` service plan — absent in no-Teams suite editions; requires Microsoft Teams Enterprise / Teams EEA to add. See [[bundle-families]] / [[prerequisite-patterns]].
- **Teams Phone (PSTN calling):** requires a Teams Phone license **plus** a calling solution (Microsoft Calling Plan, Operator Connect, or Direct Routing). A Teams Phone Resource Account license is required for auto attendants/call queues.
- **Audio Conferencing (dial-in):** requires a per-organizer Audio Conferencing license on Business Basic/Standard/Premium, E1, E3 (included only in E5-tier). Attendees dialing in need no license.
- **Audio Conferencing toll-free / international dial-out:** requires Communications Credits.
- **Teams file sharing:** requires SharePoint Online (Teams files) and OneDrive (chat files) — both delivered via [[sharepoint-online-plan-1]]; without SharePoint, file sharing is blocked.
- **Town hall beyond 10,000 (up to 100,000):** requires Teams Premium + Attendee Capacity Pack. (Reactions/chat/polls/raise-hand cap the event at 20,000; Q&A scales to 100,000.)

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Meeting participant limits 300 (Business) vs 1,000 (Enterprise); 20/call-from-chat; 2 GB PPT; 20-day local recording retention; 4h/1.5 GB recording; 30h duration; breakout < 300 | https://learn.microsoft.com/microsoftteams/limits-specifications-teams#meetings-and-calls | 2026-06-15 |
| Teams/channels limits (250 create, 1,000 membership, 25,000 members, 100 owners, 5 org-wide, 500,000 teams, 1,000 channels, 30 private, 250 private-channel members, post ~100 KB) — canonical, re-confirmed live | https://learn.microsoft.com/microsoftteams/limits-specifications-teams#teams-and-channels | 2026-06-18 |
| Private channels 30/team and 250 members canonical (dedicated doc); 30 counts toward 1,000-channel limit | https://learn.microsoft.com/microsoftteams/private-channels#private-channel-limitations | 2026-06-18 |
| Private-channel increase to 1,000/5,000 + group-compliance migration (MC1134737; per-tenant rollout; not yet in Learn docs) — flagged pending | https://techcommunity.microsoft.com/blog/microsoftteamsblog/new-enhancements-in-private-channels-in-microsoft-teams-unlock-their-full-potent/4438767 | 2026-06-18 |
| Audio Conferencing included only in E5-tier; add-on for Business Standard/Premium/Basic, E1, E3; attendees dialing in need no license | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365#audio-conferencing-prerequisites | 2026-06-18 |
| Audio Conferencing add-on licensing: E5 includes it; E1/E3 require separate license | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#audio-conferencing-licenses | 2026-06-18 |
| Capacity comparison: interactive 1,000 (Enterprise)/300 (Business); view-only 10,000 + 11,000 total Enterprise-only; webinars 1,000; town halls to 100,000 with pack | https://learn.microsoft.com/microsoftteams/meeting-webinar-town-hall-feature-comparison#capacity-comparison | 2026-06-15 |
| Teams feature availability (Apps, Audio conferencing, Channels std/private/shared, Chat, Live Events Enterprise-only, Meetings, Screen sharing, Voice/Teams Phone add-on footnote 6, Webinars SMB 300 footnote 5, Town Hall, Loop) | https://learn.microsoft.com/office365/servicedescriptions/teams-service-description#feature-availability | 2026-06-15 |
| Audio Conferencing requires add-on license per organizer (conflict with SMB-included table); attendees dialing in need no license; Communications Credits for toll-free/international | https://learn.microsoft.com/microsoftteams/audio-conferencing-in-office-365 | 2026-06-15 |
| Live Events retire July 2026; scheduled events supported to 2027-02-28; upgrade to Town Hall | https://learn.microsoft.com/microsoftteams/limits-specifications-teams#live-events | 2026-06-15 |
| Teams files stored in SharePoint; private channels get own SharePoint site; chat files in OneDrive | https://learn.microsoft.com/microsoftteams/limits-specifications-teams | 2026-06-15 |

*Created 2026-06-15. Both open source conflicts (Audio Conferencing inclusion; private-channel limits) resolved 2026-06-18 — see docs/decisions/2026-06-18-teams-audio-conferencing-and-private-channel-conflicts.md. Town hall capacity corrected to 100,000. NOT yet validated — awaiting maintainer sign-off. Re-verify after 2026-12-18; re-check private-channel limits sooner (rollout in progress).*
