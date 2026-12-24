# Exchange Online Plan 1

**Exact Microsoft name:** Exchange Online (Plan 1)
**Type:** Component plan (canonical). This file is the authoritative feature set for Exchange Online Plan 1 wherever it appears (Business Basic, Business Standard, Office 365 E1, and the standalone Exchange Online Plan 1 SKU). Bundle and delta research reference this file; they do not re-document these features.
**Classification reference:** [[feature-classification]]

> Scope note: This file documents the **standalone Exchange Online (Plan 1) SKU column** of Microsoft's service-description feature table as canonical. Plan 2-only features are listed explicitly under "Not included" because they define the Plan 1 → Plan 2 delta.
>
> **Flagged divergence — canonical-plan assumption does not hold cleanly.** CLAUDE.md states a component plan's feature set "does not vary by bundle." Microsoft's own table contradicts this for two compliance features: standalone Exchange Online Plan 1 shows **Yes** for *Manual retention policies, labels, and tags* and *Microsoft Purview Message Encryption (Basic)*, but the bundle columns differ — Business Basic/Standard show **No** for manual retention policies, and Office 365 E1 shows **No** for Message Encryption (Basic). The likely cause is that these capabilities depend on a separate compliance/Purview entitlement present in the standalone SKU context but not in those specific bundles. This is not resolved here; it must be reconciled when Business Basic/Standard and Office 365 E1 bundle research is done, and may warrant a decision record. Do not assume these two features are present wherever Exchange Online Plan 1 appears.

---

## Storage limits and thresholds

Limits are features (CLAUDE.md). Exact values:

| Mailbox type | Plan 1 limit | Classification |
|---|---|---|
| User mailbox | 50 GB | user-facing |
| Archive mailbox | 50 GB (fixed; **no auto-expanding archiving**) | both |
| Shared mailbox | 50 GB (without add-on) | admin-facing |
| Resource mailbox | 50 GB (without add-on) | admin-facing |
| Public folder mailbox | 50 GB | admin-facing |
| Group mailbox | 50 GB | admin-facing |

Folder/structural limits (identical across Plan 1, Plan 2, Kiosk — included for completeness):
- Max messages per mailbox folder: 1,000,000 (warning at 900,000)
- Max messages per Recoverable Items folder: 3,000,000 (warning at 2,750,000)
- Recoverable Items quota, primary mailbox not on hold: 30 GB; on hold: 100 GB
- Recoverable Items quota, archive mailbox not on hold: 30 GB; on hold: 100 GB (Plan 1 — does not expand to 1.5 TB; that is Plan 2 / P1+Archiving)
- Max subfolders per mailbox folder: 1,000 (warning at 900)
- Max folder hierarchy depth: 300 (warning at 250)
- Max public folders: 100,000; max subfolders per public folder: 1,000

Group/distribution limits (identical across plans):
- Max distribution group members: 100,000
- Max distribution groups a user can create: 250
- Dynamic distribution group (DDG) limit: 3,000

---

## Features INCLUDED in Exchange Online Plan 1

### Clients and mobile devices — user-facing
- Outlook on the web; Outlook for iOS and Android; Exchange ActiveSync and SMTP
- POP and IMAP
- EWS application support; Outlook for Windows; Outlook for Mac — **note:** connecting standalone Exchange Online Plan 1 (or Business Basic / Office 365 E1) to desktop Outlook for Windows/Mac requires the account to also be licensed for Microsoft 365 desktop apps. Plan 1 alone does not license the desktop Office clients.
  - EWS is deprecated: phased disablement begins 2026-10-01, permanent retirement 2027-04-01. Migrate to Microsoft Graph.

### Message policy and compliance — mixed
- Manual retention policies, labels, and tags — admin-facing
- Microsoft Purview Message Encryption (Basic) — both
- Encryption of data at rest (BitLocker), Messaging Records Management (MRM), S/MIME, Journaling, eDiscovery content search, Transport rules — admin-facing (S/MIME has a user-facing surface)
- Support for IRM using Windows Server AD RMS (on-premises AD RMS purchased/managed separately) — admin-facing

### Anti-spam and anti-malware — admin-facing
- Built-in anti-spam and anti-malware (multi-engine scan of inbound/outbound/internal), customizable policies, quarantine (admin management + end-user self-management)

### Setup and administration — admin-facing
- Microsoft 365 portal and admin center access, Exchange admin center access, Remote PowerShell access, ActiveSync policies for mobile devices, usage reporting

### High availability and business continuity — admin-facing (user benefits transparently)
- Mailbox replication across datacenters, single item recovery, deleted mailbox and deleted item recovery

### Permissions and recipients — admin-facing
- Role-based permissions, role groups, role assignment policies
- Delegate access and hierarchical address book
- Microsoft 365 Groups
- Resource mailboxes, distribution groups, dynamic distribution groups, external contacts, MailTips, inbox rules, out-of-office, offline address book, address book policies, conference room management, calendar sharing, Clutter

### Sharing and collaboration — admin-facing
- Federated sharing (incl. calendar publishing), site mailboxes (requires SharePoint Online), public folders

---

## Features NOT included in Plan 1 (these define the Plan 1 → Plan 2 delta)

| Feature | Where it lives | Classification |
|---|---|---|
| Auto-expanding archiving to 1.5 TB | Plan 2 (or Plan 1 + Exchange Online Archiving add-on) | both |
| In-Place Hold / Litigation Hold | Plan 2 | admin-facing |
| Microsoft Purview Data Loss Prevention | Plan 2 | both |
| Inactive mailboxes | Plan 2 | admin-facing |
| Unified Messaging / voicemail reporting; third-party voicemail/fax integration | Plan 2 (and E3/E5) | admin-facing |
| Exchange Online Archiving included (no add-on) | Plan 2 | both |

> Note: some compliance features above (DLP, holds, archiving) are present in **bundles** that include only Exchange Plan 1-equivalent mailboxes but add separate compliance SKUs (e.g., Business Premium). Attribute those to the bundle, not to Exchange Online Plan 1. See [[bundle-level-features]].

---

## Feature-level prerequisites

- Desktop Outlook (Windows/Mac) connection: requires a co-assigned Microsoft 365 desktop apps license. See [[prerequisite-patterns]].
- Auto-expanding archiving / litigation hold on archive: requires Plan 2 or Plan 1 + Exchange Online Archiving add-on.
- Site mailboxes: require SharePoint Online to be included and deployed.
- IRM via AD RMS: requires on-premises Windows Server AD RMS, purchased and managed separately.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Storage limits (user 50 GB, archive 50 GB no expand, shared/resource/public/group 50 GB) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-05-28 |
| Folder limits (messages, Recoverable Items, subfolders, hierarchy depth, public folders) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-folder-limits | 2026-05-28 |
| Distribution / dynamic distribution group limits | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#distribution-group-limits | 2026-05-28 |
| Feature availability table (clients, compliance, permissions, recipients) incl. footnote 8 (desktop Outlook licensing) and EWS deprecation dates | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-05-28 |
| Archiving inclusion vs. add-on by plan/bundle | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-archiving-service-description/exchange-online-archiving-service-description#exchange-online-archiving-plans | 2026-05-28 |

*Created 2026-05-28. Staged to data/raw/exchange-online-plan-1-raw-2026-05-28.json. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-11-28 (6-month rule).*
