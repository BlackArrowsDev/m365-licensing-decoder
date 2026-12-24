---
delta_type: plan
workload: Device & app management
from_key: basic-mobility-security
to_key: intune-plan-1
to_sku: INTUNE_A
source_plan_file: research/plans/microsoft-intune-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: Basic Mobility & Security → Microsoft Intune Plan 1

Intune is predominantly admin-facing; most of this delta has no direct user surface. Severity is stated for the **removal** direction (Intune Plan 1 → Basic Mobility & Security). One removal effect is potentially **destructive** (selective wipe behavior differs); flagged below.

| User-facing change | Gain (BM&S → Intune P1) | Removal (Intune P1 → BM&S) | Severity (on removal) |
|---|---|---|---|
| **App protection (MAM) on BYOD** | In-app restrictions appear (copy/paste/save-as limits, app PIN) on managed apps; org data can be selectively wiped without touching personal data. | MAM controls disappear; org data on BYOD is no longer containerized or selectively wipeable through MAM. | **disruptive** (admin loses control; user sees restrictions lifted) — see destructive note |
| **Device enrollment experience (Autopilot)** | Zero-touch provisioning for new Windows devices. | New devices require manual setup. | **transparent** for existing users; setup-time only |
| **Conditional Access on device compliance** | Users may be required to be on a compliant/managed device to access resources, incl. from Windows PCs. | That enforcement path narrows to BM&S scope (Exchange/SharePoint/Outlook only). | **transparent** short-term; access behavior changes if policies are rebuilt |
| **Managed apps available** (LOB/store deployment) | Apps pushed to devices automatically. | Self-install only. | **disruptive** (minor) |

## Destructive-risk note

- **Selective vs full wipe.** Basic Mobility & Security's remote actions are limited to **retire (selective) + factory reset (full wipe)**. Intune adds finer-grained actions. During a downgrade or a botched MAM/MDM transition, an admin choosing a full wipe where a selective wipe was intended can erase **personal** data on a BYOD device — not auto-recoverable. Flag any device-management transition for explicit wipe-scope review before execution. Classified **destructive** in that scenario.

## Notes for the classifier

- Treat the bulk of this delta as admin-facing capability change with limited direct user perception. The user-visible items are MAM restrictions (appear/disappear) and the access experience under Conditional Access.
- The destructive risk is operational (wipe scope), not an inherent property of the license change. Surface it as a migration caution, not a routine user-impact line.
