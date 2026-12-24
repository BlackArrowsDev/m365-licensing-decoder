---
delta_type: plan
workload: Device & app management
from_key: none
from_sku: ""
to_key: microsoft-cloud-pki
to_sku: (Intune Suite capability — service-plan string confirmed at bundle-composition build)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
---

# Delta: (none) → Microsoft Cloud PKI

**What this is:** the certificate-lifecycle diff where the lower bundle has no Microsoft Cloud PKI capability and the higher bundle adds it. Post-2026-07-01, **Microsoft 365 E3 carries Intune Plan 2 but not the three Intune Suite-only capabilities**; **Microsoft 365 E5** adds them. Microsoft Cloud PKI is one of the three **E3 → E5 Intune differentiators** (alongside Endpoint Privilege Management and Enterprise App Management). This is the reusable building block the app joins to whenever a bundle pair has `none` on one side and `microsoft-cloud-pki` on the other — chiefly the **E3 → E5** transition.

Feature definitions are not restated — see [[microsoft-intune-plan-2]] (§"NOT in Plan 2 — Suite-only").

> **`from_key: none` modeling note.** Cloud PKI is **wholly absent** in Intune Plan 2 / M365 E3 — there is no lower-tier Cloud PKI baseline that persists across the boundary, so `from_key` is `none` (not a present-but-empty baseline row). It is **present** only in the Intune Suite capability set carried by M365 E5. `to_sku` is left as an Intune Suite capability marker; the exact per-bundle service-plan string is confirmed at bundle-composition build (Suite capabilities are delivered as discrete service plans — see [[microsoft-intune-plan-2]]). Naming follows the composition-key convention in [[2026-06-17-composition-keys-and-delta-naming]].

## Capabilities gained (none → +Microsoft Cloud PKI)

| Capability | Classification |
|---|---|
| Managed **cloud certificate authority** — Microsoft-hosted CA infrastructure (root and issuing CAs) with no on-prem CA servers to stand up | admin-facing |
| Certificate **issuance** to Intune-managed devices across Intune-supported platforms | admin-facing |
| Certificate **renewal** (lifecycle renewal of issued certificates) | admin-facing |
| Certificate **revocation** | admin-facing |
| **SCEP and PKCS** certificate delivery via Intune certificate profiles | admin-facing |
| **Removes the on-prem PKI / NDES dependency** for many device-certificate scenarios | admin-facing |

## Limits / thresholds

- Cloud PKI publishes tenant limits (e.g., the number of root / issuing CAs permitted per tenant). **The exact values are not restated here** — the primary page (https://learn.microsoft.com/intune/cloud-pki/) could not be fetched at build time, and CLAUDE.md forbids inferring a number. **Flag: confirm CA-count and any other thresholds against the primary page at sign-off.**

## Prerequisite coupling (see delta-admin-impact.md)

- **Inherits all Intune Plan 1 / Plan 2 prerequisites** — per-user/device Intune license; devices must be **Intune-enrolled** to receive certificates via device certificate profiles; Entra ID P1/P2 where Conditional Access on device compliance is in play. See [[microsoft-intune-plan-2]] and [[prerequisite-patterns]].
- Cloud PKI is a **Suite (E5) capability** — availability is gated by holding the Suite/E5 entitlement, not by any component-plan SKU present in E3.

## Reuse / boundary

- **Reused by:** any transition with `none` vs. `microsoft-cloud-pki` — chiefly **M365 E3 → M365 E5**.
- **Siblings (the other two E3 → E5 Intune differentiators):** [[none--endpoint-privilege-management]] and [[none--intune-enterprise-app-management]]. The Plan 1 → Plan 2 step is a separate delta ([[intune-plan-1--intune-plan-2]]) and is **not** part of the E3 → E5 boundary (E3 already carries Plan 2).
- **Reversal (present → none):** the same folder serves the downgrade direction (loss of the managed cloud CA); see delta-user-impact.md for removal severity.

## Citations

Derived from [[microsoft-intune-plan-2]]; underlying Microsoft sources are cited there. Primary:

| Claim | Source | Accessed |
|---|---|---|
| Microsoft Cloud PKI = managed cloud CA (issuance / renewal / revocation across Intune-supported platforms; removes on-prem PKI/NDES) | https://learn.microsoft.com/intune/cloud-pki/ | 2026-07-09 |
| Cloud PKI is a Suite-only Intune capability; E5 adds EPM + Cloud PKI + Enterprise App Management over E3's Plan 2 | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-07-09 |
| Capability × plan matrix: Cloud PKI under Standalone/Suite (not the Plan 2 column) | https://learn.microsoft.com/intune/fundamentals/advanced-capabilities | 2026-07-09 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
