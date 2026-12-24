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

# Delta: Exchange Online (Plan 1) → Exchange Online (Plan 2)

**What this is:** the email & mailbox diff between two present, full Exchange Online tiers — Exchange Online (Plan 1) (`EXCHANGE_S_STANDARD`, in Business Basic, Business Standard, Office 365 E1) and Exchange Online (Plan 2) (`EXCHANGE_S_ENTERPRISE`, in Microsoft 365 / Office 365 E3 and E5). Neither side is `none`; both deliver a full mailbox. This is the reusable building block the app joins to whenever a bundle pair carries `exchange-online-plan-1` on one side and `exchange-online-plan-2` on the other (e.g., Business Standard → E3). Feature definitions are not restated — see [[exchange-online-plan-1]] and [[exchange-online-plan-2]].

The upgrade is mostly **admin-facing compliance/retention capability** (holds, DLP, inactive mailboxes, included archiving) plus a **user-facing storage uplift** (100 GB primary mailbox, 1.5 TB auto-expanding archive).

> **CRITICAL derivation caveat — archiving/holds may already be present via a bundle inclusion. Read before applying this delta.**
> The archive/auto-expand/holds capabilities below are gains **only when the lower bundle does not already carry the Exchange Online Archiving inclusion** (`exchange-online-archiving`, `EXCHANGE_S_ARCHIVE_ADDON`). **Microsoft 365 Business Premium carries that inclusion** — it has the Plan 1 *mailbox* (50 GB primary) but already has an **auto-expanding archive (initial 100 GB → 1.5 TB) and In-Place/Litigation Hold** via the archiving component (see [[m365-business-premium]] composition and the `none--exchange-online-archiving` building block). Therefore, for a derivation where the lower bundle has `exchange-online-archiving` present (e.g., **Business Premium → E3**):
> - **Applies:** primary mailbox 50 GB → 100 GB (and the 98/99/100 GB capacity-alert shift).
> - **Does NOT apply (wash — present on both sides):** auto-expanding archive to 1.5 TB, In-Place/Litigation Hold, inactive mailboxes, and the archive Recoverable-Items uplift (all via the `exchange-online-archiving` inclusion); **plus Exchange/email Purview DLP** — Business Premium carries the DLP add-on (`data-loss-prevention`, `BPOS_S_DlpAddOn`) as a separate component, so email DLP is already present. Do not credit any of these as a Plan 1 → Plan 2 gain for bundles that carry the archiving inclusion and/or the DLP add-on.
> Only Basic/Standard (Plan 1 mailbox **without** the archiving inclusion) experience the full archive 50 GB-fixed → 1.5 TB jump in this delta.

## Capabilities GAINED (Plan 1 → Plan 2)

| Capability gained | Classification | Notes |
|---|---|---|
| **Exchange Online Archiving included (no add-on)** | both | Plan 1 has archiving only via the separate Exchange Online Archiving add-on; the standalone Plan 1 SKU shows **No**. Plan 2 includes it for both Exchange Online and Exchange Server (hybrid cloud archive for on-prem mailboxes). |
| **Auto-expanding archiving to 1.5 TB** | both | Plan 1's archive is fixed at 50 GB with no expansion. See limits table. |
| **In-Place Hold and Litigation Hold** | admin-facing | Preserves primary + archive content; placing a mailbox on hold raises its primary Recoverable Items quota to 100 GB. Plan 1 SKU shows **No**. Requires a Plan 2 license on the held mailbox (or Plan 1 + Exchange Online Archiving). |
| **Inactive mailboxes** | admin-facing | Preserve a deleted mailbox indefinitely by placing it on hold before deleting the user account; searchable via Content Search. Plan 1 SKU shows **No**. |
| **Microsoft Purview Data Loss Prevention (Exchange/email)** | both | Policy-based detection of sensitive content with enforcement (block, notify, encrypt). Admin-configured; users feel policy tips/blocks. Plan 1 SKU shows **No**. |
| **Unified Messaging reports / voicemail reporting** | admin-facing | Listed as an E3/E5 & Plan 2 row in the service-description table. |

### EXCLUDED from the delta (carried per source plan files)

- **Third-party voicemail and fax integration** — appears in the service-description table as an E3/E5 & Plan 2 row but is **listed-but-legacy**. Per [[exchange-online-plan-2]] (RESOLVED 2026-06-23), classic Exchange Online Unified Messaging is out of support since 2020-02-28; voicemail migrated to Cloud Voicemail, which is **not** tier-gated and requires no Plan 2 license; third-party PBX/SBC connections were discontinued and cloud fax is unsupported (partner solution required). The table row is a legacy artifact only. **Do NOT credit as a Plan 1 → Plan 2 user gain.**
- **Journaling.** The current Exchange Online service-description feature table lists Journaling in the all-plans row, not as a Plan-2-only differentiator (it shows **Yes** for Plan 1 too). The Plan-2 nuance is only that journaling to an *Exchange Online* mailbox is disallowed (Microsoft requires an external/on-prem or third-party archive target), so "journaling to a Microsoft 365 mailbox" is not a clean Plan-2 capability. [[exchange-online-plan-2]] flags this as a source nuance — not asserted as a gain here.

## Limits / threshold changes (exact values)

