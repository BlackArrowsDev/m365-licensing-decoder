---
delta_type: plan
workload: Microsoft Entra ID (identity & access)
from_key: entra-id-free
from_sku: ""          # baseline tier; not a licensed service plan
to_key: entra-id-p1
to_sku: AAD_PREMIUM
direction: neutral     # records the diff only; the app assigns upgrade/downgrade by direction
source_plan_file: research/plans/microsoft-entra-id-p1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: Entra ID Free → Entra ID P1

**What this is:** the identity-workload diff between any two bundles where one carries Microsoft Entra ID Free and the other carries Microsoft Entra ID P1 (`AAD_PREMIUM`). Within the Business family this is the identity half of Standard → Premium (Basic/Standard = Free; Premium = P1). It also recurs at every Business↔Enterprise pair where the lower side lacks P1.

Feature definitions are **not** restated here. See [[microsoft-entra-id-p1]] (§"Features INCLUDED" and §"Entra ID Free baseline"). This file records only what changes across the boundary.

## Capabilities gained (Free → P1)

| Capability | Classification | Notes |
|---|---|---|
| Conditional Access (device/location/app/session controls; Terms-of-Use attestation; MFA for on-prem apps) | admin-facing (user feels the access decision) | Gated by a hard per-user license floor — see delta-admin-impact.md. |
| Advanced MFA over Free's security-defaults baseline | both | Adds fraud alert, MFA reports, custom greeting/caller ID, trusted IPs, remember-MFA on trusted devices. (Phone-call and SMS second factor are **not** clean P1 gains — they appear at the Office 365 tier and, for Global Admins, at Free; see [[microsoft-entra-id-p1]].) Free baseline = Authenticator app only via security defaults. |
| Self-Service Password Reset with on-premises write-back | both | Three-way distinction matters: Free = cloud password **change** only; P1 = hybrid **reset** with on-prem writeback. (Business Standard sits between: cloud change+reset, no writeback — see [[microsoft-entra-id-p1]].) |
| Dynamic group management (attribute-based membership) | admin-facing | |
| Group-based licensing | admin-facing | Requires P1 (or Business Premium / O365 E3+) for every benefiting user; ≥1 license per unique member of a licensed group. |
| Self-service group management | user-facing (requesting user) | |
| Microsoft Entra Application Proxy (publish on-prem web apps for remote access) | both | User-facing capability: remote access to published on-prem apps. |
| Microsoft Entra Connect Health (hybrid sync monitoring) | admin-facing | Entra Connect **sync** itself is free; the Health monitoring requires P1. |
| Microsoft Identity Manager (MIM) CAL; identity governance dashboard | admin-facing | |

## Capabilities lost (P1 → Free, the reverse direction)

The same list, removed. Two items carry graceful-degradation behavior that the app must surface on the downgrade direction:

- **Conditional Access:** on loss of P1, existing CA policies are **not** auto-disabled or deleted — they can be viewed and deleted but **not updated**. Enforcement persists until manually removed.
- **SSPR hybrid writeback:** stops on loss of P1; hybrid users revert to no self-service reset for on-prem-sourced accounts.

## Not affected by this delta (defines the next boundary, not this one)

Identity Protection (risk-based CA), Privileged Identity Management, Access Reviews, Entitlement Management — all **P2** features. They are neither in Free nor P1, so they do not move across this boundary. They belong to the `entra-id-p1--entra-id-p2` delta. See [[microsoft-entra-id-p1]] §"Features NOT included in P1."

## Limits / thresholds

- Group-based licensing: ≥1 license per unique member of a licensed group (compliance threshold, not a soft cap).
- No mailbox/storage-style numeric quotas change in this delta.
