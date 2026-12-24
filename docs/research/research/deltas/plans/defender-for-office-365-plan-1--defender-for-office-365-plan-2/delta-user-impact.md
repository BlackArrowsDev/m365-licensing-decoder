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
severity_scale: transparent | disruptive | destructive
---

# User impact: Microsoft Defender for Office 365 Plan 1 → Plan 2

The Plan 1 → Plan 2 delta is almost entirely **admin/SOC-facing** (Threat Explorer, AIR, advanced hunting, Threat Trackers, Campaign Views, Defender XDR investigation). End users do not interact with those. The one user-visible Plan 2 addition is **Attack Simulation Training**, which is a deliberate, benign user touchpoint (simulated phishing emails and assigned training). On the upgrade direction this is additive and non-disruptive; the front-line mail protections users already experience (Safe Links/Attachments warnings, anti-phishing) are Plan 1 capabilities and are unchanged.

The table below classifies severity **on the downgrade direction (removal)**, per project convention.

| User-facing change | On downgrade (Plan 2 → Plan 1) | Severity |
|---|---|---|
| **Safe Links / Safe Attachments / anti-phishing protections** | No change — these are Plan 1 capabilities, retained. | **transparent** |
| **Attack Simulation Training** | Removed — users no longer receive simulated phishing campaigns or assigned security training. A loss of a user-facing program, but no user content/access lost. | **disruptive** |
| **Priority account protection (for tagged users)** | Enhanced protection for priority accounts is removed; those users fall back to standard Plan 1 protection. No perceptible UI change; latent exposure for high-value accounts. | **transparent** (direct) / latent risk |
| **Threat Explorer / AIR / advanced hunting / Threat Trackers / Campaign Views / Defender XDR investigation** | Removed, but all admin/SOC-facing — no direct user-visible change. | **transparent** (direct) |
| **Latent breach exposure** | Indirect: without automated investigation/response and deep hunting, incidents may dwell longer and remediate slower, raising the chance a user is eventually affected. Not an immediate, perceptible change. | **transparent** (with elevated latent risk) |

## Notes for the classifier

- **Upgrade direction (P1 → P2): treat as transparent**, with one additive user touchpoint — **Attack Simulation Training** (benign, opt-in by admin). No user-facing protection or data changes.
- **Downgrade direction (P2 → P1): the only directly user-facing loss is Attack Simulation Training (disruptive — a program ends).** Everything else lost is admin/SOC-facing and directly transparent to users.
- **Do not classify the broader downgrade as destructive on the user dimension** — no user content or mailbox access is removed at transition; front-line mail protection (Safe Links/Attachments/anti-phishing) persists from Plan 1.
- This is another case where **admin impact is substantial while user impact is largely transparent** — surface the investigation/response/automation loss on the admin dimension, and reserve the lone user-facing flag for Attack Simulation Training.
- The priority-account *protection* loss carries elevated latent risk for high-value accounts — a one-line caution, not a user-facing severity escalation.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Front-line protections (Safe Links/Attachments, impersonation anti-phishing) are Plan 1 capabilities retained into Plan 2 | https://learn.microsoft.com/defender-office-365/mdo-about | 2026-06-19 |
| Attack Simulation Training (user-facing campaigns/training) and Priority account protection are Plan 2 additions; Threat Explorer/AIR/advanced hunting/Trackers/Campaigns are admin/SOC functions | https://learn.microsoft.com/defender-office-365/mdo-about#defender-for-office-365-plan-1-vs-plan-2-cheat-sheet | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
