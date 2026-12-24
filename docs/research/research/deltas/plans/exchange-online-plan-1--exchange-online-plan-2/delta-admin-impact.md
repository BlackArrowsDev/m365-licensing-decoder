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
---

# Admin impact: Exchange Online (Plan 1) → Exchange Online (Plan 2)

The administrative substance of this upgrade is **compliance/retention capability becoming available** (holds, DLP, inactive mailboxes, included archiving) and a **mailbox/archive storage uplift**. None of the gains are automatic — each requires a per-mailbox license and, in most cases, explicit admin enablement and policy authoring.

## Prerequisites / migration blockers (resolve first)

1. **Per-mailbox Plan 2 license floor (hard blocker).** Litigation Hold, In-Place Hold, inactive mailboxes, the 1.5 TB auto-expanding archive, and the 100 GB primary mailbox each require the **specific mailbox** to carry an Exchange Online (Plan 2) license. Assigning Plan 2 at the tenant level does not uplift a mailbox that is not individually licensed. Shared and resource mailboxes without a Plan 2 license stay capped at **50 GB**.
2. **Archive/hold on a Plan 1 mailbox requires the Exchange Online Archiving add-on.** If a mailbox is to remain on Plan 1 but needs auto-expanding archive or hold, the per-mailbox **Exchange Online Archiving** add-on is the prerequisite — holds/archive are not available on a bare Plan 1 mailbox.
3. **Auto-expanding archiving must be explicitly enabled (admin action).** The archive does not grow beyond the initial 100 GB toward 1.5 TB until auto-expanding archiving is turned on; it is not on by default for all mailboxes.
4. **DLP requires policies to be authored** in Microsoft Purview. Holding the entitlement enforces nothing until DLP policies exist and are scoped.
5. **Journaling to an Exchange Online mailbox is not supported.** Journal reports must target an on-premises archive or a third-party archiving service (Microsoft restriction). Do not plan to journal to a Microsoft 365 mailbox as part of this move. See [[exchange-online-plan-2]].
6. **Desktop Outlook connection** still requires a co-assigned Microsoft 365 desktop apps license (same constraint as Plan 1, footnote 8) — Plan 2 alone does not license the desktop Office clients. See [[prerequisite-patterns]].
7. **EWS deprecation (all Exchange Online plans).** Phased disablement begins 2026-10-01; permanent retirement 2027-04-01. Migrate integrations to Microsoft Graph; the tier change does not affect this timeline.

## Reports to run before the transition

- **Mailbox license inventory** — confirm which mailboxes will actually receive a per-mailbox Plan 2 license vs. remain Plan 1 (or get the Archiving add-on). Drives which mailboxes get 100 GB / 1.5 TB / hold capability.
- **Mailbox + archive size report** — baseline current 50 GB primary / 50 GB archive usage to identify mailboxes near the cap that benefit immediately from the uplift.
- **Existing retention / hold posture** — document any current Plan 1-era retention (manual retention policies/labels available across plans) before layering holds.
- **Shared/resource mailbox inventory** — flag which need the 100 GB uplift (and therefore a Plan 2 license) vs. which can stay at 50 GB.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Assign per-mailbox Plan 2 licenses | Apply Exchange Online (Plan 2) to each mailbox that needs 100 GB / 1.5 TB archive / holds / inactive-mailbox capability. | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits |
| Enable archive + auto-expanding archiving | Turn on the archive mailbox, then enable auto-expanding archiving so Recoverable Items in the archive can grow to 1.5 TB. | https://learn.microsoft.com/exchange/in-place-and-litigation-holds-exchange-2013-help#holds-and-mailbox-quotas |
| Configure In-Place / Litigation Hold | Place mailboxes on hold as required; note this raises the primary Recoverable Items quota to 100 GB. | https://learn.microsoft.com/microsoft-365/admin/misc/create-litigation-hold-mac |
| Author DLP policies | Create and scope Microsoft Purview DLP policies for Exchange/email; entitlement alone enforces nothing. | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans |
| Configure inactive-mailbox preservation | For mailboxes to be preserved post-departure, place on hold before deleting the user account so the mailbox becomes inactive (Content Search searchable). | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans |

## Reverse direction (Plan 2 → Plan 1) — data-retention / archive implications

Downgrading a mailbox from Plan 2 to Plan 1 (or letting a Plan 2 license lapse) is **destructive to retention capability and at risk to archived data**:

- **Holds lapse.** In-Place / Litigation Hold are not available on a bare Plan 1 mailbox. Removing Plan 2 (without an Exchange Online Archiving add-on) removes the ability to keep the mailbox on hold — preserved Recoverable Items are no longer protected at the on-hold quota.
- **Archive shrinks from 1.5 TB to 50 GB fixed.** The auto-expanding archive (up to 1.5 TB) is not a Plan 1 capability. Archive content exceeding the Plan 1 50 GB fixed archive is at risk; this must be remediated (export/reduce) before downgrade — treat as a data-loss blocker.
- **Primary mailbox drops 100 GB → 50 GB.** A mailbox over 50 GB cannot be safely downgraded without first reducing its size; otherwise it lands over-quota.
- **Inactive mailboxes / DLP** capability is lost. Confirm no compliance dependency before downgrading.

The reverse move should be gated on a size/hold/retention audit; it is not a clean toggle.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Per-mailbox Plan 2 license required for 100 GB mailbox, 1.5 TB archive, holds, inactive mailboxes; shared/resource stay 50 GB without Plan 2 | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-06-19 |
| Litigation hold requires Exchange Online Plan 2 (or Plan 1 + Exchange Online Archiving); placing on hold raises primary Recoverable Items quota | https://learn.microsoft.com/microsoft-365/admin/misc/create-litigation-hold-mac | 2026-06-19 |
| Auto-expanding archiving must be enabled for the archive to grow toward 1.5 TB | https://learn.microsoft.com/exchange/in-place-and-litigation-holds-exchange-2013-help#holds-and-mailbox-quotas | 2026-06-19 |
| Feature table: archiving included (Plan 2), holds, DLP, inactive mailboxes (Plan 2 Yes; Plan 1 No) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-06-19 |
| Journaling to an Exchange Online mailbox not supported (external/on-prem/third-party target required) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
