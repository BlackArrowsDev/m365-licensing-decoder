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
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft Cloud PKI

Microsoft Cloud PKI is an **admin-facing / infrastructure** capability with a **near-zero direct user surface** — certificates are provisioned to devices silently through Intune, and end users neither request nor see them. Severity is stated for the **removal** direction (present → none).

| User-facing change | Gain (none → +Cloud PKI) | Removal (Cloud PKI → none) | Severity (on removal) |
|---|---|---|---|
| **Device certificate provisioning** | None direct — certificates deploy silently to enrolled devices; the user notices nothing. | None direct at the moment of removal. | **transparent** |
| **Certificate-dependent Wi-Fi / VPN / authentication** | None direct — connections that rely on device certs simply keep working. | If Cloud PKI-issued certs are not renewed/replaced by another CA and **lapse**, certificate-dependent Wi-Fi/VPN/auth can fail. | **disruptive** (access can break if certs lapse; operational, conditional) |

## Destructive-risk note

- **Not data-destructive.** Removing Cloud PKI deletes no user data or documents. The risk is **operational**: certificate-dependent access (Wi-Fi, VPN, cert-based auth) can fail if issued certificates expire or are revoked and no replacement issuer is in place. This is a service-continuity regression, not automatic data loss — recoverable by re-establishing certificate issuance (Cloud PKI or an alternative PKI).

## Notes for the classifier

- Treat this delta as an **admin-facing infrastructure gain** with **no routine user surface**. On the **upgrade** direction there is nothing for the user to notice (transparent).
- The only user-visible effect is **indirect and conditional on removal** — it materializes only if certificates lapse without a replacement issuer. The app should not surface a Cloud PKI gain as a user-facing benefit, and should frame the removal risk as operational/continuity, not data loss.
- One of three E3 → E5 Intune differentiators; siblings [[none--endpoint-privilege-management]] and [[none--intune-enterprise-app-management]].

## Citations

Claims derive from [[microsoft-intune-plan-2]]; primary source:

| Claim | Source | Accessed |
|---|---|---|
| Cloud PKI = managed cloud CA delivering device certificates via Intune (admin-facing infrastructure; no user request/interaction) | https://learn.microsoft.com/intune/cloud-pki/ | 2026-07-09 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
