# Microsoft Entra ID P2

**Exact Microsoft name:** Microsoft Entra ID P2 — product String ID `AAD_PREMIUM_P2` (product GUID `84a661c4-e949-4bd2-a560-ed7766fcaf2b`); the P2-specific service plan is `AAD_PREMIUM_P2` (GUID `eec0eb4f-6444-4f95-aba0-50c24d67f998`). The standalone product also carries `AAD_PREMIUM` (P1), `MFA_PREMIUM`, `ADALLOM_S_DISCOVERY`, and `EXCHANGE_S_FOUNDATION` — i.e. **P2 stacks on top of P1**. **Legacy name:** Azure Active Directory Premium P2 (sources predating the 2023 rename use "Azure AD Premium P2").
**Type:** Component plan (canonical). Authoritative feature set for Entra ID P2 wherever it appears (Microsoft 365 E5, Microsoft 365 E7, EMS E5, Microsoft Defender Suite [formerly M365 E5 Security], the Defender/Purview suite add-ons for Microsoft 365 Business Premium, and the standalone Entra ID P2 SKU). **Not** in Business Premium or M365 E3 by default — those carry only [[microsoft-entra-id-p1]] unless a P2-bearing add-on is purchased.
**Classification reference:** [[feature-classification]] — Entra ID P2 is mostly admin-facing (risk policy/governance config), with distinct user-facing surfaces (risk-based prompts/blocks, secure-password-change remediation, MFA registration prompts, access-package requests, PIM activation).

