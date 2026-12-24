---
delta_type: plan
workload: Email archiving & retention
from_key: none
from_sku: ""
to_key: exchange-online-archiving
to_sku: EXCHANGE_S_ARCHIVE_ADDON
direction: neutral
source_plan_file: research/plans/exchange-online-archiving.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Delta: (none) → Exchange Online Archiving

**What this is:** the archiving-workload diff where the lower bundle does **not** include Exchange Online Archiving (Business Basic/Standard — it is a purchasable add-on there) and the higher bundle includes it (`EXCHANGE_S_ARCHIVE_ADDON`, in Business Premium). Within the Business family this is the archive half of the Standard→Premium story.

> **Relationship to Exchange Online Plan 1:** Exchange stays Plan 1 in both Standard and Premium. Plan 1 alone provides a **fixed 50 GB archive with no auto-expansion** (see [[exchange-online-plan-1]]). This delta adds the Archiving entitlement on top, which is what changes the archive behavior. Inclusion is bundle-determined — see [[bundle-level-features]].

Feature definitions are not restated — see [[exchange-online-archiving]].

## Capabilities gained (net-new entitlement)

| Capability | Classification |
|---|---|
| Auto-expanding archive mailbox | user-facing |
| In-Place Hold and Litigation Hold (on **both** primary and archive mailbox) | admin-facing |
| Retention policies; In-Place eDiscovery (Exchange context) | admin-facing |
| Archive policy moves, data import, deleted item/mailbox recovery, mailbox backup | user-facing |
| Encryption (client↔service, hybrid on-prem↔service), S/MIME, PGP; auditing | admin-facing |

## Limits / thresholds (features — exact values)

| Limit | Value |
|---|---|
| Initial archive mailbox storage | **100 GB** (vs. fixed **50 GB** on Plan 1 without the add-on) |
| Auto-expanding archive maximum | up to **1.5 TB** (added incrementally once 100 GB is reached) |
| Archive growth rate cap | **≤ 1 GB/day** |
| Admin adjustment of archive quota | **Not adjustable** |
| Recoverable Items (archive, on hold) | expands to **100 GB** (vs 30 GB not on hold) |
| Supported mailbox types for auto-expand | individual **user or shared** mailboxes only |
| Prohibited into auto-expand archive | **journaling, transport rules, auto-forwarding**; no multi-user/shared-archive use |

## Not affected / dependencies

- IRM using Azure Information Protection is **not** part of the archiving add-on (requires AIP — see [[azure-information-protection-p1]]).
- Auto-expanding archive is not supported on Exchange Server 2010 mailboxes; hybrid primaries require a supported on-prem Exchange version.
