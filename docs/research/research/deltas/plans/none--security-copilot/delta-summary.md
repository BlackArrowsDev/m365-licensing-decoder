---
delta_type: plan
workload: Security operations (AI)
from_key: none
from_sku: ""
to_key: security-copilot
to_sku: (Security Copilot included capacity — metered SCU allocation; no per-user service-plan SKU)
direction: upgrade
source_plan_files:
  - (net-new; no canonical plan file — Security Copilot is an E5/E7 capacity inclusion, not a component plan)
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
flag: capacity-metered inclusion (NOT unlimited) — resolves the 2026-07-09 open flag
---

# Delta: (none) → Microsoft Security Copilot (M365 E5 included capacity)

**What this is:** the security-operations-AI diff where the lower bundle has no Microsoft Security Copilot entitlement and Microsoft 365 **E5** adds an **included, capacity-metered** Security Copilot allocation (rollout **started 2025-11-18** at Ignite 2025, phased to all E5/E7 tenants over the following months — corrected on the 2026-07-16 live re-verify; the earlier "effective 2026-01-01" was wrong). This is an **E3 → E5 security differentiator**, modeled as a `none--<capability>` delta (from_key `none` because Security Copilot is wholly absent in E3). Reusable building block for any bundle pair `none` vs `security-copilot` (chiefly E3 → E5).

> **`from_key: none` modeling note.** Security Copilot has no per-user service-plan SKU inside E5; it is a **tenant-level metered capacity** (Security Compute Units) granted with E5/E7. E3 has none. This is a genuine `none → present` gain, **but a bounded one** — see Limits below. The app must **not** model this as unlimited Security Copilot.

## Capabilities gained (none → E5 included Security Copilot)

| Capability | Classification |
|---|---|
| Security Copilot **chat, promptbooks, and agentic scenarios** embedded across Microsoft Defender, Microsoft Entra, Microsoft Intune, and Microsoft Purview, plus the standalone Security Copilot portal | admin-facing (SecOps) |
| Apply included SCU allocation to **Microsoft Sentinel** Security Copilot scenarios (for tenants also using Sentinel) | admin-facing (SecOps) |
| **Developer experiences** — Agent Builder and APIs to build custom agents, promptbooks, and integrations (MCP, Graph) | admin-facing |

## Limits / thresholds (exact — this is the defining feature of the inclusion)

- **Included allocation: 400 Security Compute Units (SCU) per month for every 1,000 paid user licenses**, up to a **maximum of 10,000 SCUs/month at no additional cost**. Scales with license count, **including tenants with fewer than 1,000 licenses**.
- **Metered, not provisioned:** the inclusion is a monthly **metered allocation** — usage deducts from the monthly SCU pool; there is no hourly provisioned capacity.
- **Monthly reset, no rollover:** unused SCUs **do not carry forward**.
- **Overage:** usage beyond the allocation will be **throttled at a future date**; customers may scale beyond the included amount at **$6 USD/SCU** on a pay-as-you-go basis.

## Prerequisite coupling (see delta-admin-impact.md)

- **Microsoft 365 E5 or E7** for the included allocation.
- Security Copilot must be **onboarded** and its **capacity/usage governed** (owners, usage monitoring); pay-as-you-go overage requires an Azure billing path.

## Not affected / boundary (do not over-credit)

- This is a **bounded, metered** inclusion — not the same as an unmetered Security Copilot deployment. Heavy SecOps use can exhaust the monthly SCU pool and hit throttling; genuine scale requires PAYG SCUs. The classifier should present this as "Security Copilot included, up to a metered monthly capacity," never as unlimited.
- Distinct from **Microsoft 365 Copilot** ($30 productivity Copilot) and **Copilot Chat** (all-suite baseline) — different products; see [[bundle-level-features]] / taxonomy Copilot Chat baseline entry.

## Reuse / boundary siblings

- **Reused by:** E3 → E5 (security AI component). Combine with the Intune Suite E5-only deltas (`none--endpoint-privilege-management`, `none--microsoft-cloud-pki`, `none--intune-enterprise-app-management`) for the full E3 → E5 admin gain.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Security Copilot included with M365 E5/E7; 400 SCUs/month per 1,000 paid user licenses, up to 10,000 SCUs/month at no additional cost; scales including <1,000 licenses | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion | 2026-07-15 |
| Metered allocation (not provisioned); monthly reset, no rollover; overage throttled at a future date, $6/SCU PAYG | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion | 2026-07-15 |
| SCU / capacity model (Security Compute Units) | https://learn.microsoft.com/en-us/copilot/security/security-compute-units-capacity | 2026-07-15 |
| Core experiences (chat/promptbook/agentic across Entra, Intune, Purview, Defender + standalone portal); Sentinel with included SCUs; developer experiences (Agent Builder, APIs) | https://learn.microsoft.com/en-us/copilot/security/security-copilot-inclusion | 2026-07-15 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Resolves the 2026-07-09 flag to "capacity-metered." Re-verify after 2027-01-15.*
