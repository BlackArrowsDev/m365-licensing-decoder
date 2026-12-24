# Exchange Online (Plan 2)

**Exact Microsoft name:** Exchange Online (Plan 2) — service plan `EXCHANGE_S_ENTERPRISE` (GUID `efb87545-963c-4e0d-99df-69c6916d9eb0`). **Legacy name(s):** "Exchange Online Plan 2" (no rename).
**Type:** Component plan (canonical). Authoritative feature set for Exchange Online Plan 2 wherever it appears (Microsoft 365 E3/E5, Office 365 E3/E5, and the standalone Exchange Online Plan 2 SKU). Bundle and delta research reference this file; they do not re-document these features.
**Classification reference:** [[feature-classification]] — Plan 2 over Plan 1 is mostly admin-facing compliance/retention capability (holds, DLP, journaling) plus a user-facing storage uplift (100 GB mailbox, 1.5 TB archive).

> **Scope notes — delta axes.**
> 1. **Downward: Exchange Online Plan 1 → Plan 2.** Plan 2 adds 100 GB primary mailbox (vs 50 GB), Exchange Online Archiving included with 1.5 TB auto-expanding archive (vs Plan 1's fixed 50 GB archive, no expansion), In-Place/Litigation Hold, Microsoft Purview Data Loss Prevention, inactive mailboxes, journaling, and Unified Messaging/voicemail reporting + third-party voicemail/fax integration. See [[exchange-online-plan-1]] for the baseline; the Plan 1 file lists these same items under "Not included."
> 2. **Bundle attribution caveat (do not over-credit Plan 2).** Several compliance features that appear "in" Exchange require a separate Purview/compliance entitlement and are NOT Plan-2 unlocks: IRM using Azure Information Protection (E3/E5 tier via AIP), Advanced Message Encryption (E5 / E3+Compliance add-on), Customer Key (E5). The standalone Plan 2 SKU shows **No** for these in Microsoft's table. See [[bundle-level-features]].
> 3. **Per-mailbox license floor (migration blocker).** Litigation Hold, In-Place Hold, inactive mailboxes, the 1.5 TB archive, and 100 GB mailbox each require the mailbox to carry an Exchange Online Plan 2 license (or Plan 1 + Exchange Online Archiving add-on for archive/hold). Shared/resource mailboxes stay at 50 GB without a Plan 2 license. See Prerequisites.

---

## Storage limits and thresholds (gained over [[exchange-online-plan-1]])

Limits are features (CLAUDE.md). Exact Plan 2 values from the Exchange Online limits service description:

| Mailbox type | Plan 1 | **Plan 2** | Classification |
|---|---|---|---|
| User mailbox | 50 GB | **100 GB** | user-facing |
| Archive mailbox | 50 GB (fixed, no auto-expand) | **1.5 TB auto-expanding** (initial 100 GB, grows incrementally to 1.5 TB when auto-expanding archiving is enabled) | both |
| Shared mailbox | 50 GB | **100 GB** (Plan 2 license required; 50 GB without) | admin-facing |
| Resource mailbox | 50 GB | **100 GB** (Plan 2 / E3 / E5 license required; 50 GB without) | admin-facing |
| Public folder mailbox | 50 GB | **100 GB** | admin-facing |
| Group mailbox | 50 GB | 50 GB (no change) | admin-facing |

Capacity alerts (Plan 2 / E3 / E5 tier): Warning 98 GB; Prohibit Send 99 GB; Prohibit Send/Receive 100 GB. (Plan 1 / Business / E1 tier is 49 / 49.5 / 50 GB.)

Recoverable Items folder (the items below are where Plan 2 diverges from Plan 1):
- Recoverable Items in **archive mailbox, on hold**: **1.5 TB** (Plan 1 = 100 GB). This is the auto-expanding behavior — initial 100 GB, grows to 1.5 TB.
- Recoverable Items in primary mailbox, not on hold: 30 GB (same as Plan 1).
- Recoverable Items in primary mailbox, on hold: 100 GB (same as Plan 1; not the 110 GB figure used in some Purview articles — the service-description limits table states 100 GB; 110 GB is the admin-raisable ceiling, not the default). **Resolved 2026-06-19** — see docs/decisions/2026-06-19-exo-plan2-mailbox-and-information-barriers-tier.md (same record confirms the 100 GB primary-mailbox value; the education A1 "50 GB" is an archive figure, not the Plan 2 primary mailbox).
- Recoverable Items in archive mailbox, not on hold: 30 GB (same as Plan 1).

Folder/structural and distribution-group limits are identical across Plan 1, Plan 2, and Kiosk — see [[exchange-online-plan-1]] (1,000,000 messages/folder, 3,000,000 Recoverable Items, 1,000 subfolders, 300 hierarchy depth, 100,000 public folders, 100,000 distribution-group members, etc.). Not re-enumerated here.

---

## Features INCLUDED in Plan 2 (gained over [[exchange-online-plan-1]])

### Archiving — both
- **Exchange Online Archiving for Exchange Online, included** (no add-on). Plan 1 has this only via the separate Exchange Online Archiving add-on; standalone Plan 1 SKU shows **No**.
- **Exchange Online Archiving for Exchange Server, included** (hybrid: cloud archive for on-prem mailboxes). Standalone Plan 1 shows **No**.
- **Auto-expanding archiving to 1.5 TB** (initial 100 GB archive, grows incrementally to 1.5 TB once enabled). Plan 1's archive is fixed at 50 GB with no expansion.

### Holds and retention — admin-facing
- **In-Place Hold and Litigation Hold.** Preserves primary + archive mailbox content (deleted/modified items kept in Recoverable Items); placing a mailbox on hold raises the primary Recoverable Items quota to 100 GB. Requires a Plan 2 license on the held mailbox (or Plan 1 + Exchange Online Archiving). Plan 1 SKU shows **No**.
- **Inactive mailboxes.** Preserve contents of a deleted mailbox indefinitely by placing it on hold before deleting the user account; searchable via Content Search. Plan 1 SKU shows **No**.

### Data loss prevention — both
- **Microsoft Purview Data Loss Prevention (Exchange/email).** Policy-based detection of sensitive content with enforcement (block, notify, encrypt). Admin-configured; users feel policy tips/blocks. Plan 1 SKU shows **No**.

### Voice and reporting — admin-facing
- **Unified Messaging reports / voicemail reporting** (E3/E5 and Plan 2 only).
- **Third-party voicemail and fax integration** (the service-description table lists this as an E3/E5 & Plan 2 row). **RESOLVED 2026-06-23 — listed-but-legacy; do NOT credit as a Plan 1→Plan 2 user gain.** Classic Exchange Online Unified Messaging is out of support since 2020-02-28 and all voicemail was migrated to Cloud Voicemail, which is NOT tier-gated and requires no Plan 2 (or Teams Phone) license; third-party PBX (SBC) connections were discontinued and fax integration is unsupported in the cloud (partner solution required). The table row persists as a legacy artifact only — exclude it from delta logic. Sources: https://learn.microsoft.com/exchange/voice-mail-unified-messaging/voice-mail-unified-messaging ; https://learn.microsoft.com/skypeforbusiness/plan/exchange-unified-messaging-online-migration-support

### Features available to ALL Exchange plans (NOT Plan-2 differentiators — do not credit to the delta)
Anti-spam/anti-malware, MRM, S/MIME, Journaling*, eDiscovery content search, transport rules, BitLocker at-rest encryption, manual retention policies/labels/tags, Microsoft Purview Message Encryption (Basic), IRM using Windows Server AD RMS, role-based permissions, delegate access, Microsoft 365 Groups, clients (OWA/Outlook mobile/ActiveSync/POP/IMAP) — all show **Yes** for Plan 1 too. See [[exchange-online-plan-1]].

> *Journaling appears in the "all plans" row (Journaling is listed alongside MRM/S/MIME/eDiscovery content search as Yes across plans). The CLAUDE.md brief calls out "journaling to a Microsoft 365 mailbox" as a Plan 2 item, but Microsoft's current Exchange Online service-description feature table lists Journaling in the all-plans row, not as a Plan-2-only differentiator. **FLAGGED — source nuance:** the durable, table-confirmed Plan 2 differentiators are 100 GB mailbox, 1.5 TB archive, included archiving, In-Place/Litigation Hold, DLP, inactive mailboxes, and UM/voicemail reporting + third-party voicemail/fax. Journaling itself is available across plans; the Plan-2 nuance is that journaling to an *Exchange Online* mailbox is disallowed (Microsoft requires journaling to an external/on-prem archive or third-party), so "journaling to a Microsoft 365 mailbox" is not a clean Plan-2 capability. Verify before asserting in a delta.

---

## Exchange Online Plan 1 baseline (defines the downward delta)

Plan 1 ([[exchange-online-plan-1]]) provides 50 GB primary mailbox, 50 GB fixed archive (no auto-expand, archive only via Exchange Online Archiving add-on), all clients, anti-spam/anti-malware, MRM, eDiscovery content search, transport rules, S/MIME, Message Encryption (Basic), manual retention, and role-based admin — but **not** 100 GB mailbox, 1.5 TB auto-expanding archive, In-Place/Litigation Hold, DLP, inactive mailboxes, or UM/voicemail reporting. Those are the Plan 1 → Plan 2 gains above.

---

## Features NOT included in Plan 2 (define the delta to E5-tier / compliance suites)

| Feature | Where it lives | Classification |
|---|---|---|
| IRM using Azure Information Protection (email) | E3/E5 tier (via AIP entitlement) — standalone Plan 2 shows **No** | both |
| Microsoft Purview Advanced Message Encryption | E5 / Office 365 E5, or M365 E3 + Compliance suite add-on — Plan 2 shows **No** | both |
| Microsoft Purview Customer Key | E5 — Plan 2 shows **No** | admin-facing |
| Microsoft Defender for Office 365 (Plan 1/Plan 2) | Plan 1 in Business Premium; Plan 2 in E5 — not an Exchange Plan 2 feature | both |
| Premium eDiscovery, Communication Compliance, Advanced Audit, etc. | E5 compliance family — see [[bundle-level-features]] | admin-facing |

---

## Prerequisites / migration blockers

- **Per-mailbox Plan 2 license floor (hard blocker).** Litigation Hold, In-Place Hold, inactive mailboxes, the 1.5 TB auto-expanding archive, and the 100 GB mailbox each require the specific mailbox to hold an Exchange Online Plan 2 license. For Plan 1 mailboxes, holds/archive require an Exchange Online Archiving add-on per mailbox. Shared and resource mailboxes without a Plan 2 license stay capped at 50 GB.
- **Auto-expanding archiving must be explicitly enabled** (admin action) before the archive grows beyond the initial 100 GB toward 1.5 TB. It is not on by default for all mailboxes.
- **DLP requires DLP policies to be authored** in Microsoft Purview; presence of the entitlement does not enforce anything until policies exist and are scoped.
- **Journaling to an Exchange Online mailbox is not supported** — journal reports must target an on-premises archive or third-party archiving service (Microsoft restriction). See FLAGGED note above.
- **Desktop Outlook connection** still requires a co-assigned Microsoft 365 desktop apps license (same as Plan 1, footnote 8). See [[prerequisite-patterns]].
- **EWS deprecation** (applies to all Exchange Online plans): phased disablement begins 2026-10-01, permanent retirement 2027-04-01. Migrate to Microsoft Graph.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Service plan EXCHANGE_S_ENTERPRISE = Exchange Online (Plan 2), GUID efb87545-963c-4e0d-99df-69c6916d9eb0 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Plan 2 storage limits: user 100 GB, archive 1.5 TB auto-expanding (initial 100 GB), shared/resource/public 100 GB, group 50 GB; capacity alerts 98/99/100 GB; shared/resource 50 GB without Plan 2 | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-06-19 |
| Recoverable Items archive-on-hold = 1.5 TB for Plan 2 (vs 100 GB Plan 1); primary-on-hold 100 GB; auto-expanding archiving footnote | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-folder-limits | 2026-06-19 |
| Feature table: Exchange Online Archiving included (Plan 2 Yes / Plan 1 No), In-Place & Litigation Hold (Plan 2 Yes), DLP (Plan 2 Yes), inactive mailboxes (Plan 2 Yes), UM/voicemail reporting & third-party voicemail/fax (E3/E5 & Plan 2 only); IRM via AIP / Advanced Message Encryption / Customer Key = No for Plan 2; SBC discontinuation note | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-06-19 |
| Litigation hold requires Exchange Online Plan 2 license (or Plan 1 + Exchange Online Archiving); placing on hold raises primary Recoverable Items quota | https://learn.microsoft.com/microsoft-365/admin/misc/create-litigation-hold-mac | 2026-06-19 |
| Auto-expanding archiving: enable archive + auto-expanding for unlimited Recoverable Items in archive; applies to Plan 2 or Plan 1+EOA | https://learn.microsoft.com/exchange/in-place-and-litigation-holds-exchange-2013-help#holds-and-mailbox-quotas | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
