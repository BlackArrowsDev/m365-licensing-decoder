---
delta_type: plan
workload: Device & app management
from_key: none
from_sku: ""
to_key: endpoint-privilege-management
to_sku: (Intune Suite capability — service-plan string confirmed at bundle-composition build)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Endpoint Privilege Management

EPM is classified **admin-facing** — admins author elevation rules and set the least-privilege posture — but users **feel it directly** through elevation prompts. The user surface is a consequence of the admin decision to run users as standard (non-admin) with rule-based elevation. Severity is stated for the **removal** direction (EPM → none).

| User-facing change | Gain (none → EPM) | Removal (EPM → none) | Severity (on removal) |
|---|---|---|---|
| **Elevation prompts / on-demand elevation** | Standard user can right-click / trigger an IT-approved app or script to run elevated, without holding standing admin rights. | The EPM elevation path disappears. If the user remains a standard user (no local admin restored), tasks that relied on approved elevations can no longer be elevated. | **disruptive** (workflow break where EPM was the elevation path) |
| **Support-approved elevation** | User can request elevation for a file and get per-request admin approval. | The request/approval flow is removed. | **disruptive** (capability lost) |
| **Running as standard user (least privilege)** | User is de-privileged from local admin; day-to-day work continues via elevation rules. | No direct user-visible change from license removal alone; the user's admin status does not automatically revert. | **transparent** (state persists; see destructive-risk note) |

## Destructive-risk note

- **EPM removal is not data-destructive.** Removing the EPM entitlement does not delete user files, profiles, or device configuration.
- **Operational risk on removal is real but disruptive, not destructive.** If standard users were de-privileged **because** EPM provided rule-based elevation, removing EPM (without restoring local admin or providing another elevation method) breaks any workflow that depended on approved elevations — installers, admin-required apps, scripts. This is an **operational/disruptive** regression, recoverable by restoring admin rights or an alternate elevation mechanism, not an automatic data loss.

## Notes for the classifier

- Treat this delta as an **admin-facing posture capability** with a **direct user surface** (elevation prompts / requests). It is not a background admin-only feature like Cloud PKI or Enterprise App Management.
- On the **upgrade** direction (none → EPM), the user-visible change is the *appearance of elevation prompts* combined with (typically) *loss of standing local admin* — the net user experience depends on the admin's de-privileging decision, not on the license alone. Rate the elevation capability itself as a gain; note the coupled de-privileging as a posture change.
- On the **removal** direction, the destructive-risk note governs: no data loss, but potential workflow breakage where users had already been de-privileged. Rate **disruptive**, contingent on whether local admin is restored.
- Post-2026-07-01 this delta is one of three Suite-only components of **E3 → E5**; combine with `none--microsoft-cloud-pki` and `none--intune-enterprise-app-management` for the full E3 → E5 Intune gain.

## Citations

Claims derive from [[microsoft-intune-plan-2]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| EPM lets a broad user base run at least privilege while elevating selected tasks; users trigger IT-approved elevations | https://learn.microsoft.com/intune/epm/overview | 2026-07-09 |
| Support-approved elevation — users request file elevation, admin approves | https://learn.microsoft.com/intune/epm/manage-support-approvals | 2026-07-15 |
| Transition users from administrator to standard user (de-privileging) | https://learn.microsoft.com/intune/epm/tutorial-admin-to-standard-user | 2026-07-15 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
