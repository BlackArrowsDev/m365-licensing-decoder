# Microsoft Entra ID P1

**Exact Microsoft name:** Microsoft Entra ID P1 — service plan `AAD_PREMIUM`. **Legacy name:** Azure Active Directory Premium P1 (sources predating the 2023 rename use "Azure AD Premium P1").
**Type:** Component plan (canonical). Authoritative feature set for Entra ID P1 wherever it appears (Microsoft 365 Business Premium, Microsoft 365 E3, EMS E3, and the standalone Entra ID P1 SKU). **Not** in Business Basic or Business Standard — those carry only **Microsoft Entra ID Free**.
**Classification reference:** [[feature-classification]] — Entra ID is mostly admin-facing (policy/config), with distinct user-facing surfaces (MFA prompts, SSPR, access decisions, self-service group management).

> **Scope notes — two delta axes, one of which is the project's headline migration blocker.**
> 1. **Downward (within Business family): Entra ID Free → Entra ID P1.** Basic/Standard have only Entra ID Free; Business Premium adds P1. The Free→P1 gain (below) is the identity half of the Standard→Premium story.
> 2. **Upward: Entra ID P1 → P2.** Identity Protection (risk-based CA), PIM, Access Reviews, Entitlement Management are P2-only — the identity half of the Premium/E3 → E5 story. Documented under "Not included."
> 3. **Conditional Access is the canonical per-user license floor (CLAUDE.md / [[prerequisite-patterns]]).** CA requires every in-scope user to hold Entra ID P1. This is a hard migration blocker, not a footnote — see Prerequisites.

---

## Features INCLUDED in Entra ID P1 (gained over Entra ID Free)

### Access control — admin-facing (users feel the access decision)
- **Conditional Access** (device/location/app/session-based allow, block, require-MFA, require-compliant-device, etc.). Also available with Business Premium (which includes P1).
- Conditional Access — Terms of Use attestation
- MFA for on-premises applications

### Authentication / MFA — both (admin configures, user is prompted)
- Advanced MFA over Free's security-defaults baseline: fraud alert, MFA reports, custom greetings and caller ID for phone calls, trusted IPs, remember-MFA on trusted devices. (Note: phone-call and SMS as a second factor are **not** clean Free→P1 differentiators — the MFA licensing table shows them at the Office 365 tier and, for Global Admins, at Free. The P1-only items are the ones listed here.)

### Identity administration — admin-facing
- **Dynamic group management** (attribute-based membership rules)
- **Group-based licensing** (assign product/service-plan licenses to a security group; Entra auto-applies/removes on membership change). Requires P1 (or Business Premium / Office 365 E3+) for **every user who benefits**, and at least one license per unique member of a licensed group
- Self-service group management (user-facing for the requesting user)
- Microsoft Entra Connect Health (hybrid sync monitoring)
- Microsoft Identity Manager (MIM) CAL
- Identity governance dashboard
- Microsoft Entra Application Proxy (publish on-premises web apps for remote access). **Classification: both** (2026-06-17 decision, maintainer) — an admin-configured service whose loss directly impacts users, who must then reach apps via VPN / internal-only. Grouped under admin features here; see [[feature-classification]] and research/deltas/plans/entra-id-free--entra-id-p1/.

### Self-service password — both (user resets own password; admin governs)
- **Self-Service Password Reset (SSPR) with on-premises write-back** for hybrid users. Three-way distinction (exact behavior matters):
  - Entra ID Free: cloud-only password **change** (user knows current password)
  - Business Standard: cloud-only password change **and reset** (forgotten password) — **no** writeback
  - Entra ID P1 / Business Premium: adds **hybrid reset with on-premises writeback**

### Hybrid identity — admin-facing
- Hybrid users access on-premises and cloud resources; password and group cloud write-back

---

## Entra ID Free baseline (what Basic/Standard have — defines the downward delta)

Entra ID Free provides: user and group management, on-premises directory synchronization (Microsoft Entra Connect — free), basic reports, self-service password **change** for cloud users, SSO across Azure/Microsoft 365/many SaaS apps, basic RBAC, and **security defaults** (basic MFA via the Microsoft Authenticator app only). It does **not** include Conditional Access, dynamic groups, App Proxy, SSPR reset/writeback, or advanced MFA — those are the Free→P1 gains above.

