---
delta_type: plan
workload: Cloud app security (CASB)
from_key: cloud-app-discovery
from_sku: ADALLOM_S_DISCOVERY
to_key: defender-for-cloud-apps
to_sku: ADALLOM_S_STANDALONE
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-cloud-apps.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: Cloud App Discovery → Microsoft Defender for Cloud Apps

Defender for Cloud Apps is **mostly admin/SecOps-facing** (a security/policy product configured by SecOps), with **one distinct user-facing surface**: Conditional Access App Control **session policies**, which block, watermark, or limit a user's real-time actions inside an app session (download, upload, copy/print). Cloud Discovery, app governance, OAuth governance, DLP, threat detection, SSPM, and posture assessment are all invisible to end users.

The severity table describes the **removal** direction (full → Discovery) per the severity scale, since severity classifies what a user loses. On the **gain** direction (Discovery → full), enabling session policies can newly **introduce** in-session restrictions a user experiences — noted in the table.

| User-facing change | On removal (full → Discovery) / on gain (Discovery → full) | Severity |
|---|---|---|
| **Conditional Access App Control session policies** (block download/copy/print, watermark, protect-on-download, block unlabeled upload, require step-up MFA mid-session, block sensitive Teams/Slack messages) | On **gain**: users may newly hit in-session blocks/restrictions/step-up prompts where SecOps applies session policies — a perceptible change to how they work in protected apps. On **removal**: those in-session controls disappear (users regain unrestricted in-session actions). | **disruptive** — only where session policies are actually configured; a user gains/loses an in-session capability or is gated by it. Transparent where no session policy targets the user. |
| **Access policies** (block app access by risk factor / device state) | On **gain**: a user may be newly blocked from an app under certain conditions (unmanaged device, native client). On **removal**: that access block lifts. | **disruptive** — only where an access policy targets the user; otherwise transparent. |
| **App governance / OAuth governance / SSPM / DLP / threat detection / Cloud Discovery / posture** | No direct user surface in either direction — admin/SecOps functions. (OAuth revocation may stop a third-party app a user connected, but that is mediated by admin action.) | **transparent** |

## Notes for the classifier

- The default user-dimension severity for this delta is **transparent** — most of the gained capability is invisible to users.
- **Escalate to disruptive only when session or access policies are actually configured against the user.** Conditional Access App Control is the sole user-facing surface; its impact is conditional on SecOps choosing to enforce it. Do not assume enforcement from the license alone.
- No **destructive** rating applies: session/access controls block or watermark actions, they do not delete user data or non-recoverable configuration. (Protect-on-download adds encryption/labels; it does not destroy data.)
- The substance of this delta is overwhelmingly **admin/security-posture** — see delta-admin-impact.md. The user dimension is a narrow, policy-conditional exception.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Conditional Access App Control session policies block/watermark real-time user actions (download/upload/copy/print), protect-on-download, block unlabeled upload, require auth context, block custom Teams/Slack messages | https://learn.microsoft.com/defender-cloud-apps/proxy-intro-aad | 2026-06-19 |
| Defender for Cloud Apps is mostly admin-facing with user-facing CA App Control session-policy surfaces; Discovery/governance/DLP/threat detection are admin functions | https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
