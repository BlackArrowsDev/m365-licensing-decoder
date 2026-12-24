---
delta_type: family
from_key: business
to_key: enterprise
source_files:
  - research/taxonomy/bundle-families.md
  - research/taxonomy/bundle-level-features.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: Business -> Enterprise family delta

Most family-level changes are admin/licensing constructs and are **transparent** to end users in daily work. The user-perceptible effects come from the Windows Enterprise OS features once devices are actually on Enterprise edition. Severity is rated **on removal** (Enterprise -> Business downgrade), per the project convention.

| User-facing change | Gain (Business -> Enterprise) | Removal (Enterprise -> Business) | Severity (on removal) |
|---|---|---|---|
| **Daily Windows experience** | No material change for normal use; edition step-up is silent (no reboot). | No material change. | **transparent** |
| **Credential Guard** | Background credential protection; no user action. May break legacy auth apps (admin-side), which a user could perceive as an app no longer working. | Protection removed; legacy auth apps that were broken may work again. No user data affected. | **transparent** (occasionally disruptive only where a Credential-Guard-incompatible app was in use) |
| **Personal Data Encryption (PDE)** | Files encrypted/decrypted transparently after Windows Hello sign-in; user notices nothing in normal flow. | If PDE is removed while content is still encrypted, files tied to the Hello-released keys can become inaccessible. Data-loss risk unless decrypted first. | **destructive** |
| **Windows Experience customization** | Locked-down/kiosk/Shell Launcher experiences appear where configured (intended by admin). | Custom lockdown reverts; kiosk/frontline configurations no longer enforced. | **disruptive** |
| **Organizational messages** | User may see admin-authored messages surfaced in the Windows UI. | Those messages stop appearing. | **transparent** |
| **Seat ceiling** | None at the individual-user level (org-level capacity change). | None directly visible to a user (org cannot grow past 300 in Business). | **transparent** |
| **Autopatch support requests** | No end-user-visible change; this is an IT-admin capability (filing tickets with the Autopatch engineering team). | None user-visible. | **transparent** |

## Notes for the classifier

- Default the family delta to **transparent** on the user dimension. Its weight is admin/licensing and device-security posture.
- The single **destructive** flag is **Personal Data Encryption on removal** — PDE-protected content can be lost if the entitlement is dropped without decrypting first. Surface this on Enterprise -> Business downgrades where PDE was in use. (On the upgrade direction PDE is transparent.)
- **Windows Experience customization** removal is **disruptive** where kiosk/lockdown was actually deployed (frontline/kiosk scenarios); transparent otherwise.
- Do not surface Enterprise-gated OS features for a within-Business transition (e.g., Business Standard -> Premium). Those belong to this family boundary only, and only where devices run Enterprise edition.
- Gains here are real but admin-centric; on the upgrade direction the end-user experience is largely unchanged.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Enterprise-gated OS features (Credential Guard, PDE, Experience customization, Organizational messages) and Pro baseline | https://learn.microsoft.com/windows/whats-new/windows-licensing#use-a-windows-pro-device-with-the-windows-enterprise-user-subscription-license | 2026-06-23 |
| PDE ties encryption keys to Windows Hello; password/FIDO2 sign-in cannot access PDE-protected content (data-access risk) | https://learn.microsoft.com/windows/security/operating-system-security/data-protection/personal-data-encryption/ | 2026-06-23 |
| Subscription activation is a silent edition upgrade, no reboot (transparent step-up) | https://learn.microsoft.com/windows/deployment/windows-subscription-activation#benefits | 2026-06-23 |
| Autopatch support requests are an admin capability (Intune admin center), E3+/F3 only | https://learn.microsoft.com/windows/deployment/windows-autopatch/manage/windows-autopatch-support-request | 2026-06-23 |

*Created 2026-06-23. Validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
