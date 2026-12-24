# Microsoft Defender for Office 365 (Plan 2)

**Exact Microsoft name:** Microsoft Defender for Office 365 Plan 2 — service plan `THREAT_INTELLIGENCE` (GUID `8e0c0a52-6a6c-4d40-8370-dd62790dcd70`). The standalone product is also "Microsoft Defender for Office 365 (Plan 2)" string ID `THREAT_INTELLIGENCE`, product GUID `3dd6cf57-d688-4eed-ba52-9e40b5468c3e` (which bundles ATP_ENTERPRISE = the [[microsoft-defender-for-office-365-plan-1]] service plan, plus THREAT_INTELLIGENCE, plus MTP/Microsoft 365 Defender). **Legacy name(s):** "Office 365 Advanced Threat Protection Plan 2 / ATP Plan 2."
**Type:** Component plan (canonical). Authoritative feature set for Defender for Office 365 Plan 2 wherever it appears (Microsoft 365 E5 / A5 / G5, Office 365 E5, Microsoft Defender Suite, and the standalone MDO Plan 2 SKU/add-on). **Not** in any Business-family bundle (Business Premium has [[microsoft-defender-for-office-365-plan-1]]) and **not** in E3 (E3 has only the EOP baseline).
**Classification reference:** [[feature-classification]] — mostly **both** for the prevent/detect adds (admin authors policies; users experience simulations and protections) and **admin-facing** for the investigate/respond/automation adds.

> **Scope notes — one delta axis plus a Safe Documents trap.**
> 1. **Tier ladder:** built-in **Exchange Online Protection (EOP)** → **Defender for Office 365 Plan 1** → **Plan 2**. EOP is documented in [[exchange-online-plan-1]]; the P1 layer is documented in [[microsoft-defender-for-office-365-plan-1]]. This file documents only what **Plan 2 adds over Plan 1** (Plan 2 = everything in Plan 1 plus the items below).
> 2. **MDO Plan 2 is the E5-tier upgrade.** In this project, Plan 2 is reached by moving Business Premium (MDO Plan 1) → E5, or E3 (no MDO at all) → E5. Plan 2 expands Plan 1's investigation/response with automation, simulation, and hunting.
> 3. **Safe Documents is NOT an MDO Plan feature.** It is **not** in Plan 1 OR Plan 2 — it requires Microsoft 365 E5 / Microsoft Defender Suite (service plan `SAFEDOCS`). Do not attribute Safe Documents to Plan 2. See "Not included."

---

## Plan 1 baseline (defines the downward delta — do NOT re-enumerate)

MDO Plan 2 includes the entire [[microsoft-defender-for-office-365-plan-1]] capability set: Safe Attachments (incl. for SharePoint/OneDrive/Teams), Safe Links (email/Office/Teams), anti-phishing with impersonation protection, preset security policies and Configuration Analyzer, Real-time detections, user tags/Priority account tag, the Email entity page, Teams message entity panel, Report Message add-in, ZAP for Teams, and the EOP built-in baseline beneath it. The additions below are what Plan 2 layers on top.

---

## Features INCLUDED in Plan 2 (gained over [[microsoft-defender-for-office-365-plan-1]])

### Prevent / detect — both (admin configures; users experience training/protection)
- **Attack Simulation Training** — run simulated phishing and social-engineering campaigns and assign training. Attack-simulation training data is retained **18 months**. SIEM integration available via Office 365 Management APIs.
- **Priority account protection** — enhanced protection scoped to tagged priority accounts. (Note: the P1-vs-P2 cheat sheet lists Priority account protection as a Plan 2 add; the underlying "user tags, including Priority account" tagging is a Plan 1 capability — the differentiated *protection* is Plan 2.)

### Investigate — admin-facing
- **Threat Explorer (Explorer)** — replaces/supersedes Plan 1's Real-time detections; same information plus more views, more property filtering (including saved queries), and more actions. The presence of **Email & collaboration > Explorer** in the Defender portal is the quick way to confirm Plan 2. Threat Explorer data retained **30 days**.
- **Threat Trackers** — trackable threat intelligence widgets/queries. Retained **30 days**.
- **Campaign Views (Campaigns)** — coordinated-attack campaign analysis. Retained **30 days**.
- **Advanced hunting** in Microsoft Defender XDR (including advanced hunting on Teams messages). Retained **30 days**.
- **Investigate incidents** and **investigate alerts** in Microsoft Defender XDR — integration with Defender XDR (Plan 2 only).

