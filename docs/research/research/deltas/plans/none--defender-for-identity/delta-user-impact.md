---
delta_type: plan
workload: Identity threat detection
from_key: none
from_sku: ""
to_key: defender-for-identity
to_sku: ATA
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-identity.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft Defender for Identity

Defender for Identity is an **admin/SecOps tool** — posture assessments, threat detection, investigation, and response surfaced in the Microsoft Defender portal. End users do not interact with it directly; impact is mediated entirely through admin response actions on compromised accounts. There is **no user-facing surface** to this workload.

The severity table below describes the **removal** direction (Defender for Identity → none) per the severity scale, since severity classifies what a user loses. On the **gain** direction (none → Defender for Identity) the user gains nothing they directly perceive.

| User-facing change | On removal (Defender for Identity → none) | Severity |
|---|---|---|
| **Any direct end-user surface** | None exists — the product is operated entirely by admins/SecOps in the Defender portal. | **transparent** |
| **Account-compromise response experienced by a user** | Indirect: an admin may force password reset / disable / step-up on a flagged account. That admin action is what a user might notice — the workload itself is invisible. | **transparent** (indirect, mediated by admin action) |
| **Latent identity-breach exposure** | Indirect: without identity threat detection, on-prem credential-theft and lateral-movement attacks may go undetected longer, raising the chance a user's identity is eventually compromised. Not an immediate, perceptible change. | **transparent** (with elevated latent risk on removal — see note) |

## Notes for the classifier

- On the **user dimension**, treat both directions as **transparent**: there is no user-facing capability or data added or removed. Defender for Identity has no end-user UI.
- The substance of this delta is **admin/security-posture** with a significant deployment dependency (sensors on DCs, on-prem AD requirement) — see delta-admin-impact.md. Surface it on the **admin** dimension only.
- This is a case where **admin impact is significant while user impact is transparent** — the dimensions diverge.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Defender for Identity is a SecOps/identity-security tool; end users do not interact with it directly; impact mediated through admin response actions | https://learn.microsoft.com/defender-for-identity/what-is | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
