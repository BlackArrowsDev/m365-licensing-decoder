---
delta_type: plan
workload: Endpoint security
from_key: none
to_key: defender-for-business
to_sku: MDE_SMB
source_plan_file: research/plans/microsoft-defender-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: (none) → Microsoft Defender for Business

## Prerequisites / migration blockers (resolve first)

1. **Device onboarding is required before any protection applies.** The entitlement alone protects nothing — endpoints must be onboarded (via Intune, which Business Premium includes — see [[microsoft-intune-plan-1]] — or local/script methods).
2. **300-user ceiling (scenario gate).** Defender for Business is not the correct SKU above 300 users; an org near the cap planning growth should evaluate Defender for Endpoint P1/P2 instead. See [[bundle-families]].
3. **Server protection requires the Defender for Business servers add-on** ($3/server, ≤ 60 servers). Workstation entitlement does not cover servers — purchasing gate.
4. **Conditional Access on device risk/compliance** (acting on Defender signals) requires Entra ID P1/P2 per user — included in Business Premium; see the `entra-id-free--entra-id-p1` delta and [[prerequisite-patterns]].

## Reports to run before the transition

- **Endpoint inventory** — count and platform mix (Windows/macOS/iOS/Android) to size onboarding; confirm ≤ 300 users.
- **Server inventory** — any Windows/Linux servers needing protection (drives the servers add-on decision).
- **Existing AV/EDR tooling** — third-party agents to remove/co-exist to avoid conflicts.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Onboard devices | Onboard endpoints via Intune or the simplified Defender for Business setup. | https://learn.microsoft.com/defender-business/trial-playbook-defender-business#set-up-your-trial |
| Next-gen AV + ASR | Apply AV policy and ASR rules (or use the simplified Windows configuration). | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint |
| Web content filtering | Configure category blocking. | https://learn.microsoft.com/defender-business/trial-playbook-defender-business#set-up-your-trial |
| Vulnerability mgmt | Review software inventory/weaknesses; remediate via Intune. | https://learn.microsoft.com/defender-business/mdb-faq |
| Servers (optional) | Purchase + onboard the servers add-on if in scope. | https://learn.microsoft.com/defender-business/mdb-faq#does-defender-for-business-support-servers |

## Citations

Claims derive from [[microsoft-defender-for-business]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| DfB = MDE P1 + some P2 + SMB-unique; capability set | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-15 |
| ≤ 300 users; MDE P1 vs P2 boundaries | https://learn.microsoft.com/defender-business/mdb-faq | 2026-06-15 |
| Servers add-on ($3/server, ≤ 60 servers; above 60 → MDE Server/Defender for Servers) | https://learn.microsoft.com/defender-business/mdb-faq#does-defender-for-business-support-servers | 2026-06-15 |
| MDE P1 in M365 E3; MDE P2 in M365 E5 (basis of the E3 downgrade) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-15 |
