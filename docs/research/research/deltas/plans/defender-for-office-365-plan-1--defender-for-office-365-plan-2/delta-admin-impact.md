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

# Admin impact: Microsoft Defender for Office 365 Plan 1 → Plan 2

The administrative substance of this upgrade is **investigation, response, and automation depth**. Plan 2 unlocks Defender XDR integration (advanced hunting, incident/alert investigation, AIR surfaces) plus attack simulation training and Threat Explorer. None of these is automatic — each is a new admin/SOC capability that must be configured and operationalized to deliver value.

## Prerequisites / migration blockers (resolve first)

1. **Confirm the destination bundle actually contains `THREAT_INTELLIGENCE` (MDO Plan 2).** Business Premium carries MDO Plan 1 only; **E3 carries no MDO at all**. The path to Plan 2 is **Business Premium → E5** (or E3 → E5, which is a none→P2 gain, not this tier change). Do not assume Plan 2 capabilities until the Plan 2 service plan is confirmed present.
2. **Per-user MDO Plan 2 licensing.** Users must be licensed for MDO Plan 2 and included in the relevant policies. Inherited Plan 1 prerequisite: for Safe Links in Office apps, users must be signed in on supported Microsoft 365 Apps clients with modern auth. Organization-wide MDO licenses do not require per-user assignment.
3. **Defender XDR integration is the unlock for several Plan 2 capabilities** — advanced hunting, incident/alert investigation, and AIR surfaces depend on it. Plan 1 has **no** Defender XDR integration; this is a Plan 2-only unlock that must be in place before those capabilities can be used.
4. **Safe Documents is NOT obtained by this upgrade.** It requires Microsoft 365 E5 / Microsoft Defender Suite (`SAFEDOCS`), not MDO Plan 2. If Safe Documents is a requirement, it is a separate E5/Defender-Suite prerequisite — do not plan for it as a Plan 2 capability.

## Reports to run before the transition

- **Real-time detections usage (P1)** — baseline current threat-report consumption so the move to Threat Explorer (expanded views/filtering/actions) is adopted deliberately; Explorer supersedes Real-time detections.
- **Current anti-phishing / Safe Links / Safe Attachments policy inventory** — these Plan 1 policies persist into Plan 2; document them so Plan 2 additions layer cleanly rather than re-creating baseline protection.
- **Priority account tags inventory** — P1 already supports the Priority account *tag*; capture tagged accounts so the Plan 2 priority-account *protection* can be scoped to them at cutover.
- **SOC tooling / SIEM integration inventory** — document existing Office 365 Management API integrations (P1) so the added Defender XDR API integrations (advanced hunting, incidents, streaming) are wired without duplication.

## Configuration steps after the transition (Plan 2 baseline)

| Step | Action | Source |
|---|---|---|
| Stand up Threat Explorer | Adopt Email & collaboration > Explorer (replaces Real-time detections); build saved queries and views. Explorer presence confirms Plan 2. | https://learn.microsoft.com/defender-office-365/threat-explorer-real-time-detections-about |
| Configure Attack Simulation Training | Create simulated phishing/social-engineering campaigns and assign training; data retained 18 months. | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet |
| Enable AIR | Configure Automated Investigation and Response (AIR from Threat Explorer; AIR for compromised users) and review automated playbooks. | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability |
| Enable Defender XDR integration | Turn on advanced hunting (incl. Teams messages), incident/alert investigation, and Threat Trackers / Campaign Views in Defender XDR. | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet |
| Scope priority account protection | Apply Plan 2 enhanced protection to existing priority-account tags. | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet |
| Wire SIEM (Defender XDR APIs) | Integrate advanced hunting, incidents, and streaming via Defender XDR APIs in addition to the existing Office 365 Management API integrations. | https://learn.microsoft.com/defender-office-365/mdo-data-retention |

## Downgrade note (Plan 2 → Plan 1)

Reverse direction (e.g., E5 → Business Premium on the email-security axis) **loses** Threat Explorer (reverts to Real-time detections), Attack Simulation Training, AIR, advanced hunting, Threat Trackers, Campaign Views, Defender XDR incident/alert investigation, remove-users-from-Teams-chats, priority-account *protection*, and the Defender XDR SIEM integration. The full Plan 1 prevent/detect baseline (Safe Links/Attachments, impersonation anti-phishing, preset policies, ZAP for Teams) is **retained**. Treat as a **loss of investigation/response/automation depth** — a SOC-posture regression, not a loss of front-line mail protection. Note the far worse trap is Business Premium → **E3** (loses MDO entirely to the EOP baseline), tracked separately.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Plan 2 adds Attack simulation training, Priority account protection, Threat Explorer, Threat Trackers, Campaign Views, AIR, advanced hunting, Defender XDR investigation, remove from Teams chats, SIEM integration; Plan 1 in Business Premium / E3-G3; Plan 2 in E5/A5/G5 | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet | 2026-06-19 |
| Defender XDR integration unlocks advanced hunting / incident-alert investigation / AIR surfaces (Plan 2 only; Plan 1 has none) | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability | 2026-06-19 |
| Safe Documents requires E5 / Defender Suite (SAFEDOCS), not MDO Plan 2 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Retention windows (Explorer/Trackers/Campaigns/Advanced Hunting 30d, AIR 60d/30d, Attack simulation 18 months, Action Center 180d) | https://learn.microsoft.com/defender-office-365/mdo-data-retention | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
