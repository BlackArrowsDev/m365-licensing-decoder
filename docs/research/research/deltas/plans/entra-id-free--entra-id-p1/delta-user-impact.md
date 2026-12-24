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
severity_scale: transparent | disruptive | destructive   # destructive = data/config loss not auto-recoverable
---

# User impact: Entra ID Free → Entra ID P1

Severity is stated for the **removal** direction (P1 → Free), where user harm concentrates; the gain direction (Free → P1) is additive and noted alongside. None of these changes are **destructive** (no user data is lost). Admin-only capabilities from the summary (dynamic groups, group-based licensing, Connect Health, MIM, governance dashboard) carry no user-facing line and live in delta-admin-impact.md.

| User-facing change | Gain (Free → P1) | Removal (P1 → Free) | Severity (on removal) |
|---|---|---|---|
| **Self-service password reset (hybrid)** | Hybrid users can self-reset a forgotten password, written back on-premises — no helpdesk call. | Hybrid users lose self-service reset for on-prem-sourced accounts; must contact helpdesk to recover a forgotten password. | **disruptive** — capability lost, no data loss |
| **MFA experience** | "Remember MFA on trusted devices" (reduces prompt frequency), plus fraud alert and trusted-IP handling. (Phone-call and SMS are available below P1, so not a P1-specific gain.) | Reverts to security-defaults baseline (Authenticator app only); "remember MFA" no longer available, so prompts recur more often. | **disruptive** (mild) — auth experience changes |
| **Conditional Access enforcement** | Users may newly be required to MFA, use a compliant/managed device, or be blocked by location/app, per policy. | Existing CA policies keep enforcing (graceful degradation: viewable/deletable, not updatable) until an admin removes them — so short-term the user often notices nothing. | **transparent** short-term; becomes **disruptive** only if/when policies are deliberately torn down |
| **Remote access to published on-prem apps (Application Proxy)** | Users can reach published internal web apps remotely without a VPN. | Users lose remote access to apps published via App Proxy and must reach them a different way — corporate VPN, on-network/internal-only — changing how they sign in and connect day to day. | **disruptive** — access lost / access path changed |
| **Self-service group management** | Users can request/manage membership of eligible groups themselves. | Reverts to admin-managed group membership. | **disruptive** (minor) |

## Notes for the classifier

- The headline user-facing item is **SSPR hybrid writeback**. For a hybrid org, gaining P1 measurably reduces password-related helpdesk load; losing it reverses that. Flag prominently on both directions.
- **Conditional Access** is the asymmetry to watch: gaining it is immediately felt by users (new prompts/blocks); losing it is *not* immediately felt, because policies persist read-only. The app should not treat CA loss as an instant user-facing degradation.
- All claims trace to [[microsoft-entra-id-p1]]; no user-impact item here is inferred beyond what that plan file sources.
- **Application Proxy classification — resolved 2026-06-17 (maintainer): both.** Admin side: loss means the admin can no longer provide App Proxy remote access to the business (see delta-admin-impact.md). User side: people using App-Proxy-published apps must reach them another way (VPN, internal-only), directly changing how they authenticate and connect. Documented on both dimensions.
