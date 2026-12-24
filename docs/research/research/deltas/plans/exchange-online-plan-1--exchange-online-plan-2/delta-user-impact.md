---
delta_type: plan
workload: Email & mailbox (Exchange Online)
from_key: exchange-online-plan-1
from_sku: EXCHANGE_S_STANDARD
to_key: exchange-online-plan-2
to_sku: EXCHANGE_S_ENTERPRISE
direction: upgrade
source_plan_files:
  - research/plans/exchange-online-plan-1.md
  - research/plans/exchange-online-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
severity_scale: transparent | disruptive | destructive
---

# User impact: Exchange Online (Plan 1) → Exchange Online (Plan 2)

Most of the Plan 1 → Plan 2 gain is **admin/compliance-facing** (holds, DLP, inactive mailboxes, included archiving) and is transparent to end users on the upgrade. The two user-perceptible changes are **storage** — a larger primary mailbox and a much larger, auto-expanding archive. DLP is the one capability a user may *feel* (policy tips/blocks when sending sensitive content), and only once an admin authors and scopes policies.

The severity table below rates the **upgrade (Plan 1 → Plan 2)**. Because the upgrade adds rather than removes, user-facing severity is transparent or positive. The destructive risk sits on the **reverse** direction (see note) and on the storage downgrade.

| User-facing change | On upgrade (Plan 1 → Plan 2) | Severity |
|---|---|---|
| **Primary mailbox capacity** | Grows 50 GB → **100 GB**. User stops hitting the 50 GB cap; perceptible as more headroom and fewer "mailbox full" warnings (Plan 1 alerts at 49/49.5/50 GB → Plan 2 at 98/99/100 GB). Positive, user-perceptible. | **transparent** (beneficial; no loss) |
| **Archive capacity** | Grows from a fixed 50 GB archive to **1.5 TB auto-expanding** (initial 100 GB, grows once enabled). Users retain far more archived mail; perceptible to heavy-archive users. Positive, user-perceptible. | **transparent** (beneficial; no loss) |
| **DLP policy tips / blocks** | If an admin authors DLP policies, users may see policy tips or be blocked/encrypted when sending sensitive content. New user-visible behavior, but only after admin configuration. | **transparent** on the license move; becomes **disruptive**-adjacent only if/when restrictive policies are enforced |
| **Holds / inactive mailboxes / included archiving** | Behind-the-scenes admin/compliance functions; no direct user-visible change. | **transparent** |

## Notes for the classifier

- On the **user dimension**, treat the upgrade as **transparent and beneficial**: nothing the user touches is removed; storage headroom increases.
- The **storage figures are user-perceptible** — rate the mailbox (50→100 GB) and archive (50 GB fixed → 1.5 TB auto-expanding) changes as real, positive user impact, not back-office noise.
- DLP is the only gain that can become user-visible in a restrictive way, and only after an admin authors policies — do not pre-classify it as disruptive on the license change itself.
- **Reverse direction (Plan 2 → Plan 1) carries destructive user risk:** primary mailbox drops 100 GB → 50 GB and the archive drops from up to 1.5 TB to a fixed 50 GB. A user whose mailbox or archive exceeds the Plan 1 caps faces over-quota and potential **data loss / inaccessibility** if not remediated before the downgrade. Rate the reverse mailbox/archive shrink as **destructive** when data exceeds the Plan 1 caps. See delta-admin-impact.md (reverse-direction blocker).

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Primary mailbox 50 GB (Plan 1) → 100 GB (Plan 2); capacity alerts 49/49.5/50 → 98/99/100 GB | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-06-19 |
| Archive 50 GB fixed (Plan 1) → 1.5 TB auto-expanding (Plan 2, initial 100 GB) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-folder-limits | 2026-06-19 |
| DLP (Plan 2) is admin-configured; users feel policy tips/blocks | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