### Respond / automate — admin-facing
- **Automated Investigation and Response (AIR)** — AIR from Threat Explorer and AIR for compromised users; automated investigation playbooks for email/collaboration threats. AIR retention: investigations metadata **60 days**, email metadata **30 days**.
- **Remove users from Teams chats** (from the Teams message entity panel) — Plan 2 only.
- **SIEM integration** from Office 365 Management APIs for automated investigations and for attack-simulation training; SIEM integration from Defender XDR APIs for advanced hunting, incidents, and streaming.

---

## Features NOT included (define the delta to E5-Security / Defender Suite tier)

| Feature | Where it lives | Classification |
|---|---|---|
| **Safe Documents** | **Not in MDO Plan 1 or Plan 2** — requires Microsoft 365 E5 / Microsoft Defender Suite (service plan `SAFEDOCS` GUID `bf6f5520-59e3-4f82-974b-7dbbc4fd27c7`) | both |

> Safe Documents is the common confusion point: it is **not** a Plan 2 feature. It rides on the E5/A5 SafeDocs service plan, present in M365 E5, Microsoft Defender Suite, and certain E5 Security add-ons — but absent from both MDO plans.

---

## Prerequisites / migration blockers

- **Per-user MDO Plan 2 licensing:** users must be licensed for MDO Plan 2, included in the relevant policies, and (for inherited Safe Links in Office apps) signed in on supported Microsoft 365 Apps clients with modern auth (inherited Plan 1 prerequisite). Organization-wide MDO licenses don't require per-user assignment.
- **Defender XDR integration is what unlocks several Plan 2 capabilities** (advanced hunting, incident/alert investigation, AIR surfaces). Plan 1 has no Defender XDR integration; this is a Plan 2-only unlock.
- **E3 → E5 (or Business Premium → E5) is the path to Plan 2.** E3 carries no MDO at all (only EOP); Business Premium carries MDO Plan 1. Confirm the target bundle includes `THREAT_INTELLIGENCE` before assuming Plan 2 capabilities.
- **Safe Documents requires E5 / Defender Suite** (a SafeDocs prerequisite, not an MDO Plan 2 capability).

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Plan 2 = everything in Plan 1 PLUS: Attack simulation training, Priority account protection, Threat Explorer (Explorer), Threat Trackers, AIR (from Explorer + for compromised users), advanced hunting (incl. Teams messages), investigate incidents/alerts in Defender XDR, remove users from Teams chats, SIEM integration; Explorer presence = quick P2 differentiator | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet | 2026-06-19 |
| MDO security ladder: Plan 2 adds phishing simulations, post-breach investigation, hunting, response, and automation; Plan 1 in M365 E3/G3 and Business Premium; Plan 2 in A5/E5/G5 | https://learn.microsoft.com/defender-office-365/mdo-about | 2026-06-19 |
| Feature-availability table: Campaign Views, Automated investigation & response, Attack simulation training, Defender XDR integration, Threat Trackers = Plan 2 (No in Plan 1); Threat investigation = Real-time detections (P1) vs Explorer (P2); Safe Documents = No in P1 and P2, Yes only in Microsoft Defender Suite/EDU/GOV/FLW | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability | 2026-06-19 |
| Threat Explorer (P2) vs Real-time detections (P1): Explorer has same info plus more views, more property filtering with saved queries, more actions | https://learn.microsoft.com/defender-office-365/threat-explorer-real-time-detections-about | 2026-06-19 |
| Data retention: Threat Explorer 30 days, Threat Trackers 30 days, Campaigns 30 days, Advanced Hunting 30 days, AIR 60 days (investigations metadata) / 30 days (email metadata), Attack simulation training data 18 months, Action Center 180 days | https://learn.microsoft.com/defender-office-365/mdo-data-retention | 2026-06-19 |
| Service plan `THREAT_INTELLIGENCE` (GUID `8e0c0a52-6a6c-4d40-8370-dd62790dcd70`) = MDO Plan 2; product `THREAT_INTELLIGENCE` GUID `3dd6cf57-d688-4eed-ba52-9e40b5468c3e` bundles ATP_ENTERPRISE + THREAT_INTELLIGENCE + MTP; SAFEDOCS = `bf6f5520-59e3-4f82-974b-7dbbc4fd27c7`; E3 (SPE_E3) contains neither ATP_ENTERPRISE nor THREAT_INTELLIGENCE | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
