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
---

# Admin impact: (none) → Microsoft Security Copilot (M365 E5 included capacity)

## Prerequisites / migration blockers (resolve first)

1. **Microsoft 365 E5 or E7** provides the included SCU allocation. E3 has none — there is no E3 add-on path to the *included* allocation (standalone Security Copilot SCUs are a separate PAYG purchase).
2. **Capacity onboarding + governance.** The included allocation is metered; before relying on it, assign capacity owners and stand up **usage monitoring**, because the pool resets monthly and overage will be throttled (later) or billed at $6/SCU.
3. **Azure billing path for overage.** Scaling beyond the included allocation (PAYG SCUs) requires an Azure subscription/billing relationship.
4. **Role assignment.** Security Copilot access is governed by roles across the Defender/Entra/Intune/Purview surfaces and the standalone portal.

## Reports to run before the transition

- **Projected SCU demand** — estimate SecOps Copilot usage (analysts, promptbooks, agents) against the included allocation (400 SCUs / 1,000 paid licenses, max 10,000/month).
- **License count** — the included allocation scales with paid E5/E7 licenses; confirm the count that sets the monthly pool.
- **Sentinel usage** — if Sentinel is in use, factor Sentinel Security Copilot scenarios into the same SCU pool.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Onboard Security Copilot | Set up Security Copilot; confirm the included capacity is active for the tenant. | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion |
| Capacity governance | Assign capacity owners; enable usage monitoring; set alerts approaching the monthly SCU allocation. | https://learn.microsoft.com/en-us/copilot/security/security-compute-units-capacity |
| Roles | Grant Security Copilot roles to SecOps staff across Defender/Entra/Intune/Purview + the standalone portal. | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion |
| Overage policy | Decide whether to enable PAYG SCUs ($6/SCU) for overage, or accept throttling at the monthly cap. | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion |

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Included with E5/E7; 400 SCUs/month per 1,000 paid licenses, max 10,000/month; metered; monthly reset, no rollover; overage $6/SCU PAYG, throttling later | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion | 2026-07-15 |
| SCU / capacity governance model | https://learn.microsoft.com/en-us/copilot/security/security-compute-units-capacity | 2026-07-15 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-15.*
