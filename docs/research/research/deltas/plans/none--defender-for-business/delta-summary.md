---
delta_type: plan
workload: Endpoint security
from_key: none
from_sku: ""
to_key: defender-for-business
to_sku: MDE_SMB
direction: neutral
source_plan_file: research/plans/microsoft-defender-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: (none) → Microsoft Defender for Business

**What this is:** the endpoint-security-workload diff where the lower bundle has **no endpoint security** (Business Basic/Standard carry nothing beyond Basic Mobility & Security) and the higher bundle adds Microsoft Defender for Business (`MDE_SMB`, in Business Premium). Net-new workload.

Feature definitions are not restated — see [[microsoft-defender-for-business]].

## Capabilities gained (net-new)

| Capability | Classification |
|---|---|
| Next-generation antivirus (behavior-based, cloud-delivered, ML antimalware) | admin-facing (some user-visible) |
| Attack surface reduction (ASR rules, controlled folder access, network/exploit protection) | admin-facing |
| Firewall protection and rules | admin-facing |
| Web content filtering (category blocking — user-visible block pages) | both |
| Simplified firewall/AV configuration for Windows (Defender-for-Business-unique; not in MDE P1/P2) | admin-facing |
| Endpoint detection & response (EDR) — *optimized* | admin-facing |
| Automated investigation and remediation (AIR) | admin-facing |
| Automatic attack disruption | admin-facing |
| Threat analytics — *optimized*; monthly security summary reporting | admin-facing |
| Vulnerability management — *core* (software inventory, weaknesses, secure score, remediation via Intune) | admin-facing |
| Cross-platform: Windows, macOS, iOS/iPadOS, Android; central management in the Defender portal | admin-facing |

## Limits / thresholds & exclusions

- **300-user ceiling:** Defender for Business targets orgs ≤ 300 users (Business family). Above 300 → Defender for Endpoint P1/P2.
- **Servers not included:** onboarding Windows/Linux Server requires the **Defender for Business servers** add-on ($3/server instance), up to **60 servers**; above 60 requires MDE Server / Defender for Servers P1/P2.

## Cross-bundle nuance (critical for the app)

- **Business Premium → M365 E3 is an endpoint DOWNGRADE.** Defender for Business = MDE Plan 1 features **plus** several Plan 2 features (EDR, AIR, attack disruption, core vulnerability management, threat analytics). **M365 E3 carries only MDE Plan 1**, which lacks those. The classifier must evaluate the endpoint workload independently — a higher-priced bundle is not a superset. The clean endpoint upgrade is **E5 (MDE Plan 2)**. This will be captured in `defender-for-business--defender-for-endpoint-plan-1` (the downgrade pair) and `defender-for-business--defender-for-endpoint-plan-2`.

## Not affected by this delta (define the upward boundary)

MDE Plan 2 gains — six-month data retention + 30-day advanced hunting, Microsoft Threat Experts, full (non-optimized) EDR/threat analytics/vulnerability management — are not in Defender for Business. See [[microsoft-defender-for-business]] §"Features NOT included."