Limits are features (CLAUDE.md). Values from the Exchange Online limits service description via the plan files.

| Limit | Plan 1 | Plan 2 | Classification |
|---|---|---|---|
| User (primary) mailbox | 50 GB | **100 GB** | user-facing |
| Archive mailbox | 50 GB fixed (no auto-expand) | **1.5 TB auto-expanding** (initial 100 GB, grows incrementally to 1.5 TB once enabled) | both |
| Shared mailbox | 50 GB | **100 GB** (Plan 2 license required; 50 GB without) | admin-facing |
| Resource mailbox | 50 GB | **100 GB** (Plan 2 / E3 / E5 license required; 50 GB without) | admin-facing |
| Public folder mailbox | 50 GB | **100 GB** | admin-facing |
| Group mailbox | 50 GB | 50 GB (no change) | admin-facing |
| Capacity alerts (Warning / Prohibit Send / Prohibit Send-Receive) | 49 / 49.5 / 50 GB | **98 / 99 / 100 GB** | admin-facing |
| Recoverable Items — archive mailbox, on hold | 100 GB | **1.5 TB** (auto-expanding: initial 100 GB, grows to 1.5 TB) | admin-facing |
| Recoverable Items — primary mailbox, on hold | 100 GB | 100 GB (no change; 110 GB is the admin-raisable ceiling, not the default) | admin-facing |
| Recoverable Items — primary/archive, not on hold | 30 GB | 30 GB (no change) | admin-facing |

> The 100 GB primary-mailbox figure is **resolved** — the "50 GB" sometimes cited is an out-of-scope education (A1) archive figure, not the Plan 2 primary mailbox. See [[exchange-online-plan-2]] and docs/decisions/2026-06-19-exo-plan2-mailbox-and-information-barriers-tier.md.

Folder/structural and distribution-group limits (1,000,000 messages/folder, 3,000,000 Recoverable Items, 1,000 subfolders, 300 hierarchy depth, 100,000 public folders, 100,000 distribution-group members, etc.) are **identical** across Plan 1, Plan 2, and Kiosk — see [[exchange-online-plan-1]]. No delta.

## Capabilities LOST

None. Plan 2 is a superset of Plan 1 on every documented dimension; this is a clean upgrade.

## Not affected / boundary (define the upward edge)

These are **not** Plan-2 unlocks — the standalone Plan 2 SKU shows **No** for each; they belong to E3/E5-tier compliance entitlements, not Exchange Plan 2. Do not credit them to this delta:

- IRM using Azure Information Protection (email) — E3/E5 tier via AIP
- Microsoft Purview Advanced Message Encryption — E5, or M365 E3 + Compliance add-on
- Microsoft Purview Customer Key — E5
- Microsoft Defender for Office 365 (Plan 1/Plan 2) — not an Exchange Plan 2 feature
- Premium eDiscovery, Communication Compliance, Advanced Audit — E5 compliance family

Features available to **all** Exchange plans (anti-spam/anti-malware, MRM, S/MIME, eDiscovery content search, transport rules, BitLocker at-rest encryption, manual retention policies/labels/tags, Microsoft Purview Message Encryption (Basic), IRM via Windows Server AD RMS, role-based permissions, delegate access, Microsoft 365 Groups, all clients) are **not** differentiators — see [[exchange-online-plan-1]].

> Bundle attribution caveat: some compliance features (DLP, holds, archiving) also appear in **bundles** that carry only Plan 1-equivalent mailboxes but add separate compliance SKUs (e.g., Business Premium). Attribute those to the bundle, not to this Plan-tier delta. See [[bundle-level-features]].

## Citations

Derived from plan research; underlying Microsoft sources are cited there.

| Claim | Source | Accessed |
|---|---|---|
| Plan 2 storage: user 100 GB, archive 1.5 TB auto-expanding (initial 100 GB), shared/resource/public 100 GB, group 50 GB; capacity alerts 98/99/100 GB; shared/resource 50 GB without Plan 2 | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-06-19 |
| Plan 1 storage: user 50 GB, archive 50 GB fixed (no auto-expand), shared/resource/public/group 50 GB | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-05-28 |
| Recoverable Items archive-on-hold 1.5 TB (Plan 2) vs 100 GB (Plan 1); primary-on-hold 100 GB; auto-expanding footnote | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-folder-limits | 2026-06-19 |
| Feature table: Exchange Online Archiving included (Plan 2 Yes / Plan 1 No), In-Place & Litigation Hold (Plan 2 Yes), DLP (Plan 2 Yes), inactive mailboxes (Plan 2 Yes), UM/voicemail reporting & third-party voicemail/fax (E3/E5 & Plan 2 only); IRM via AIP / Advanced Message Encryption / Customer Key = No for Plan 2 | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-06-19 |
| Service plan EXCHANGE_S_ENTERPRISE = Exchange Online (Plan 2), GUID efb87545-963c-4e0d-99df-69c6916d9eb0 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Third-party voicemail/fax listed-but-legacy (Cloud Voicemail not tier-gated; SBC discontinued; cloud fax unsupported) | https://learn.microsoft.com/exchange/voice-mail-unified-messaging/voice-mail-unified-messaging | 2026-06-23 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
