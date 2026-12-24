---
delta_type: plan
workload: Endpoint security (EDR/EPP)
from_key: defender-for-business
from_sku: MDE_SMB
to_key: defender-for-endpoint-plan-2
to_sku: WINDEFATP
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-business.md
  - research/plans/microsoft-defender-for-endpoint-plan-2.md
created: 2026-06-24
status: validated
validated_by: maintainer (sign-off 2026-06-24)
validated: 2026-06-24
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: Defender for Business → MDE Plan 2

Endpoint security is predominantly **admin/SOC-facing**. The capabilities gained in this upgrade — full-grade EDR, AIR, attack disruption, vulnerability management, threat analytics, live response, advanced hunting, sandbox, managed hunting, Microsoft Secure Score for devices — operate behind the scenes. End users do not interact with them directly. The user-visible endpoint surfaces (antivirus prompts, web-threat and web-content-filtering block pages, controlled-folder-access and device-control prompts) are delivered by capabilities **present in both plans**, so they are unchanged by the upgrade.

The one capability genuinely lost in the transition — the **simplified firewall/AV configuration for Windows** — is an *admin* convenience, not a user-facing surface; its replacement by the standard Intune/MDE policy path is invisible to end users provided the admin authors equivalent policy before cutover (see delta-admin-impact.md, Prerequisite 1).

On the **gain** direction (DfB → MDE P2) all rows are transparent — the user gains nothing they directly perceive. The severity table below describes the **removal** direction (MDE P2 → DfB) per the severity scale, since severity classifies what a user loses.

| User-facing change | On removal (MDE P2 → DfB) | Severity |
|---|---|---|
| **Antivirus prompts / next-gen protection behavior** | No change — next-gen protection is present in both plans. | **transparent** |
| **Web-threat & web-content-filtering block pages** | No change — present in both plans. | **transparent** |
| **Controlled folder access / device-control prompts** | No change — ASR/controlled folder access/device control present in both. | **transparent** |
| **EDR / AIR / attack disruption / live response / vulnerability management / threat analytics / hunting** | Removed/regraded on downgrade, but these are admin/SOC-facing — no direct user-visible change. | **transparent** (direct) |
| **Firewall/AV configuration model** | Admin-side re-platforming; no user-facing surface. Provided equivalent policy is authored, users notice nothing. | **transparent** |
| **Latent breach exposure** | Indirect: without full-grade EDR, hunting, and faster automated response, incidents may dwell longer and remediate slower, raising the chance a user is eventually affected by a compromise. Not an immediate, perceptible change. | **transparent** (with elevated latent risk on downgrade — see note) |

## Notes for the classifier

- On the **user dimension**, treat the upgrade (DfB → MDE P2) as **transparent**: no user-facing capability or data is added, and the user-visible endpoint surfaces are all delivered by features present in both plans.
- The substance of this delta is **admin/security-posture** — see delta-admin-impact.md. Surface the gain prominently on the **admin** dimension, not the user dimension.
- Do not classify the user impact as disruptive/destructive: nothing the user touches changes and no user data is added or lost at the moment of transition.
- This is a clean case where **admin impact is significant while user impact is transparent** — the two dimensions diverge, which is exactly why the app models them separately.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Both plans retain next-gen protection, ASR, web/network protection, web content filtering, device control (the user-visible surfaces) | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| Gained capabilities (full EDR, AIR, attack disruption, live response, vuln mgmt, threat analytics, hunting, Secure Score for devices) are administrative/SOC functions | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| Simplified Windows firewall/AV config is a DfB-specific admin convenience absent from MDE P1/P2 | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |

*Created 2026-06-24 — validated 2026-06-24 (maintainer sign-off). Re-verify after 2026-12-23.*
