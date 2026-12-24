---
delta_type: plan
workload: Information protection (labeling & rights management)
from_key: azure-rms-basic
to_key: azure-information-protection-p1
to_sku: RMS_S_PREMIUM
source_plan_file: research/plans/azure-information-protection-p1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: Azure RMS basic → Azure Information Protection P1

Severity stated for the **removal** direction (AIP P1 → baseline). Already-encrypted content stays governed by its existing rights, so the loss is of new-labeling capability rather than access to existing protected files.

| User-facing change | Gain (baseline → P1) | Removal (P1 → baseline) | Severity (on removal) |
|---|---|---|---|
| **Sensitivity labels in Office apps** | A label bar/picker appears; users can manually classify and protect documents and email. | The label UI and manual classification disappear; users can no longer apply labels. | **disruptive** — capability lost |
| **Opening protected non-Office files** | Generic protection (PTXT/PJPG/PFILE) lets users protect/consume non-Office formats. | New generic protection cannot be applied. | **disruptive** (minor) |
| **Access to already-protected content** | n/a | Documents already encrypted remain accessible per their existing usage rights (not auto-revoked by the license change). | **transparent** |

## Notes for the classifier

- The headline user-facing item is **manual sensitivity labeling in Office apps**. It is the same capability surfaced in `none--office-shared-computer-activation` (Premium Apps capability) — both trace to Business Premium's AIP P1. Avoid double-counting: the labeling *entitlement* is this delta; the Office-app *surface* is enabled because Premium ships AIP P1.
- No destructive classification: removing AIP P1 does not delete or lock users out of previously protected content.
- Most scanner/tracking/revocation capabilities are admin-facing and carry no direct user line.
