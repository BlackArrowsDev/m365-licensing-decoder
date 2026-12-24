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

# Admin impact: Entra ID P1 → P2 (the Business Premium / E3 → E5 identity upgrade)

Entra ID P2 is almost entirely an **admin/security-posture** upgrade: it adds risk-based identity protection, privileged access governance, and access-review/entitlement tooling that admins configure. The gains are not auto-on — they are opt-in policies and programs that require per-user licensing on every targeted user before they are compliant.

## Prerequisites / migration blockers (resolve first)

1. **Risk-based Conditional Access requires Entra ID P2 for EVERY in-scope user (per-user license floor).** This is the headline P2 blocker and a *higher* floor than baseline CA's P1 floor. Any policy using sign-in-risk or user-risk conditions must hold P2 on all targeted users; enabling it against users who lack P2 is a licensing compliance violation, not a soft warning. (See [[prerequisite-patterns]].) The same floor applies to user-risk policy and sign-in-risk policy.
2. **PIM requires P2 (or Entra ID Governance) for specific privileged-user categories.** License count is **per category, not per tenant**: users with eligible/time-bound Entra or Azure role assignments; eligible members/owners of PIM for Groups; users who approve/reject activations; users assigned to or performing an access review of privileged roles. Confirm every such user holds P2 before enabling PIM.
3. **MFA registration policy (ID Protection) requires P2, and risk-based remediation has a hidden P1 dependency.** Risk-based remediation requires users to be **pre-registered for MFA**; **hybrid users require SSPR password writeback (a P1 feature) enabled**, or they are blocked on high-risk remediation and need admin intervention. Verify SSPR writeback is configured before turning on user-risk remediation for hybrid users.
4. **Access Reviews / Entitlement Management at scale require Entra ID Governance, not P2.** P2 grants only the legacy "capabilities previously generally available in Microsoft Entra ID P2" subset. Lifecycle Workflows, ML-assisted certifications, auto-assignment policies, Verified ID / Insider Risk integration, and the broader resource types are **not** unlocked by P1→P2 — do not plan around them on a P1→P2 move. **Counting rule (RESOLVED 2026-06-23):** there is **no minimum and no maximum seat count** — P2 is a per-benefiting-user model. License every user who benefits: for an access review, every reviewer **and** every reviewed user (a 75-member group + 1 reviewer = 76); for entitlement management, every user who *can* request the access package (a 2,000-employee scope = 2,000). Same logic as PIM in item 2. The published count-example tables apply jointly to "Microsoft Entra ID P2 or Microsoft Entra ID Governance" — see https://learn.microsoft.com/entra/id-governance/licensing-fundamentals.

## Reports to run before the transition

- **Conditional Access policy inventory** — identify which existing P1 CA policies are candidates to add risk conditions once P2 lands; confirm all targeted users will hold P2.
- **MFA registration coverage report** — risk-based remediation depends on MFA pre-registration; quantify users not yet registered before enabling the MFA registration policy.
- **SSPR writeback status (hybrid users)** — confirm on-premises password writeback is enabled, since hybrid high-risk remediation depends on it.
- **Privileged role assignment inventory** — enumerate standing/permanent role assignments that PIM will convert to eligible/JIT; size the PIM-eligible population to license correctly.
- **Leaked-credential / risky-user baseline (post-enablement)** — risk reports (Risky users, Risky sign-ins, Risk detections) are P2-only; full detail is not visible until P2 is active, so capture the post-cutover baseline rather than pre-cutover.

## Configuration steps after the transition (P2 enabled)

| Step | Action | Source |
|---|---|---|
| Enable Identity Protection risk policies | Configure user-risk and sign-in-risk policies (require MFA / require secure password change / block) and the MFA registration policy. | https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies |
| Add risk conditions to Conditional Access | Extend existing CA policies with sign-in-risk / user-risk conditions (now licensed under P2). | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-conditional-access |
| Verify MFA registration + SSPR writeback | Ensure targeted users are MFA-registered and hybrid users have SSPR password writeback enabled so risk remediation self-services. | https://learn.microsoft.com/entra/identity/authentication/tutorial-risk-based-sspr-mfa |
| Stand up PIM | Convert standing privileged assignments to eligible/JIT; configure activation logging, approval workflows, and PIM CA controls; set up PIM for Groups as needed. | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-privileged-identity-management |
| Configure Access Reviews (P2 subset) | Set up reviews of active/inactive users with decision helpers; note the P2-subset boundary vs. Entra ID Governance. | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-governance |
| Configure Entitlement Management (P2 subset) | Build access packages (groups/teams, applications, SharePoint sites), multi-stage approvals, separation of duties, expiration; publish My Access portal. | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-governance |
| Enable risk notifications | Turn on "Users at risk detected" alerts and the weekly digest (P2-only). | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-protection |

## Downgrade note (P2 → P1, e.g. E5 → Business Premium / E3)

The reverse move **loses** Identity Protection (risk policies and full risk reports), PIM, Access Reviews, and Entitlement Management. Documented graceful-degradation behavior:

- **PIM on license expiry:** permanent role assignments survive, but **eligible (JIT) role assignments are removed**, ongoing **access reviews of Entra roles end**, and PIM configuration is removed. Privileged users relying on JIT activation will lose eligible access.
- **Conditional Access on license expiry (same as P1):** expired CA-required licenses do **not** auto-disable or delete policies; remaining policies can be **viewed and deleted but not updated**. Any risk-based CA policy becomes unmaintainable once P2 lapses — it cannot be edited, only deleted.
- **Risk policies** stop functioning when ID Protection licensing lapses; plan to disable/re-home any automated user-risk/sign-in-risk remediation before downgrade.

## Citations

Derived from validated plan research; underlying Microsoft sources are cited in the plan files.

| Claim | Source | Accessed |
|---|---|---|
| Risk-based CA requires P2 (per in-scope user); baseline CA requires P1; expired-CA-license graceful state (view/delete, not update) | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-conditional-access | 2026-06-19 |
| PIM = P2; per-category license rules; PIM expiry behavior (eligible assignments removed, role reviews end, config removed) | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-privileged-identity-management | 2026-06-19 |
| Risk policies (user risk, sign-in risk, MFA registration policy) detail; self-remediation | https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies | 2026-06-19 |
| Risk-based CA / risk policy prerequisites: P2 license, MFA pre-registration, password writeback for hybrid users | https://learn.microsoft.com/entra/identity/authentication/tutorial-risk-based-sspr-mfa | 2026-06-19 |
| Access Reviews / Entitlement Management / Lifecycle Workflows feature-by-license table; P2 = legacy P2 subset; broader governance requires Entra ID Governance | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-governance | 2026-06-19 |
| ID Protection security reports + notifications (users-at-risk alerts, weekly digest) = P2 | https://learn.microsoft.com/entra/fundamentals/licensing#microsoft-entra-id-protection | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
