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
---

# Admin impact: (none) → Exchange Online Archiving

## Prerequisites / migration blockers (resolve first)

1. **Per-user entitlement.** Each user accessing archiving needs the Exchange Online Archiving entitlement; an archive mailbox stores one user's data only (no shared/multi-user archive).
2. **Hybrid prerequisite.** For on-premises primary mailboxes, a hybrid deployment is required, and auto-expanding archive requires the on-prem mailbox on a supported Exchange Server version (not Exchange Server 2010).
3. **Mail-flow constraints (hard limits, not guidance).** Journaling, transport rules, and auto-forwarding **into** the archive are prohibited; archive growth must not exceed **1 GB/day**. A workload that bulk-loads the archive (e.g., journaling redirect) will hit these limits.
4. **Quota is not admin-adjustable.** Initial 100 GB → auto-expand to 1.5 TB is fixed; do not plan around a custom archive quota.

## Reports to run before the transition

- **Mailbox/archive sizing** — current primary and (50 GB fixed) archive utilization on Plan 1 to anticipate auto-expand behavior.
- **Hold/retention inventory** — existing holds or retention that will move to In-Place/Litigation Hold semantics.
- **Hybrid topology check** (if on-prem primaries) — Exchange Server version supportability for auto-expand.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Enable archive | Enable the archive mailbox per user; confirm auto-expanding archiving is on. | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description |
| Holds | Configure In-Place Hold / Litigation Hold (applies to primary + archive). | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#feature-availability-across-exchange-online-archiving-plans |
| Retention | Apply retention policies / archive policy moves. | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#feature-availability-across-exchange-online-archiving-plans |
| eDiscovery | Use In-Place eDiscovery for archive content as needed. | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#feature-availability-across-exchange-online-archiving-plans |

## Downgrade note (Archiving → none)

Removing the entitlement reverts the archive to the Exchange Online Plan 1 fixed **50 GB** archive with no auto-expansion, and In-Place/Litigation Hold on the archive is lost. Content already in an expanded archive must fit within the fixed quota or be addressed before removal — flag as a data-handling risk on any downgrade.

## Citations

Claims derive from [[exchange-online-archiving]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Add-on adds auto-expanding archiving + In-Place/Litigation Hold; inclusion list | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| 100 GB initial → 1.5 TB auto-expand; not admin-adjustable; ≤1 GB/day; no journaling/transport/auto-forward; single-user | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| Feature availability (holds on primary+archive, eDiscovery, retention, encryption, auditing) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#feature-availability-across-exchange-online-archiving-plans | 2026-06-15 |
