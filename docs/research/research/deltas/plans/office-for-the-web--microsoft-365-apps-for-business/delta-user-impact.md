---
delta_type: plan
workload: Office productivity apps
from_key: office-for-the-web
to_key: microsoft-365-apps-for-business
to_sku: OFFICE_BUSINESS
source_plan_file: research/plans/microsoft-365-apps-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: Office for the web → Microsoft 365 Apps for business

Severity stated for the **removal** direction (Apps for business → web/mobile only). No data is lost (documents live in OneDrive/SharePoint and remain web-accessible), so nothing here is destructive.

| User-facing change | Gain (→ desktop) | Removal (→ web/mobile only) | Severity (on removal) |
|---|---|---|---|
| **Installed desktop apps** (Word/Excel/PowerPoint/OneNote/Outlook; Access/Publisher on Windows) | Full-fidelity desktop apps with the complete feature set vs. the browser apps. | User loses the installed apps; reverts to browser + mobile. Advanced/desktop-only features and large-file performance are gone. | **disruptive** — capability lost, files retained |
| **Offline work** | Can create/edit locally without a connection. | No offline editing; requires a browser session and connectivity. | **disruptive** |
| **Outlook desktop client** | Full Outlook for Windows/Mac. | Webmail (Outlook on the web) only. | **disruptive** (mild–moderate, workflow-dependent) |
| **Local install footprint** | 5 PCs/Macs + 5 tablets + 5 phones per user. | n/a (no desktop install). | — |

## Notes for the classifier

- This is the headline user-facing difference between Business Basic and Business Standard. Gain direction is strongly positive and immediately felt; removal is immediately felt and workflow-disruptive but never destructive (cloud documents persist).
- Premium-only Apps capabilities (SCA/VDI/manual labeling) are **not** in this delta; do not attribute them to a Basic→Standard move.