---

## Features NOT included in P1 (define the Entra ID P1 → P2 delta)

| Feature | Where it lives | Classification |
|---|---|---|
| **Microsoft Entra ID Protection** (risk-based Conditional Access — sign-in risk & user risk) | P2 | admin-facing (user feels risk-based prompts/blocks) |
| **Privileged Identity Management (PIM)**, PIM for Groups, PIM CA controls | P2 | admin-facing |
| **Access Reviews** | Core reviews at P2; broader/automated reviews require Entra ID Governance | admin-facing |
| **Entitlement Management** (access packages) | Limited capabilities at P2; full Entitlement Management requires Entra ID Governance (it is primarily a Governance feature, not a clean P1→P2 unlock) | admin-facing |
| Identity Governance (advanced) | P2 / Entra ID Governance | admin-facing |

> Moving from a P1-bearing bundle (Business Premium, M365 E3) to a P2-bearing bundle (M365 E5) is what unlocks these. EMS E5 / M365 E5 include P2.

---

## Prerequisites / migration blockers

- **Conditional Access requires Entra ID P1 for every in-scope user (per-user license floor).** Enabling CA in a tenant where some users lack P1 is a licensing compliance violation, not a soft warning. Hard blocker in any delta that introduces or relies on CA. Business Premium and M365 E3 include P1 universally; Basic/Standard/Office 365 E1/E3 do not. See [[prerequisite-patterns]].
- **Risk-based Conditional Access requires Entra ID P2** (Identity Protection) — a higher floor than baseline CA.
- **Graceful degradation on downgrade:** when CA licenses expire, existing policies are **not** auto-disabled or deleted — they can be viewed and deleted but **not updated**. Relevant to downgrade transitions (P1-bearing → non-P1 bundle).
- **SSPR with writeback requires P1 / Business Premium** — Business Standard cannot do hybrid password writeback.
- **Application Proxy requires P1 or P2.**
- **Microsoft Entra Connect Health requires P1.** (Microsoft Entra Connect sync itself is free.)

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Entra ID Free / P1 / P2 plan definitions (hybrid access, dynamic groups, self-service group mgmt, MIM, cloud write-back; P2 = Identity Protection + PIM) | https://learn.microsoft.com/office365/servicedescriptions/azure-active-directory#microsoft-entra-id | 2026-06-15 |
| Feature comparison Free/P1/P2: Conditional Access, MFA, Dynamic Groups, RBAC, SSPR, App Proxy = P1; Identity Protection, PIM, Access Reviews, Entitlement Mgmt, Identity Governance = P2 | https://learn.microsoft.com/microsoft-365/education/guide/3-standard/identity/standard-identity-1-entra-id-p1#microsoft-entra-id-license-comparison | 2026-06-15 |
| MFA feature-by-license table (fraud alert, MFA reports, custom greetings/caller ID, trusted IPs, MFA for on-prem apps, CA = P1; risk-based CA = P2) | https://learn.microsoft.com/entra/identity/authentication/concept-mfa-licensing#feature-comparison-based-on-licenses | 2026-06-15 |
| SSPR three-way: Free cloud change; Business Standard cloud change+reset (no writeback); P1/Business Premium hybrid writeback | https://learn.microsoft.com/entra/identity/authentication/concept-sspr-licensing#compare-editions-and-features | 2026-06-15 |
| CA requires Entra ID P1; Business Premium has CA; risk-based requires P2; expired-license graceful state (view/delete, not update) | https://learn.microsoft.com/entra/identity/conditional-access/overview#license-requirements | 2026-06-15 |
| App Proxy requires P1/P2; Connect Health requires P1; Connect sync is free; Terms-of-use attestation P1 | https://learn.microsoft.com/entra/fundamentals/licensing | 2026-06-15 |
| Group-based licensing requires P1+ (or Business Premium / Office 365 E3+) for every benefiting user; one license per unique group member | https://learn.microsoft.com/entra/fundamentals/concept-group-based-licensing | 2026-06-15 |

*Created 2026-06-15. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-15 (6-month rule).*
