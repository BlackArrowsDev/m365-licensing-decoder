---
delta_type: plan
workload: Office apps — Premium activation & capabilities
from_key: none
to_key: office-shared-computer-activation
to_sku: OFFICE_SHARED_COMPUTER_ACTIVATION
source_plan_file: research/plans/microsoft-365-apps-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Office Shared Computer Activation (Business Premium Apps capabilities)

Most of this delta is admin-facing (activation/deployment). Severity stated for the **removal** direction. No data loss — nothing destructive.

| User-facing change | Gain (Standard → Premium) | Removal (Premium → Standard) | Severity (on removal) |
|---|---|---|---|
| **Office on shared / VDI desktops** | Users can run the full desktop Office apps on RDS/non-persistent VDI/shared PCs (via SCA). | On Standard, SCA is unavailable — users on shared/VDI hosts cannot activate desktop Office there. | **disruptive** — for shared/VDI users specifically; no impact for single-device users |
| **Manual sensitivity labeling in Office** | The label picker appears in Word/Excel/etc.; users classify/protect documents. | Labeling UI disappears (tied to AIP P1 loss). | **disruptive** — see anti-double-count note |
| **Tap to find and reuse content** | Quick reuse of org content within Office. | Feature unavailable. | **transparent** (minor convenience) |

## Notes for the classifier

- **Audience-scoped impact:** SCA/VDI only matters to organizations running shared or virtual desktops. For a typical single-device user it is **transparent** in both directions. The app should not present SCA loss as a broad user impact unless the tenant uses RDS/VDI.
- **Anti-double-count (manual labeling):** the user-facing labeling change is the same one tracked in `azure-rms-basic--azure-information-protection-p1`. Count it once for a Standard→Premium comparison — do not show two separate "labeling gained" lines.
