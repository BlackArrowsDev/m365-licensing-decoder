---
delta_type: plan
workload: Email & collaboration security
from_key: defender-for-office-365-plan-1
from_sku: ATP_ENTERPRISE
to_key: defender-for-office-365-plan-2
to_sku: THREAT_INTELLIGENCE
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-office-365-plan-1.md
  - research/plans/microsoft-defender-for-office-365-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: Microsoft Defender for Office 365 Plan 1 → Plan 2

**What this is:** the email/collaboration-security diff between two **present, full** MDO tiers — Defender for Office 365 Plan 1 (`ATP_ENTERPRISE`, in Microsoft 365 Business Premium and standalone) and Plan 2 (`THREAT_INTELLIGENCE`, in Microsoft 365 / Office 365 E5 / A5 / G5, Microsoft Defender Suite, and standalone). Neither is `none`; Plan 2 is a **strict superset** — it includes the entire Plan 1 capability set plus investigation, response, automation, hunting, and simulation. The delta is mostly **admin-facing** (investigate/respond/automate) with a couple of **both** items (attack simulation training, priority account protection).

This is the reusable building block the app joins to whenever a bundle pair has `defender-for-office-365-plan-1` on one side and `defender-for-office-365-plan-2` on the other — most importantly **Business Premium → E5**. Feature definitions are not restated — see [[microsoft-defender-for-office-365-plan-1]] and [[microsoft-defender-for-office-365-plan-2]].

> **Reaching Plan 2 (cross-bundle note, carry — do not resolve here).** Plan 2 is reachable from **Business Premium (MDO P1)** two ways: **Business Premium → E5**, OR **Business Premium + the Microsoft Defender Suite for Business Premium add-on** (≤300 users, no family-boundary crossing — the add-on includes MDO Plan 2). Plan 2 is therefore **not E5-only**. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`. Note the separate trap that **E3 carries no MDO at all** (only the EOP baseline; `SPE_E3` contains neither `ATP_ENTERPRISE` nor `THREAT_INTELLIGENCE`) — so an E3 → E5 move is a (none → Plan 2) gain, not this (Plan 1 → Plan 2) delta. The (none)→MDO transitions are tracked separately in `research/deltas/plans/none--defender-for-office-365-plan-1/`. This artifact covers only the **Plan 1 → Plan 2** tier change.

## Capabilities gained (Plan 1 → Plan 2)

| Capability | Classification |
|---|---|
| **Attack Simulation Training** — simulated phishing/social-engineering campaigns + assigned training | both |
| **Priority account protection** — enhanced protection scoped to tagged priority accounts (P1 has the *tagging*; P2 adds the differentiated *protection*) | both |
| **Threat Explorer (Explorer)** — supersedes P1's Real-time detections: same info plus more views, more property filtering (saved queries), more actions | admin-facing |
| **Threat Trackers** — trackable threat-intelligence widgets/queries | admin-facing |
| **Campaign Views (Campaigns)** — coordinated-attack campaign analysis | admin-facing |
| **Advanced hunting** in Microsoft Defender XDR (incl. on Teams messages) | admin-facing |
| **Investigate incidents** and **investigate alerts** in Microsoft Defender XDR (P1 has no Defender XDR integration) | admin-facing |
| **Automated Investigation and Response (AIR)** — AIR from Threat Explorer and AIR for compromised users; automated playbooks | admin-facing |
| **Remove users from Teams chats** (from the Teams message entity panel) | admin-facing |
| **SIEM integration** from Defender XDR APIs (advanced hunting, incidents, streaming) — in addition to P1's Office 365 Management API alert/detection integration | admin-facing |

## Limits / thresholds (exact retention values, Plan 2)

| Data | Retention |
|---|---|
| Threat Explorer data | **30 days** |
| Threat Trackers | **30 days** |
| Campaign Views (Campaigns) | **30 days** |
| Advanced hunting | **30 days** |
| AIR — investigations metadata | **60 days** |
| AIR — email metadata | **30 days** |
| Attack simulation training data | **18 months** |
| Action Center | **180 days** |

## Capabilities lost (Plan 1 → Plan 2)

**None.** Plan 2 is a strict superset of Plan 1. The full Plan 1 set (Safe Attachments incl. SharePoint/OneDrive/Teams, Safe Links for email/Office/Teams, anti-phishing with impersonation protection, preset security policies + Configuration Analyzer, Real-time detections, user tags / Priority account tag, Email entity page, Teams message entity panel, Report Message add-in, ZAP for Teams) and the EOP baseline beneath it are retained. (Note: P2's **Threat Explorer supersedes** Real-time detections — Real-time detections is not removed; Explorer is the expanded surface.)

## Not affected / boundary

- **Safe Documents is NOT a Plan 2 feature.** It is in **neither** MDO Plan 1 nor Plan 2 — it requires **Microsoft 365 E5 / Microsoft Defender Suite** (service plan `SAFEDOCS`, GUID `bf6f5520-59e3-4f82-974b-7dbbc4fd27c7`). Do not attribute Safe Documents to Plan 2. It rides on the E5/A5 SafeDocs service plan, not on `THREAT_INTELLIGENCE`.
- **The defining Plan 2 gains** (the items in the gains table above) are: **Threat Explorer**, **Attack simulation training**, **AIR**, **Advanced hunting**, **Threat Trackers**, and **Priority account protection** — these are the canonical P1→P2 differentiators. The quick portal confirmation of Plan 2 is the presence of **Email & collaboration > Explorer**.
- **Premium compliance / E5-Security-tier** features beyond MDO Plan 2 (e.g., Safe Documents above) are out of scope for this tier delta.

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary cross-plan sources:

| Claim | Source | Accessed |
|---|---|---|
| Plan 2 = everything in Plan 1 PLUS Attack simulation training, Priority account protection, Threat Explorer, Threat Trackers, Campaign Views, AIR, advanced hunting (incl. Teams), investigate incidents/alerts in Defender XDR, remove users from Teams chats, SIEM integration; Explorer presence = quick P2 differentiator | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet | 2026-06-19 |
| Feature-availability table: Campaign Views, AIR, Attack simulation training, Defender XDR integration, Threat Trackers = Plan 2 (No in Plan 1); Threat investigation = Real-time detections (P1) vs Explorer (P2); Safe Documents = No in P1 and P2, Yes only in Microsoft Defender Suite/EDU/GOV/FLW | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability | 2026-06-19 |
| Threat Explorer (P2) supersedes Real-time detections (P1): same info plus more views, filtering with saved queries, more actions | https://learn.microsoft.com/defender-office-365/threat-explorer-real-time-detections-about | 2026-06-19 |
| Data retention: Threat Explorer 30d, Threat Trackers 30d, Campaigns 30d, Advanced Hunting 30d, AIR 60d (investigations) / 30d (email metadata), Attack simulation training 18 months, Action Center 180d | https://learn.microsoft.com/defender-office-365/mdo-data-retention | 2026-06-19 |
| Service plan THREAT_INTELLIGENCE = MDO Plan 2; SAFEDOCS = bf6f5520-...; E3 (SPE_E3) contains neither ATP_ENTERPRISE nor THREAT_INTELLIGENCE | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
