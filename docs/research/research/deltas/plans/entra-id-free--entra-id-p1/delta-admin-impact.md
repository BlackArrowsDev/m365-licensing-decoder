---
delta_type: plan
workload: Microsoft Entra ID (identity & access)
from_key: entra-id-free
to_key: entra-id-p1
to_sku: AAD_PREMIUM
source_plan_file: research/plans/microsoft-entra-id-p1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: Entra ID Free → Entra ID P1

## Prerequisites / migration blockers (resolve first)

1. **Conditional Access requires Entra ID P1 for every in-scope user — hard per-user license floor.**
   Enabling a CA policy in a tenant where any in-scope user lacks P1 is a licensing compliance violation, not a soft warning. The gain of P1 only delivers tenant-wide CA if **all** in-scope users hold it. In a uniform Business Premium tenant this is satisfied automatically; in a **mixed** tenant (some users on Basic/Standard, some on Premium) CA cannot lawfully scope the unlicensed users. Verify per-seat coverage before authoring any policy. See [[prerequisite-patterns]] §"per-user license floor."

2. **SSPR with on-premises write-back requires P1 (or Business Premium) and Entra Connect password writeback enabled.** Free cannot perform hybrid reset. The license is necessary but not sufficient — Entra Connect must have password writeback turned on.

3. **Application Proxy requires P1.** Publishing on-prem web apps for remote access is unavailable below P1; connectors must be installed and configured post-transition. **Removal direction (P1 → Free):** App Proxy publishing stops — the admin can no longer provide remote access to on-prem apps through this service, forcing a fallback (VPN, internal-only access). Classified **both** (admin service withdrawal + direct user re-auth impact) per the 2026-06-17 decision; see delta-user-impact.md.

4. **Microsoft Entra Connect Health requires P1.** (Entra Connect directory sync itself is free and unaffected.)

5. **Downgrade direction (P1 → Free) — graceful-degradation blocker.** On loss of P1, CA policies remain enforced but become **read/delete only — not updatable**, and SSPR hybrid writeback stops. Plan an explicit CA wind-down before licenses lapse; do not assume policies self-disable. See [[prerequisite-patterns]].

## Reports to run before the transition

- **License coverage report** — which users hold P1 vs. not (Microsoft 365 admin center / Entra licenses). Required to validate prerequisite 1.
- **Existing Conditional Access policy export and sign-in logs** (downgrade direction) — establishes what enforcement is in place before P1 is lost.
- **SSPR registration report** — who is registered, to scope rollout/communication.
- **MFA authentication-methods / registration report** — baseline before enabling advanced MFA methods.

## Configuration steps after the transition (Free → P1)

| Step | Action | Source |
|---|---|---|
| Conditional Access baseline | Author CA policies (e.g., require MFA, block legacy auth, require compliant/hybrid-joined device). Confirm all targeted users licensed. | https://learn.microsoft.com/entra/identity/conditional-access/overview#license-requirements |
| SSPR + writeback | Enable SSPR; enable password writeback in Entra Connect for hybrid reset. | https://learn.microsoft.com/entra/identity/authentication/concept-sspr-licensing#compare-editions-and-features |
| Advanced MFA | Configure the P1-gated controls — fraud alert, trusted IPs, remember-MFA on trusted devices, custom greeting/caller ID — as policy dictates. (Phone-call/SMS methods are not P1-specific.) | https://learn.microsoft.com/entra/identity/authentication/concept-mfa-licensing#feature-comparison-based-on-licenses |
| Dynamic groups / group-based licensing | Convert eligible static groups to dynamic; assign licenses by group (verify ≥1 license per unique member). | https://learn.microsoft.com/entra/fundamentals/concept-group-based-licensing |
| Application Proxy | Install connectors; publish on-prem web apps if in scope. | https://learn.microsoft.com/entra/fundamentals/licensing |
| Entra Connect Health | Enable hybrid sync monitoring. | https://learn.microsoft.com/entra/fundamentals/licensing |

## Citations

All claims derive from the validated-pending plan file [[microsoft-entra-id-p1]]; primary Microsoft sources are listed there. Direct sources used above:

| Claim | Source | Accessed |
|---|---|---|
| CA requires P1; expired-license graceful state (view/delete, not update) | https://learn.microsoft.com/entra/identity/conditional-access/overview#license-requirements | 2026-06-15 |
| SSPR three-way (Free change; Standard change+reset no writeback; P1 hybrid writeback) | https://learn.microsoft.com/entra/identity/authentication/concept-sspr-licensing#compare-editions-and-features | 2026-06-15 |
| Advanced MFA features = P1 | https://learn.microsoft.com/entra/identity/authentication/concept-mfa-licensing#feature-comparison-based-on-licenses | 2026-06-15 |
| App Proxy / Connect Health require P1 | https://learn.microsoft.com/entra/fundamentals/licensing | 2026-06-15 |
| Group-based licensing requires P1+ for every benefiting user; ≥1 license per unique member | https://learn.microsoft.com/entra/fundamentals/concept-group-based-licensing | 2026-06-15 |
