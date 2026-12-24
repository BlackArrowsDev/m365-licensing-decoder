---
delta_type: plan
workload: Endpoint security
from_key: defender-for-endpoint-plan-1
from_sku: MDE_LITE
to_key: defender-for-endpoint-plan-2
to_sku: WINDEFATP
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-endpoint-plan-1.md
  - research/plans/microsoft-defender-for-endpoint-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: MDE Plan 1 → MDE Plan 2

Endpoint security is predominantly **admin/SOC-facing**. The capabilities gained in this upgrade (EDR, AIR, automatic attack disruption, live response, vulnerability management, threat analytics, advanced hunting, sandbox, managed hunting) operate behind the scenes — end users do not interact with them directly. The user-visible endpoint surfaces (antivirus prompts, web-threat and web-content-filtering block pages, controlled-folder-access and device-control prompts) are delivered by capabilities **already present in MDE Plan 1**, so they are unchanged by the upgrade.

The severity table below describes the **removal** direction (P2 → P1) per the severity scale, since severity classifies what a user loses. On the **gain** direction (P1 → P2) all rows are transparent — the user gains nothing they directly perceive.

| User-facing change | On removal (P2 → P1) | Severity |
|---|---|---|
| **Antivirus prompts / next-gen protection behavior** | No change — next-gen protection is present in both plans. | **transparent** |
| **Web-threat & web-content-filtering block pages** | No change — present in both plans. | **transparent** |
| **Controlled folder access / device-control prompts** | No change — ASR/controlled folder access/device control present in both. | **transparent** |
| **EDR / AIR / attack disruption / live response / vulnerability management / threat analytics / hunting** | Removed on downgrade, but these are admin/SOC-facing — no direct user-visible change. | **transparent** (direct) |
| **Latent breach exposure** | Indirect: without EDR, automated response, and attack disruption, incidents may dwell longer and remediate slower, raising the chance a user is eventually affected by a compromise. Not an immediate, perceptible change. | **transparent** (with elevated latent risk on downgrade — see note) |

## Notes for the classifier

- On the **user dimension**, treat both directions as **transparent**: no user-facing capability or data is added or removed. The user-visible endpoint surfaces are all delivered by features present in both plans.
- The substance of this delta is **admin/security-posture** — see delta-admin-impact.md. Surface the gain (or, on downgrade, the loss) prominently on the **admin** dimension, not the user dimension.
- This is a clean case where **admin impact is significant while user impact is transparent** — the two dimensions diverge, which is exactly why the app models them separately.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Both plans retain next-gen protection, ASR, web/network protection, web content filtering, device control (the user-visible surfaces) | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| P2-gained capabilities (EDR, AIR, attack disruption, live response, vuln mgmt, threat analytics, hunting) are administrative/SOC functions | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
