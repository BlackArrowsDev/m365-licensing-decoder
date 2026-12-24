---
delta_type: plan
workload: Endpoint security
from_key: defender-for-business
from_sku: MDE_SMB
to_key: defender-for-endpoint-plan-1
to_sku: MDE_LITE
direction: downgrade
source_plan_files:
  - research/plans/microsoft-defender-for-business.md
  - research/plans/microsoft-defender-for-endpoint-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: Defender for Business → MDE Plan 1

Endpoint security is predominantly **admin/SOC-facing**. The capabilities lost in this downgrade (EDR, AIR, automatic attack disruption, vulnerability management, threat analytics, monthly reporting) operate behind the scenes — end users do not interact with them directly. The user-visible endpoint surfaces (antivirus prompts, web-threat and web-content-filtering block pages, controlled-folder-access prompts) are delivered by capabilities **retained** in MDE Plan 1, so they are unchanged.

| User-facing change | On downgrade (DfB → MDE P1) | Severity |
|---|---|---|
| **Antivirus prompts / next-gen protection behavior** | No change — next-gen protection is retained in MDE P1. | **transparent** |
| **Web-threat & web-content-filtering block pages** | No change — retained in MDE P1. | **transparent** |
| **Controlled folder access / device-control prompts** | No change — ASR/controlled folder access/device control retained. | **transparent** |
| **EDR / AIR / attack disruption / vulnerability management / threat analytics** | Removed, but these are admin/SOC-facing — no direct user-visible change. | **transparent** (direct) |
| **Latent breach exposure** | Indirect: without automated detection/response and attack disruption, security incidents may dwell longer and remediate slower, raising the chance a user is eventually affected by a compromise. Not an immediate, perceptible change. | **transparent** (with elevated latent risk — see note) |

## Notes for the classifier

- On the **user dimension**, treat this downgrade as **transparent**: no user-facing capability or data is removed. The user-visible endpoint surfaces are all delivered by retained MDE P1 features.
- The substance of this delta is **admin/security-posture** — see delta-admin-impact.md. Surface the loss prominently on the **admin** dimension, not the user dimension.
- Do not classify the user impact as disruptive/destructive: nothing the user touches changes and no user data is lost at the moment of transition. The elevated breach exposure is a **latent risk**, worth a one-line caution but not a user-facing severity escalation.
- This is the canonical case where **admin impact is severe while user impact is transparent** — the two dimensions diverge, which is exactly why the app models them separately.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| MDE P1 retains next-gen protection, ASR, web/network protection, web content filtering, device control (the user-visible surfaces) | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| Lost capabilities (EDR, AIR, attack disruption, vuln mgmt, threat analytics) are administrative/SOC functions in Defender for Business | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
