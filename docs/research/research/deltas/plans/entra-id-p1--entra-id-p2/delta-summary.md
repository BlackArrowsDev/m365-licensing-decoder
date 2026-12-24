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
---

# Delta: Microsoft Entra ID P1 → Microsoft Entra ID P2

**What this is:** the identity & access diff between two present, full identity tiers — Entra ID P1 (`AAD_PREMIUM`, in Microsoft 365 Business Premium and Microsoft 365 E3) and Entra ID P2 (`AAD_PREMIUM_P2`, in Microsoft 365 E5 / E7, EMS E5, Defender Suite, and the Defender/Purview add-ons for Business Premium). P2 **stacks on top of P1** — it is a strict superset. This is the reusable building block the app joins to whenever a bundle pair has `entra-id-p1` on one side and `entra-id-p2` on the other — most importantly **Business Premium / E3 → E5**. Feature definitions are not restated; see [[microsoft-entra-id-p1]] and [[microsoft-entra-id-p2]].

**Legacy names:** sources predating the 2023 rename use "Azure AD Premium P1" → Entra ID P1 and "Azure AD Premium P2" → Entra ID P2.

> **Business Premium reachability (2026-06-24).** As noted above, P2 is reachable from Business Premium not only via E5 but also via the **Microsoft Defender Suite for Business Premium** add-on (≤300 users, no family-boundary crossing). P2 is **not E5-only**. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`.

## Capabilities GAINED (Entra ID P1 → P2)

| Capability | Classification |
|---|---|
| **Microsoft Entra ID Protection — risk-based Conditional Access** (sign-in risk and user risk feed CA; require MFA, require secure password change, or block) | admin-facing (users feel risk-based prompts/blocks) |
| **User risk policy** (automates response to potentially compromised credentials, e.g. leaked credentials; can force secure password change on high-risk users) | admin-facing (users feel forced remediation) |
| **Sign-in risk policy** (automates response to risky sign-ins: anonymous IP, impossible travel, infected device, unfamiliar location, suspicious IP; can require MFA or block) | admin-facing (users feel risk prompts/blocks) |
| **MFA registration policy** (via CA; forces users to register for MFA so risk policies can self-remediate) | admin-facing (users feel the registration prompt) |
| **Security reports — Risky users** (full access; P1/Free show only medium/high-risk users, no details drawer, no risk history) | admin-facing |
| **Security reports — Risky sign-ins** (full access; P1/Free show no risk detail or risk level) | admin-facing |
| **Security reports — Risk detections** (full access; P1 shows limited info, no details drawer) | admin-facing |
| **Security report — Overview** (P2-only) | admin-facing |
| **Notifications — "Users at risk detected" alerts** (P2-only) | admin-facing |
| **Notifications — Weekly digest** (P2-only) | admin-facing |
| **Risk-event self-remediation flow** (successful strong auth / secure password change auto-remediates the user's risk) | both (user-facing remediation experience) |
| **Privileged Identity Management (PIM)** (just-in-time, time-bound eligible role activation for Entra and Azure resource roles; activation logging; approval workflows) | admin-facing (privileged users feel JIT activation) |
| **PIM for Groups** (eligible ownership/membership of groups with JIT activation) | admin-facing |
| **PIM Conditional Access controls** (require a CA authentication context on role activation) | admin-facing |
| **Access Reviews — P2 subset** ("capabilities previously generally available in Microsoft Entra ID P2"; includes reviews scoped to active and inactive users with review decision helpers for inactive users) | admin-facing (reviewers and reviewed users participate) |
| **Entitlement Management — P2 subset** ("capabilities previously generally available in Microsoft Entra ID P2": request access packages; self-request; admin direct-assign incl. guests; multi-stage approvals; specific/manager/sponsor approvers; access-package assignment expiration; separation of duties; CA scoping; collect additional requestor info). Supported resources at P2: groups and teams, applications, SharePoint sites. Includes **My Access** portal and My Access Search. | both (admins configure; users request access) |

## Limit / threshold changes

- **Per-user license floor moves up.** Baseline (non-risk) Conditional Access requires **Entra ID P1 for every in-scope user**; **risk-based Conditional Access requires Entra ID P2 for every in-scope user** — a higher per-user floor. PIM is licensed per category of privileged user (see delta-admin-impact.md), not per tenant. No storage/quota-style numeric thresholds change at this tier boundary.

## Capabilities LOST (Entra ID P1 → P2)

**None.** P2 is a strict superset of P1 — it includes the full P1 feature set (Conditional Access, advanced MFA, dynamic groups, group-based licensing, SSPR with on-premises writeback, Application Proxy, Microsoft Entra Connect Health, Terms-of-use attestation, identity governance dashboard) and adds the capabilities above. There is no offsetting loss on the upgrade direction. (Loss occurs only in the reverse P2 → P1 downgrade — see delta-admin-impact.md and delta-user-impact.md.)

## Not affected / upward boundary (what P2 does NOT unlock — requires Entra ID Governance, NOT a clean P1→P2)

Microsoft labels the P2-tier Access Reviews and Entitlement Management entries as "capabilities previously generally available in Microsoft Entra ID P2." The following are **not** unlocked by a P1→P2 move and require the separate **Microsoft Entra ID Governance** SKU (included in Entra Suite and M365 E7):

- **Lifecycle Workflows** (joiner/mover/leaver automation, custom task extensions)
- Access Reviews: PIM for Groups reviews, reviews scoped to inactive users only, ML-assisted access certifications / user-to-group affinity, catalog access reviews, custom-data-resource reviews
- Entitlement Management: auto-assignment policies, custom extensions (Logic Apps), Verified ID integration, Insider Risk integration, managers requesting on behalf of employees, "mark guest as governed", Entra-roles / SAP IAG / API-permission resources
- Account Discovery, cross-tenant sync for groups, cross-cloud synchronization

A clean Business Premium / E3 (P1) → E5 (P2) transition therefore unlocks Identity Protection, PIM, and the *P2-subset* of Access Reviews / Entitlement Management — **not** full identity governance.

## Licensing-count note (RESOLVED 2026-06-23 — Microsoft Learn live verification)

- **No minimum and no maximum seat count for Entra ID P2.** Unlike the Business family's 300-seat cap, P2 (and Entra ID Governance) impose neither a minimum purchase quantity nor a maximum user ceiling. Licensing is a **per-benefiting-user** model only.
- **Per-user counting rule (the P2-usable subset).** License every user who *benefits* from the feature. PIM is documented explicitly for P2 — license eligible/time-bound role holders + approvers + reviewers (e.g., 14 eligible + 3 approvers = 17; 42 eligible + 5 approvers + 6 reviewers = 53). Access Reviews / Entitlement Management at P2 cover the "capabilities previously generally available in Microsoft Entra ID P2" subset and follow the same per-benefiting-user logic (e.g., an access review of a 75-member group with 1 reviewer = 76 licenses; a 2,000-employee entitlement-management requestor scope = 2,000 licenses). The published count-example tables apply jointly to "Microsoft Entra ID P2 or Microsoft Entra ID Governance."
- **Boundary:** the *advanced* AR/EM capabilities (Lifecycle Workflows, ML-assisted certifications, auto-assignment policies, catalog reviews, custom-extension / Verified-ID / Insider-Risk integration) require the **Entra ID Governance** add-on, not P1→P2. The prior flag (no published count table for the P2 subset) is **closed**: the counting examples on the licensing-fundamentals page govern the P2-usable subset.

## Citations

Derived from validated plan research; underlying Microsoft sources are cited in the plan files. Primary cross-plan sources:

| Claim | Source | Accessed |
|---|---|---|
| Entra ID license comparison Free/P1/P2: Identity Protection, PIM, Access Reviews, Entitlement Management, Identity Governance = P2 (No at Free/P1) | https://learn.microsoft.com/microsoft-365/education/guide/3-standard/identity/standard-identity-1-entra-id-p1#microsoft-entra-id-license-comparison | 2026-06-19 |
| ID Protection capability table: risk policies, security reports (risky users/sign-ins/detections), users-at-risk alerts, weekly digest, MFA registration policy = P2; P1 shows limited risky-users/sign-ins and limited risk detections | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-protection | 2026-06-19 |
| Risk-based CA requires P2; CA baseline requires P1 | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-conditional-access | 2026-06-19 |
| PIM, PIM for Groups, PIM CA controls = P2 | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-privileged-identity-management | 2026-06-19 |
| Access Reviews / Entitlement Management / Lifecycle Workflows feature-by-license table; P2 = "capabilities previously GA in Microsoft Entra ID P2" subset; broader governance requires Entra ID Governance | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-governance | 2026-06-19 |
| No minimum/maximum seat count for P2/Governance; per-benefiting-user counting model; PIM count examples (eligible + approvers + reviewers); AR/EM count examples apply to "Entra ID P2 or Entra ID Governance"; advanced AR/EM requires Entra ID Governance | https://learn.microsoft.com/entra/id-governance/licensing-fundamentals | 2026-06-23 |
| Risk policies (user risk, sign-in risk, MFA registration) detail; self-remediation | https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies | 2026-06-19 |
| P2 stacks on P1 (AAD_PREMIUM_P2 product carries AAD_PREMIUM + MFA_PREMIUM + ADALLOM_S_DISCOVERY); P2 in M365 E5/E7, EMS E5, Defender Suite | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