> **Scope notes — delta axes.**
> 1. **Downward: [[microsoft-entra-id-p1]] → P2.** Everything below is what P2 adds over P1. P2 is a superset — it includes the full P1 feature set (CA, advanced MFA, dynamic groups, SSPR writeback, App Proxy, Connect Health) plus the items in the "Features INCLUDED" section. The P1→P2 gain is the identity half of the Business Premium / E3 → E5 story.
> 2. **Upward (precision — see Prerequisites and the caveat table): broader Access Reviews and full Entitlement Management / Lifecycle Workflows require Microsoft Entra ID Governance, NOT a clean P1→P2 unlock.** P2 grants only the "capabilities previously generally available in Microsoft Entra ID P2" subset of Access Reviews and Entitlement Management. This is a documented Microsoft licensing boundary, not a marketing simplification.
> 3. **Headline prerequisite / migration blocker: risk-based Conditional Access requires Entra ID P2 for every in-scope user (a per-user floor higher than baseline CA's P1 floor).** See Prerequisites.

---

## Features INCLUDED in Entra ID P2 (gained over [[microsoft-entra-id-p1]])

### Microsoft Entra ID Protection — admin-facing (users feel risk-based prompts/blocks/remediation)
- **Risk-based Conditional Access** — sign-in risk and user risk conditions feed Conditional Access; policies can require MFA, require a secure password change, or block. Requires P2 per in-scope user. (P1 CA cannot use risk conditions.)
- **User risk policy** — automates response to accounts with potentially compromised credentials (e.g., leaked credentials); can force a secure password change on high-risk users.
- **Sign-in risk policy** — automates response to risky sign-ins (anonymous IP, impossible travel, infected device, unfamiliar location, suspicious IP); can require MFA or block.
- **MFA registration policy** (via Conditional Access) — forces users to register for MFA so risk policies can self-remediate. P2-only per the ID Protection licensing table.
- **Security reports — Risky users**: full access (P1/Free show only medium/high-risk users with no details drawer and no risk history).
- **Security reports — Risky sign-ins**: full access (P1/Free show no risk detail or risk level).
- **Security reports — Risk detections**: full access (P1 shows limited info, no details drawer; Free = none).
- **Security report — Overview**: P2-only.
- **Notifications — "Users at risk detected" alerts**: P2-only.
- **Notifications — Weekly digest**: P2-only.
- **Risk-event self-remediation flow** — successful strong auth / secure password change remediates the user's risk automatically (user-facing remediation experience).

### Privileged Identity Management (PIM) — admin-facing (privileged users feel JIT activation)
- **Privileged Identity Management (PIM)** — just-in-time, time-bound eligible role activation for Microsoft Entra roles and Azure resource roles; activation logging; approval workflows.
- **PIM for Groups** — eligible ownership/membership of groups with JIT activation.
- **PIM Conditional Access controls** — require a CA authentication context on role activation.

### Access Reviews (core / P2 subset) — admin-facing (reviewers and reviewed users participate)
- **Access Reviews — capabilities previously generally available in Microsoft Entra ID P2** (the P2-tier subset; see caveat table for what is excluded).
- **Access Reviews — reviews scoped to active and inactive users with review decision helpers for inactive users** (this specific recommendation helper IS available at P2).

### Entitlement Management (P2 subset) — both (admins configure; users request access)
- **Entitlement Management — capabilities previously generally available in Microsoft Entra ID P2**: users can request access packages; users request access for themselves; admins directly assign a user (including guests); multi-stage approvals; specific/manager/sponsor approvers; expiration of access-package assignments; separation of duties; CA scoping; collect additional requestor info.
- **Supported resources at P2**: groups and teams, applications, and SharePoint sites in access packages.
- **My Access portal** (P2-tier) and My Access Search — user-facing request surface.

### Identity Governance dashboard (advanced) — admin-facing
- **Identity governance dashboard** is available at P1 already; the broader Governance feature set (Lifecycle Workflows, ML-assisted access certifications, auto-assignment policies, Verified ID / Insider Risk integration) requires Entra ID Governance — see caveat table.

---

## [[microsoft-entra-id-p1]] baseline (defines the downward delta)

P1 provides Conditional Access (baseline, non-risk), advanced MFA, dynamic groups, group-based licensing, SSPR with on-premises writeback, Application Proxy, Microsoft Entra Connect Health, Terms-of-use attestation, and the identity governance dashboard. P1 does **not** include Identity Protection (risk policies/reports), PIM, Access Reviews, or Entitlement Management — those are the P1→P2 gains above. Do not re-enumerate P1 here; see [[microsoft-entra-id-p1]].

---

## Precision caveat — what P2 does NOT unlock (requires Entra ID Governance, not a clean P1→P2)

| Capability | Minimum license | Classification |
|---|---|---|
| **Lifecycle Workflows** (joiner/mover/leaver automation, custom task extensions) | Entra ID Governance (NOT P2) | admin-facing |
| Access Reviews — **PIM for Groups reviews**, reviews scoped to inactive users only, **ML-assisted access certifications / user-to-group affinity**, catalog access reviews, custom-data-resource reviews | Entra ID Governance (NOT P2) | admin-facing |
| Entitlement Management — **auto-assignment policies**, custom extensions (Logic Apps), Verified ID integration, Insider Risk integration, managers requesting on behalf of employees, "mark guest as governed", Entra-roles / SAP IAG / API-permission resources | Entra ID Governance (NOT P2) | admin-facing |
| Account Discovery, cross-tenant sync for groups, cross-cloud synchronization | Entra ID Governance (NOT P2) | admin-facing |

> Microsoft labels the P2-tier Access Reviews and Entitlement Management entries as "Capabilities previously generally available in Microsoft Entra ID P2." Broader/automated governance was moved to the separate **Microsoft Entra ID Governance** SKU (included in Entra Suite and M365 E7). A clean Business Premium / E3 (P1) → E5 (P2) transition therefore unlocks Identity Protection, PIM, and the *P2-subset* of Access Reviews / Entitlement Management — **not** full governance.

---

## Prerequisites / migration blockers

- **Risk-based Conditional Access requires Microsoft Entra ID P2 for every in-scope user (per-user license floor).** This is the headline P2 blocker — a higher floor than baseline CA's P1 floor. Any delta that introduces risk-based CA, user-risk policy, or sign-in-risk policy must hold P2 on all targeted users.
- **PIM requires P2 (or Entra ID Governance) for the following user categories:** users with eligible/time-bound Entra or Azure role assignments; eligible members/owners of PIM for Groups; users who approve/reject activations; users assigned to or performing an access review of privileged roles. License count is per these categories, not per tenant.
- **MFA registration policy (ID Protection) requires P2.** Risk-based remediation also requires users to be **pre-registered for MFA**; hybrid users require **SSPR password writeback** (a P1 feature) enabled, or they are blocked and need admin intervention.
- **Graceful degradation on downgrade (PIM):** if a P2 / Governance license expires, permanent role assignments survive, but eligible role assignments are **removed**, ongoing access reviews of Entra roles **end**, and PIM configuration is removed. Relevant to any P2-bearing → non-P2 downgrade.
- **Graceful degradation on downgrade (CA):** identical to P1 — expired CA-required licenses do not auto-disable/delete policies; remaining policies can be viewed and deleted but not updated (see [[microsoft-entra-id-p1]]).
- **Access Reviews / Entitlement Management at scale require Entra ID Governance licenses for every member user who can request, is reviewed, or reviews** — P2 only covers the legacy P2 subset (see caveat table). [UNVERIFIED — exact per-user license-count rules for the *P2 subset* of Access Reviews/EM are documented for the Governance SKU; Microsoft does not publish a separate count table for the P2-only subset. Flagged for sign-off.]

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Entra ID license comparison Free/P1/P2: Identity Protection, PIM, Access Reviews, Entitlement Management, Identity Governance = P2 (No at Free/P1) | https://learn.microsoft.com/microsoft-365/education/guide/3-standard/identity/standard-identity-1-entra-id-p1#microsoft-entra-id-license-comparison | 2026-06-19 |
| ID Protection capability table: risk policies, security reports (risky users/sign-ins/detections), users-at-risk alerts, weekly digest, MFA registration policy = P2; P1 shows limited risky-users/sign-ins and limited risk detections | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-protection | 2026-06-19 |
| Risk-based CA requires P2; expired-CA-license graceful state (view/delete, not update); CA baseline requires P1 | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-conditional-access | 2026-06-19 |
| PIM, PIM for Groups, PIM CA controls = P2; PIM license categories and per-user count; PIM expiry behavior (eligible assignments removed, reviews end) | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-privileged-identity-management | 2026-06-19 |
| Access Reviews / Entitlement Management / Lifecycle Workflows feature-by-license table; P2 = "capabilities previously GA in Microsoft Entra ID P2" subset; Lifecycle Workflows, ML-assisted reviews, auto-assignment, Verified ID/Insider Risk integration require Entra ID Governance | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-governance | 2026-06-19 |
| Risk policies (user risk, sign-in risk, MFA registration) detail; risk-based CA requires P2; self-remediation | https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies | 2026-06-19 |
| Risk-based CA / risk policy prerequisites: P2 license, MFA pre-registration, password writeback for hybrid users | https://learn.microsoft.com/entra/identity/authentication/tutorial-risk-based-sspr-mfa | 2026-06-19 |
| Service plan IDs: AAD_PREMIUM_P2 product GUID 84a661c4-e949-4bd2-a560-ed7766fcaf2b; P2 service plan eec0eb4f-6444-4f95-aba0-50c24d67f998; standalone P2 stacks AAD_PREMIUM (P1) + MFA_PREMIUM + ADALLOM_S_DISCOVERY; P2 included in M365 E5, EMS E5, M365 F5 Security, Defender Suite | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| P2 bundles (M365 E5/E7, Defender Suite, EMS E5; Defender Suite for Business Premium add-on); Entra ID Governance is a separate add-on for A3/standalone P1 | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-licensing-options | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
