# Microsoft Defender for Office 365 (Plan 1)

**Exact Microsoft name:** Microsoft Defender for Office 365 Plan 1 — service plan `ATP_ENTERPRISE` (legacy: "Office 365 Advanced Threat Protection / ATP Plan 1").
**Type:** Component plan (canonical). Authoritative feature set for Defender for Office 365 Plan 1 wherever it appears (Microsoft 365 Business Premium and the standalone MDO Plan 1 SKU/add-on). **Not** in Business Basic or Business Standard (those have only the built-in Exchange Online Protection baseline).
**Classification reference:** [[feature-classification]] — mostly **both** (admin authors policies; user experiences blocked links/attachments and warnings).

> **Scope notes — three tiers and a critical cross-bundle trap.**
> 1. **Tier ladder:** built-in **Exchange Online Protection (EOP)** for all cloud mailboxes → **Defender for Office 365 Plan 1** → **Plan 2**. EOP is documented in [[exchange-online-plan-1]] (anti-spam/anti-malware/anti-spoofing); this file documents what P1 adds over EOP.
> 2. **Within the Business family, MDO Plan 1 is a Business Premium addition.** Basic/Standard have only EOP. So Standard → Premium gains MDO Plan 1 in full.
> 3. **CRITICAL cross-bundle trap — Business Premium → M365 E3 LOSES Defender for Office 365.** MDO Plan 1 is included in **Business Premium**; MDO Plan 2 is in **E5**. **M365 E3 and Office 365 E3 include neither** — they carry only the EOP built-in baseline (MDO is an add-on there). The E3 service-plan list (`SPE_E3`) contains no `ATP_ENTERPRISE`. So moving Business Premium → E3 **loses** Safe Links, Safe Attachments, and impersonation-based anti-phishing on the email/collaboration dimension. This is the second "higher bundle is not a superset" case (the first is [[microsoft-defender-for-business]]). The clean upgrade is to **E5 (MDO Plan 2)**.

---

## EOP built-in baseline (what Basic/Standard have — defines the downward delta)

Exchange Online Protection (all cloud mailboxes): multi-engine anti-malware (cannot be disabled), inbound + outbound anti-spam, connection filtering, anti-spoofing within anti-phishing, Tenant Allow/Block List, quarantine, email authentication (SPF/DKIM/ARC). These are **on by default** and are **not** MDO features. Documented under [[exchange-online-plan-1]]. MDO Plan 1 layers on top.

---

## Features INCLUDED in Defender for Office 365 Plan 1 (gained over EOP)

### Prevent / detect — both
- **Safe Attachments** for email (sandbox detonation of unknown attachments before delivery; Block / Monitor / Dynamic Delivery modes)
- **Safe Attachments for SharePoint, OneDrive, and Microsoft Teams** (malicious-file detection in those workloads)
- **Safe Links** for email, Office clients, and Teams (time-of-click URL detonation/blocking). Office-app Safe Links requires Microsoft 365 Apps / Business Premium clients, modern auth, and signed-in users
- **Anti-phishing with impersonation protection**: user impersonation, domain impersonation, mailbox-intelligence impersonation (contact graph), configurable phishing-email thresholds
- Advanced protection for internal mail
- Preset security policies (Built-in / Standard / Strict) and Configuration Analyzer
- Tenant Allow/Block List for Teams domains/addresses; user-reported Teams items; Teams messages in quarantine

### Investigate — admin-facing
- **Real-time detections** (real-time threat reports) — the quick differentiator from Plan 2 (which adds Threat Explorer)
- User tags, including Priority account
- The Email entity page; Teams message entity panel
- Defender for Office 365 reports; URL trace; email & collaboration alerts; SIEM integration (Office 365 Management APIs) for alerts and detections
- Report Message add-in

### Respond — admin-facing
- Zero-hour auto purge (ZAP) for Teams

---

## Features NOT included in Plan 1 (define the MDO Plan 1 → Plan 2 / E5 delta)

| Feature | Where it lives | Classification |
|---|---|---|
| **Attack simulation training** | Plan 2 (E5) | both |
| **Threat Explorer** (Explorer) | Plan 2 | admin-facing |
| **Threat Trackers** | Plan 2 | admin-facing |
| **Automated investigation and response (AIR)** | Plan 2 | admin-facing |
| **Advanced hunting** (incl. on Teams messages); incident/alert investigation in Defender XDR | Plan 2 | admin-facing |
| **Priority account protection** | Plan 2 | both |
| Remove users from Teams chats (Teams message entity) | Plan 2 | admin-facing |
| **Safe Documents** | **Not in P1 or P2** — requires **M365 E5 / Microsoft Defender Suite** | both |

> Note: Safe Documents is a common point of confusion — it is **not** an MDO plan feature at all; it requires E5 / Defender Suite. Do not attribute it to Plan 2.

---

## Feature-level prerequisites

- **Per-user licensing:** users must be licensed for MDO, included in the relevant policies, and (for Safe Links in Office apps) signed in on supported clients. Organization-wide MDO licenses don't require per-user assignment.
- **Safe Attachments for SharePoint/OneDrive/Teams:** requires those workloads to be present (SharePoint Online / OneDrive / Teams). See [[sharepoint-online-plan-1]] and [[microsoft-teams]].
- **Safe Links in Office apps:** requires Microsoft 365 Apps / Business Premium clients with modern auth. See [[microsoft-365-apps-for-business]].
- **Downgrade caution:** Business Premium → E3 removes MDO entirely (not a downgrade *within* MDO tiers — a complete loss to the EOP baseline). Treat as destructive to MDO-dependent protections unless an MDO add-on is purchased on E3.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Tier ladder (EOP built-in → P1 → P2); P1 in Business Premium / SMB; P2 in E5/A5/G5; P1 vs P2 cheat sheet (Safe Attachments/Links, impersonation anti-phishing, real-time detections, user tags, Email entity, Teams entity, ZAP for Teams = P1; attack simulation, Explorer, Trackers, AIR, advanced hunting, priority account protection = P2) | https://learn.microsoft.com/defender-office-365/mdo-about | 2026-06-15 |
| MDO feature-availability table (Safe Attachments/Links incl. Teams, anti-phishing, real-time reports, preset policies, Report Message add-in, protection for SPO/OneDrive/Teams = P1; Threat Trackers = P2; Safe Documents = neither P1 nor P2, requires E5/Defender Suite) | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability | 2026-06-15 |
| EOP built-in baseline (multi-engine anti-malware, anti-spam, connection filtering, anti-spoofing) present for all cloud mailboxes, independent of MDO | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-protection-service-description/exchange-online-protection-feature-details | 2026-06-15 |
| Safe Documents requires M365 E5 / Defender Suite (not included in MDO plans) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-defender-for-office-365-features#defender-for-office-365-capabilities | 2026-06-15 |
| Safe Links app support requires Microsoft 365 Apps / Business Premium clients, modern auth, signed-in users | https://learn.microsoft.com/defender-office-365/safe-links-about#safe-links-settings-for-office-apps | 2026-06-15 |
| E3 service-plan list (`SPE_E3`) lacks `ATP_ENTERPRISE` (corroborates E3 has no MDO) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |

*Created 2026-06-15. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-15 (6-month rule).*
