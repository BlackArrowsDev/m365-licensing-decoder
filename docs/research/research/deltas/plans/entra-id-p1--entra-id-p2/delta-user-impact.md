---
delta_type: plan
workload: Identity & access management
from_key: entra-id-p1
from_sku: AAD_PREMIUM
to_key: entra-id-p2
to_sku: AAD_PREMIUM_P2
direction: upgrade
source_plan_files:
  - research/plans/microsoft-entra-id-p1.md
  - research/plans/microsoft-entra-id-p2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: Entra ID P1 → P2

Entra ID P2 is **predominantly admin-facing** — risk policies, PIM, access reviews, and entitlement management are configured and consumed by admins and SOC/governance staff. The capabilities have distinct but limited user-facing surfaces: risk-based prompts/blocks, forced secure-password-change remediation, the MFA registration prompt, PIM JIT activation (for privileged users only), and the My Access access-package request portal. Severity below is rated for the **removal** direction (P2 → P1) per project convention.

| User-facing change | Gain (P1 → P2) | Removal (P2 → P1) | Severity (on removal) |
|---|---|---|---|
| **Risk-based prompts / blocks** | Users with risky sign-ins (anonymous IP, impossible travel, unfamiliar location, suspicious IP) may be prompted for MFA or blocked. | Risk-based prompts/blocks stop; risky sign-ins are no longer challenged on risk. | **disruptive** — protection lost (security exposure), not a productivity feature |
| **Forced secure password change (user-risk remediation)** | High-risk / compromised-credential users may be forced to perform a secure password change to self-remediate. | Automated forced remediation stops; compromised credentials are not auto-challenged. | **disruptive** — protection lost |
| **MFA registration prompt (registration policy)** | Users may be prompted to register for MFA so risk policies can self-remediate. | The forced-registration prompt stops (admins fall back to other MFA enforcement). | **transparent** — a prompt disappears; no capability/data loss |
| **Risk-event self-remediation flow** | Successful strong auth / secure password change auto-clears the user's risk state. | Self-remediation flow is gone; risk handling reverts to admin/manual. | **transparent** (direct user-visible change is minimal) |
| **PIM just-in-time role activation** | Privileged users activate eligible roles JIT (time-bound, with approval) rather than holding standing access. | Eligible/JIT assignments are **removed** on license expiry; affected users lose the eligible-activation path (permanent assignments survive). Affects privileged users only. | **disruptive** — for the privileged subset, an access-path change at the moment of downgrade |
| **My Access — access-package requests** | Users self-request access packages via the My Access portal (groups/teams, apps, SharePoint sites) with approval workflows. | Self-service request surface for P2-subset entitlement management is removed; access requests revert to admin-driven processes. | **disruptive** — a self-service capability is lost |

## Notes for the classifier

- On the **user dimension**, the P1→P2 *upgrade* is largely invisible to ordinary users: most gains are admin/governance tooling. The user-perceptible additions are protective prompts (risk-based MFA/block, forced password change, MFA registration) and two self-service surfaces (risk self-remediation, My Access requests).
- The **PIM JIT activation** and **My Access request** surfaces affect only specific user populations (privileged users; users who request access packages) — not the general user base. Scope severity to those populations, not the whole tenant.
- For risk-based prompts/blocks, the substance on removal is **increased security exposure** rather than a lost productivity feature — surface it as a security-posture downgrade with a real (if intermittent) user-facing safety reduction, consistent with the project's Premium/E3 → E5 framing read in reverse.
- This is another case where **admin impact is the heavyweight** (Identity Protection, PIM, access reviews, entitlement management — see delta-admin-impact.md) **while most user impact is transparent or affects only narrow populations.** The two dimensions diverge, which is why the app models them separately.
- No user **data** is lost in either direction; the downgrade losses are capability/protection losses, so no change is rated **destructive**.

## Citations

Derived from validated plan research; underlying Microsoft sources are cited in the plan files.

| Claim | Source | Accessed |
|---|---|---|
| Risk policies (sign-in risk, user risk, MFA registration) and self-remediation flow; risk-based prompts/blocks/forced password change | https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies | 2026-06-19 |
| Risk-based CA requires P2; MFA pre-registration and hybrid SSPR writeback prerequisites for remediation | https://learn.microsoft.com/entra/identity/authentication/tutorial-risk-based-sspr-mfa | 2026-06-19 |
| PIM JIT activation = P2; PIM expiry removes eligible assignments (permanent survive) | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-privileged-identity-management | 2026-06-19 |
| Entitlement Management P2 subset incl. My Access portal / self-request access packages | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-governance | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
