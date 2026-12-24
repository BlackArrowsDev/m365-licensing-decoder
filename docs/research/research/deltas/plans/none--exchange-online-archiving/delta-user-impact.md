---
delta_type: plan
workload: Email archiving & retention
from_key: none
to_key: exchange-online-archiving
to_sku: EXCHANGE_S_ARCHIVE_ADDON
source_plan_file: research/plans/exchange-online-archiving.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Exchange Online Archiving

The archive mailbox/storage is user-facing; holds and retention are admin-facing. Severity is stated for the **removal** direction (Archiving → none), where the storage cliff creates a genuine **destructive** risk.

| User-facing change | Gain (→ archiving) | Removal (→ none) | Severity (on removal) |
|---|---|---|---|
| **Archive capacity** | Archive starts at **100 GB** and auto-expands to **1.5 TB**; effectively unbounded for normal use. | Archive reverts to a **fixed 50 GB** with no expansion. A user whose archive exceeds 50 GB faces a hard cap. | **destructive** risk — content beyond 50 GB cannot remain in the cloud archive and is not auto-recoverable if not relocated first |
| **In-place archive access** | Archive visible in Outlook / Outlook on the web; messages move per archive policy. | Archive still present but capped; policy moves may fail once full. | **disruptive** |
| **Mail-flow behavior** | Transparent; archive grows automatically (≤ 1 GB/day). | Transparent unless the cap is hit. | **transparent** until cap |

## Notes for the classifier

- The headline is a **storage threshold**, and per CLAUDE.md limits are features. State exact values: 100 GB → 1.5 TB with the add-on vs. a fixed 50 GB without.
- The **destructive** classification applies only to the removal/downgrade direction and only when an archive already exceeds 50 GB. On the gain direction this is purely additive (transparent-to-positive). The app should attach the destructive flag to downgrades that strip archiving from mailboxes with large archives.
