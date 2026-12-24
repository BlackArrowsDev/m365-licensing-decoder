# Exchange Online Archiving

**Exact Microsoft name:** Exchange Online Archiving (for Exchange Online) — service plan `EXCHANGE_S_ARCHIVE_ADDON`.
**Type:** Component plan (canonical). Authoritative feature set for the Exchange Online Archiving entitlement wherever it appears as an included component (Microsoft 365 Business Premium, Exchange Online Plan 2, M365 E3/E5, Office 365 E3/E5) or as a purchasable add-on (Exchange Online Plan 1, Business Basic, Business Standard, Office 365 E1, etc.).
**Classification reference:** [[feature-classification]] — archive mailbox/storage is user-facing; holds, eDiscovery, retention are admin-facing.

> **Scope notes.**
> 1. **Inclusion is bundle-determined (cross-reference [[bundle-level-features]] and [[exchange-online-plan-1]]).** Within the Business family: **Business Basic and Business Standard do NOT include archiving** (it's a purchasable add-on); **Business Premium includes it**. So Standard → Premium gains auto-expanding archiving + In-Place/Litigation Hold. This is the archive half of the Exchange-tier story.
> 2. **Relationship to Exchange Online Plan 1.** Exchange Online Plan 1 alone gives a **fixed 50 GB archive with no auto-expansion** (see [[exchange-online-plan-1]]). Adding Exchange Online Archiving (or moving to Plan 2) changes the archive to **100 GB initial, auto-expanding to 1.5 TB**, and adds In-Place/Litigation Hold.
> 3. **What the add-on actually adds** (per Microsoft): **auto-expanding archiving** and **In-Place Hold and Litigation Hold**. The archive mailbox features themselves (policy moves, import, recovery) ride along.

---

## Inclusion by plan (exact)

**Includes Exchange Online Archiving (no add-on needed):** Exchange Online Plan 2, **Microsoft 365 Business Premium**, Microsoft 365 E3, Microsoft 365 E5, Microsoft 365 F5 Compliance, Office 365 A3/A5/E3/E5.

**Requires the Exchange Online Archiving add-on:** Exchange Online Plan 1, Exchange Online Kiosk, **Microsoft 365 Business Basic, Microsoft 365 Business Standard**, Office 365 E1/A1/G1/F3, Microsoft 365 F3.

---

## Storage limits and thresholds (features)

| Limit | Value | Classification |
|---|---|---|
| Initial archive mailbox storage | 100 GB | user-facing |
| Auto-expanding archive maximum | up to **1.5 TB** (added incrementally once 100 GB is reached) | both |
| Admin adjustment of archive quota | **Not adjustable** by admins | admin-facing |
| Recoverable Items (archive, on hold) | expands to 100 GB (vs 30 GB not on hold) — see [[exchange-online-plan-1]] | admin-facing |

**Auto-expanding constraints (limits are features):** supported only for **individual user or shared mailboxes** with a growth rate **not exceeding 1 GB/day**; **journaling, transport rules, and auto-forwarding to the archive are prohibited**; one user's archive is for that user only (no multi-user/shared-archive use). Not supported on Exchange Server 2010 mailboxes.

---

## Features INCLUDED

### Archive — user-facing
- Archive mailbox; move messages using archive policy; import data to the archive; deleted item recovery; deleted mailbox recovery; mailbox backup
- Client access via Outlook and Outlook on the web

### Compliance & security — admin-facing
- Retention policies
- **In-Place Hold and Litigation Hold** (placed on **both** primary and archive mailbox)
- In-Place eDiscovery (Exchange Online context)
- Encryption (client↔service and, for hybrid, on-prem↔service); S/MIME and PGP
- Auditing

---

## Features NOT included / dependencies

| Item | Note | Classification |
|---|---|---|
| IRM using Azure Information Protection | Not included with the archive add-on; requires AIP (see [[azure-information-protection-p1]]); some AIP features need Apps for enterprise | admin-facing |
| IRM using Windows Server AD RMS | Requires on-premises AD RMS (purchased/managed separately) | admin-facing |
| OWA access to cloud archive via on-prem Exchange Server | Discontinued (retired) | — |

---

## Feature-level prerequisites

- **Per-user subscription:** each user accessing archiving needs the Exchange Online Archiving entitlement; an archive mailbox stores one user's data only.
- **Hybrid:** for on-premises primary mailboxes, a hybrid deployment is required; auto-expanding archiving for hybrid requires the on-prem mailbox on a supported Exchange Server version.
- **Within Business family:** Basic/Standard require purchasing the add-on; Business Premium includes it. See [[bundle-level-features]].

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Add-on adds auto-expanding archiving + In-Place/Litigation Hold; inclusion list (Plan 2/Business Premium/E3/E5/etc. include; Plan 1/Basic/Standard/E1/F3 require add-on) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| Archive quota: 100 GB initial, auto-expand to 1.5 TB; not admin-adjustable; growth ≤1 GB/day; no journaling/transport/auto-forward; single-user | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description | 2026-06-15 |
| Feature availability (archive mailbox, policy moves, import, recovery, retention, holds on primary+archive, eDiscovery, encryption, auditing; IRM/AIP not included) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#feature-availability-across-exchange-online-archiving-plans | 2026-06-15 |

*Created 2026-06-15. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-15 (6-month rule).*
