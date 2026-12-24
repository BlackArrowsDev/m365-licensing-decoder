---
delta_type: plan
workload: Email & collaboration security
from_key: none
from_sku: ""        # baseline is EOP, which is part of Exchange Online — see note
to_key: defender-for-office-365-plan-1
to_sku: ATP_ENTERPRISE
direction: neutral
source_plan_file: research/plans/microsoft-defender-for-office-365-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: (none) → Microsoft Defender for Office 365 Plan 1

**What this is:** the email/collaboration-security diff where the lower bundle has only the built-in Exchange Online Protection (EOP) baseline (Business Basic/Standard) and the higher bundle adds Defender for Office 365 Plan 1 (`ATP_ENTERPRISE`, in Business Premium). Net-new MDO workload layered on top of EOP.

> **`from` modeling note:** the floor here is **EOP**, which is built into every cloud mailbox and documented under [[exchange-online-plan-1]] — not a separate MDO tier. So the MDO workload is genuinely **absent** below Premium (`from_key: none`), while EOP (anti-spam/malware/spoofing) persists unchanged on both sides and is not part of this delta.

Feature definitions are not restated — see [[microsoft-defender-for-office-365-plan-1]].

## Capabilities gained (EOP baseline → +MDO Plan 1)

| Capability | Classification |
|---|---|
| Safe Attachments for email (sandbox detonation; Block/Monitor/Dynamic Delivery) | both |
| Safe Attachments for SharePoint, OneDrive, and Teams | both |
| Safe Links for email, Office clients, and Teams (time-of-click URL detonation) | both |
| Anti-phishing with impersonation protection (user/domain/mailbox-intelligence impersonation; configurable thresholds) | both |
| Preset security policies (Built-in/Standard/Strict) + Configuration Analyzer | admin-facing |
| Real-time detections (real-time threat reports) | admin-facing |
| Email entity page; Teams message entity panel; user tags incl. Priority account | admin-facing |
| MDO reports; URL trace; email & collaboration alerts; SIEM integration; Report Message add-in | admin-facing |
| Zero-hour auto purge (ZAP) for Teams | admin-facing |

## Prerequisite coupling (see delta-admin-impact.md)

- **Safe Links in Office apps** requires Microsoft 365 Apps / Business Premium clients, modern auth, signed-in users. See [[microsoft-365-apps-for-business]].
- **Safe Attachments for SharePoint/OneDrive/Teams** requires those workloads present. See [[sharepoint-online-plan-1]], [[microsoft-teams]].

## Cross-bundle nuance (critical for the app)

- **Business Premium → M365 E3 LOSES Defender for Office 365 entirely.** MDO Plan 1 is in Business Premium; **E3 (and Office 365 E3) include neither MDO P1 nor P2** — only the EOP baseline (`SPE_E3` contains no `ATP_ENTERPRISE`). So Premium→E3 drops Safe Links, Safe Attachments, and impersonation anti-phishing back to EOP. Treat as a **complete loss to baseline**, not a within-MDO tier change. The clean upgrade is **E5 (MDO Plan 2)**.

> **Documented Microsoft-source conflict (do not silently resolve — CLAUDE.md).** The MDO overview page (learn.microsoft.com/defender-office-365/mdo-about) lists "Plan 1 — included in Microsoft 365 E3/G3," which conflicts with the authoritative service-plan reference (`SPE_E3` contains no `ATP_ENTERPRISE`) and the platform service-description table (E3 = No for Defender for Office 365). This delta and the plan file rely on the authoritative SKU manifest (`SPE_E3`): E3 carries EOP only. The overview-page phrasing reflects ladder/availability framing, not E3 SKU contents. Re-check if Microsoft reconciles the overview page.

## Not affected by this delta (define the upward boundary)

MDO Plan 2 gains — attack simulation training, Threat Explorer, Threat Trackers, AIR, advanced hunting, priority account protection — are not in Plan 1. **Safe Documents** is neither P1 nor P2 (requires E5 / Defender Suite); do not attribute it to Plan 2. See [[microsoft-defender-for-office-365-plan-1]] §"Features NOT included."
