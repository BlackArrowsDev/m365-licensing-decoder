---
delta_type: plan
workload: Security operations (AI)
from_key: none
to_key: security-copilot
to_sku: (Security Copilot included capacity — metered SCU allocation)
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft Security Copilot (M365 E5 included capacity)

Security Copilot is **admin / SecOps-facing**. Its "users" are security analysts, admins, and incident responders working in Defender, Entra, Intune, Purview, Sentinel, and the standalone portal. There is **no general end-user surface**. Severity is stated for the **removal** direction (E5 → E3, losing the included allocation).

| Surface | Gain (none → E5 included) | Removal (E5 → none) | Severity (on removal) |
|---|---|---|---|
| **SecOps analyst experience** | Analysts get in-context Copilot (chat, promptbooks, agents) inside Defender/Entra/Intune/Purview + the standalone portal, up to the monthly SCU allocation. | Copilot assistance in those consoles is removed. | **disruptive** (SecOps efficiency; no data effect) |
| **Sentinel scenarios** | Included SCUs can run Security Copilot in Sentinel. | Sentinel Copilot scenarios lose the included allocation. | **disruptive** (SecOps) |
| **General end users** | No change. | No change. | **transparent** |

## Capacity-exhaustion note (feature-specific)

- The inclusion is **metered**: 400 SCUs/month per 1,000 paid licenses, max 10,000/month, no rollover. **Heavy use can exhaust the monthly allocation**, after which scenarios are throttled (at a future date) or require PAYG SCUs ($6/SCU). This is an operational capacity limit, not a data risk.

## Destructive-risk note

- **None.** This is an additive SecOps capability; gaining or losing it destroys no data.

## Notes for the classifier

- Present as an **admin/SecOps capability gain**, not a user-facing feature. Zero general-user impact.
- **Do not over-credit:** this is a **bounded, metered** inclusion — "Security Copilot included up to a monthly SCU capacity," never "unlimited Security Copilot." The metered nature is the point of the feature.
- Part of the **E3 → E5** security step-up; combine with the Intune Suite E5-only deltas for the full admin gain.

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-15.*
