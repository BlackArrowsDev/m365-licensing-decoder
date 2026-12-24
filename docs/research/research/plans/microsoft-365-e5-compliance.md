# Microsoft 365 E5 Compliance (Microsoft Purview) — Consolidated Entitlements

**Consolidation note (2026-06-19 scoping decision).** This single file documents the family of E5-only compliance entitlements delivered through Microsoft Purview, rather than ~13 separate micro-SKU plan files. Each capability below is its own section with its own service-plan ID, classification, limits/retention values, prerequisites, and citation. These entitlements ship in **Microsoft 365 E5** (and Office 365 E5 / G5 / A5 where noted), in the standalone **Microsoft Purview Suite** add-on (formerly "Microsoft 365 E5 Compliance"), and in the granular **Microsoft 365 E5/F5/G5 Information Protection & Governance** and **Insider Risk Management** add-ons. **The Business/E3 baseline lacks every capability in this file** — they are the compliance half of the E3 → E5 (and Business Premium → E5) upgrade story.

**Type:** Family of component-level entitlements (canonical). Authoritative feature set wherever these service plans appear (Microsoft 365 E5, the Microsoft Purview Suite add-on, and the granular Purview add-ons).
**Classification reference:** [[feature-classification]] — almost entirely **admin-facing** (compliance/security admins configure policies). A few have user-felt effects (Communication Compliance message removal, Information Barriers blocking comms, Premium/Advanced Message Encryption secure portal) — classified **both** where the user directly experiences the result.

> **Scope notes — delta axes.**
> 1. **E3 / Business Premium baseline → E5 (compliance half).** None of these capabilities exist at E3 or Business Premium. They define the compliance portion of the E3→E5 and Business Premium→E5 upgrades. (Endpoint security and MDO are documented separately in the Defender files; these are the *compliance* additions.)
> 2. **Office 365 E5 vs. Microsoft 365 E5.** Several of these (Premium eDiscovery, Communication Compliance, Customer Lockbox, Customer Key, Advanced/Premium Encryption, Records Management, DLP for Teams) are also present in **Office 365 E5**. Endpoint DLP, Information Barriers, Insider Risk Management, Auto-labeling at scale (MIP_S_CLP2), and ML classification require the **Microsoft 365** suite (or the Purview/Information Protection & Governance add-ons), not Office 365 E5 alone — noted per section.
> 3. **Per-user license floors are the headline migration blocker.** Every user who *benefits* from a Purview policy/feature must hold a qualifying license; tenant-level activation does not license the users. See Prerequisites.

---

## Premium eDiscovery — admin-facing

**Exact Microsoft name:** Microsoft Purview eDiscovery (premium features) — service plan `EQUIVIO_ANALYTICS` (GUID `4de31727-a228-4ec3-a5bf-8e45b5ca48cc`). **Legacy/portal names:** "Office 365 Advanced eDiscovery", "eDiscovery (Premium)", "Advanced eDiscovery".

- **What it does.** Adds the premium eDiscovery feature set on top of standard eDiscovery (search/hold/export): custodian management, review sets, advanced indexing, OCR, conversation threading, decryption, review-set filtering/KQL queries, tagging, analytics (near-duplicate detection, themes, relevance), import of external (non-Microsoft 365) data into review sets, and support for cloud attachments + SharePoint versions.
- **Limits / thresholds (premium feature support):**
  - Maximum characters extracted from a single file: **10 million**.
  - Maximum size of a single file: **150 MB**.
  - Maximum embedded-item depth in a document: **25**.
  - Maximum file size processed by OCR: **24 MB**.
  - Maximum advanced indexing throughput: **2 GB/hour**.
  - Review-set export max: **5 million documents or 500 GB**, whichever is smaller.
  - Review-set download (selected docs, not export): **3 MB or 50 documents**.
  - Items displayed per page in a review set: **1,000**.
  - Concurrent processes (org): **200** (vs. 50 standard); per user: **50** (vs. 25). Concurrent tenant-wide processes (org): **50** (vs. 5). Jobs/day (org): **1,000** (vs. 500). Max process duration before cancel: **7 days**.
  - Purge: **100** items per location in Exchange/Teams (vs. 10 standard); **100,000** total locations per purge (vs. 50,000).
- **Classification:** admin-facing (legal/compliance/eDiscovery admins; reviewers added as case members do **not** need an E5 license).
- **Prerequisites:** Premium features must be enabled for the org (eDiscovery Administrator, Settings → eDiscovery → General). **Any user whose data is analyzed with premium features must hold Office 365 E5 / Microsoft 365 E5, or the Purview Suite / Microsoft 365 eDiscovery & Audit add-on (`EQUIVIO_ANALYTICS`).** Case members (admins/reviewers) using premium features do not need an E5 license. Premium-feature enablement is per-org and only affects *new* cases.
- **Citation:** see Citations table (eDiscovery feature availability, limits, permissions).

## Insider Risk Management — admin-facing

**Exact Microsoft name:** Microsoft Purview Insider Risk Management — service plan `INSIDER_RISK` (GUID `d587c7a3-bda9-4f99-8776-9bcf59c84f75`). A second plan `INSIDER_RISK_MANAGEMENT` (GUID `9d0c4ee5-e4a1-4625-ab39-d82b619b1a34`) also carries the friendly name "Insider Risk Management" and ships alongside it in M365 E5 / Purview Suite. **Legacy name:** "Microsoft 365 Insider Risk Management".

- **What it does.** Correlates Microsoft 365 and Microsoft Graph signals to detect, triage, investigate, and act on risky/malicious or inadvertent insider activity (IP theft, data leaks, security-policy violations, data theft by departing users, risky users). Built privacy-by-design (users pseudonymized by default; RBAC; audit logs). Cases can be escalated to Premium eDiscovery. Includes **Adaptive Protection** (dynamic risk levels that can feed Conditional Access and DLP).
- **Limits / thresholds:** No fixed numeric quota documented. Some indicators are gated behind the **pay-as-you-go billing model** (Usage center) rather than the per-user license; this is in addition to, not a replacement for, the E5/add-on requirement.
- **Classification:** admin-facing (risk analysts/investigators configure policies and review cases; users are passively monitored).
- **Prerequisites:**
  - Qualifying license: **Microsoft 365 E5/A5/G5**, Purview Suite/EDU/GOV/FLW, or **Microsoft 365 E5/A5/F5/G5 Insider Risk Management** add-on. Each monitored/benefiting user requires a license.
  - **Regional availability constraint (hard):** offered only in tenants hosted in geographic regions supported by Azure service dependencies — verify against the Azure dependency-availability list before scoping.
  - Policy-template prerequisites: *Data theft by departing users* and *Risky user* require a configured **Microsoft 365 HR connector**; *Data leaks* requires at least one **DLP policy**; *Security policy violation* requires **Microsoft Defender for Endpoint** integration.
- **Citation:** see Citations table.

## Communication Compliance — both (admin configures; user message can be removed)

**Exact Microsoft name:** Microsoft Purview Communication Compliance — service plan `MICROSOFT_COMMUNICATION_COMPLIANCE` (friendly "Microsoft Communications Compliance", GUID `41fcdd7d-4733-4863-9cf4-c65b83ce2df4`).

- **What it does.** Detects, captures, and acts on inappropriate or non-compliant messages (offensive/threatening/harassing language, sensitive-info oversharing, regulatory violations such as stock/capital manipulation) across **Microsoft Teams chats, Exchange Online email, Viva Engage conversations**, and third-party connectors (e.g., WhatsApp). Uses ML models + keyword matching; investigators can remediate (remove a Teams message, notify sender). Privacy-by-design: senders pseudonymized by default; RBAC; investigators opted in by admin.
- **Limits / thresholds:** None numeric. Role-group permission propagation can take **up to 30 minutes**. Reviewers must have Exchange Online mailboxes.
- **Classification:** **both** — admin/investigator configured, but a user directly experiences message removal or a conduct notification.
- **Prerequisites:** Each user **covered by** a Communication Compliance policy must hold **Microsoft 365 E5/A5/G5**, Purview Suite, **Microsoft 365 E5/A5/F5/G5 Insider Risk Management** add-on, Office 365 E5/A5/G5, or Office 365 E3 + the Advanced Compliance add-on. Reviewers must be in the *Communication Compliance Analysts* or *Investigators* role groups. **Microsoft 365 Copilot prompt/response analysis** requires Microsoft 365 E5 + Microsoft 365 Copilot (or Purview Suite + Copilot) — not available on the Insider Risk Management add-on or Office 365 E5.
- **Citation:** see Citations table.

### Communications DLP (Teams DLP + Teams DLP/Export Graph APIs) — both

**Exact Microsoft name:** Microsoft Communications DLP — service plan `COMMUNICATIONS_DLP` (GUID `6dc145d6-95dd-4191-b9c3-185575ee6f6b`).

- **What it does.** Enables **DLP for Microsoft Teams** chat and channel messages (block sharing of sensitive info in 1:1/group chats and channel messages), and gates the **Microsoft Graph APIs for Teams DLP and Teams Export** (near-real-time message listening, message export to third-party eDiscovery/archiving, DLP-action patch). Tenant-level: the "Microsoft Communications DLP" service must be selected in the Microsoft 365 admin center.
- **DLP-for-Teams protection scope (a real limit — note carefully):**
  - 1:1/group (1:n) chats: **protected** for individual accounts, security/distribution groups, and Microsoft 365 groups.
  - **Standard, private, and shared channel messages: NOT protected** when scoped to individual user accounts or security/distribution groups; **protected** only when scoped to **Microsoft 365 groups**.
  - DLP for SharePoint/OneDrive/Exchange (including files shared via Teams, which live in SharePoint/OneDrive) is in E3 already; **DLP for Teams chat itself requires E5**.
- **Classification:** **both** — admin configures the policy; senders are blocked from sharing in chat.
- **Prerequisites:** Each scoped sender requires Microsoft 365 E5/A5/G5, Purview Suite, Microsoft 365 E5/A5/F5/G5 Information Protection & Governance add-on, or Office 365 E5/A5/G5. Teams DLP/Export Graph API usage may incur seeded-capacity/consumption (per-message) fees.
- **Citation:** see Citations table.

## Advanced Audit / Audit (Premium) — admin-facing

**Exact Microsoft name:** Microsoft Purview Audit (Premium) — service plan `M365_ADVANCED_AUDITING` (friendly "Microsoft 365 Advanced Auditing", GUID `2f442157-a11c-46b9-ae5b-6e39ff4e5849`). **Legacy name:** "Microsoft 365 Advanced Audit".

- **What it does.** Builds on Audit (Standard) with longer retention, audit-log retention policies, intelligent insights (high-value events), and higher Office 365 Management Activity API bandwidth.
- **Limits / retention values (load-bearing):**
  - **Default 1-year (12-month) retention** of Microsoft Entra ID, Exchange, OneDrive, and SharePoint audit records, via a non-modifiable default policy keyed on the `Workload` property (AzureActiveDirectory, Exchange, OneDrive, SharePoint).
  - Audit records for **all other activities: 180 days** by default (Standard default also moved from 90 → 180 days on 2023-10-17; pre-2023-10-17 Standard logs retained 90 days).
  - **10-year retention** is available **only with an additional per-user "10-Year Audit Log Retention" add-on license** — SKU `10_ALR_ADDON` (GUID `c2e41e49-e2a2-4c55-832a-cf13ffba1d6a`), service plan `Auditing_10Year_Retention_Add_On` (GUID `7d16094b-4db8-41ff-a182-372a90a85407`); **corrected 2026-06-23** (the earlier `M365_ADVANCED_AUDITING_10` does not exist in the service-plan reference; `M365_ADVANCED_AUDITING` is the separate base Advanced Auditing plan in E5, not the 10-year add-on). Not included in base E5. Not retroactive — only applies to records generated after the 10-year policy is created.
  - Custom audit-log retention policies: up to **50 per org**; retention configurable up to **10 years**; custom policies override the default; priority levels resolve conflicts.
  - **Intelligent insights** events: e.g., `MailItemsAccessed`, `SendOnBehalf`, `SearchQueryInitiated` (mail accessed/read; what a user searched in Exchange/SharePoint).
  - Office 365 Management Activity API: baseline **2,000 requests/minute**, scaling by seat count/subscription; Audit (Premium) gets roughly **2× the bandwidth** of Audit (Standard).
  - Non-user-entity records (service principal, system, application activities) are retained a fixed **1 year** — not configurable, custom policies don't apply.
- **Classification:** admin-facing (compliance/security/SOC). User benefit is passive (their activity is retained longer).
- **Prerequisites:** Default 1-year retention and intelligent insights apply **only to users assigned a qualifying license** (Office 365 / Microsoft 365 E5, Purview Suite, or E5 eDiscovery & Audit add-on). Non-E5/guest users → 180-day retention. The **Microsoft 365 Advanced Auditing** service plan must be enabled per user (logging begins within 24 hours). 10-year retention requires the separate add-on per user. *Organization Configuration* role needed to create retention policies.
- **Citation:** see Citations table.

## Records Management — admin-facing

**Exact Microsoft name:** Microsoft Purview Records Management — service plan `RECORDS_MANAGEMENT` (GUID `65cc641f-cccd-4643-97e0-a17e3045e541`).

- **What it does.** Manages high-value regulatory/legal/business records: declare items as records (or regulatory records) via retention labels; **file plan** (interactive or bulk import/export of retention labels with file-plan descriptors); event-based retention; disposition review and proof of disposition; export of disposed-item info; **Priority cleanup** (labels that bypass existing retention/eDiscovery holds).
- **Limits / thresholds:**
  - Retention duration per label: integer days up to **36,525 days (100 years)**, or **Unlimited**.
  - Retention actions: Delete / Keep / KeepAndDelete.
  - Records declaration: items marked as a record can't be deleted; regulatory records are immutable.
- **Classification:** admin-facing (records managers / retention managers).
- **Prerequisites:** Distinguish from *baseline* retention (retention policies + retention label creation/publish are available at E3/Business Premium). **Records Management-specific actions require E5-tier licensing:** marking items as a record/regulatory record, event-based retention start, disposition review at end of retention, auto-relabel after retention, and **file-plan import/export** all require **Microsoft 365 E5/A5/G5**, Purview Suite, **Microsoft 365 E5/A5/F5/G5 Information Protection & Governance** add-on, or Office 365 E5/A5/G5. Auto-applying labels via trainable classifier requires E5 (see ML classification + auto-labeling sections). Per benefiting user/site-owner/group-owner; visitors/view-only don't need a license. File-plan access needs Retention Manager / View-only Retention Manager role.
- **Citation:** see Citations table.

## Customer Lockbox — admin-facing

**Exact Microsoft name:** Microsoft Purview Customer Lockbox — service plan `LOCKBOX_ENTERPRISE` (GUID `9f431833-0334-42de-a7dc-70aa40db46db`).

- **What it does.** Inserts the customer into the approval workflow for the rare cases where a Microsoft engineer must access customer content to resolve a support issue. Microsoft cannot access content for a service operation without explicit customer approval; access is time-bound and logged. Helps demonstrate explicit-authorization controls for HIPAA/FedRAMP.
- **Scope / limits:** Applies to **Exchange Online, SharePoint Online, OneDrive for Business, Teams, and Windows 365**. **Not** triggered by: "break glass" emergency/outage scenarios, inadvertent exposure during platform troubleshooting, external legal demands for data, or manual review of Copilot AI features (Lockbox stays enabled for in-scope data otherwise). Requests are time-limited; Lockbox revokes access after the elevation window.
- **Classification:** admin-facing (Global Admins / Customer Lockbox access approvers approve or deny).
- **Prerequisites:** Included in **Microsoft 365 or Office 365 E5/A5/G5**; or via Purview Suite / **Microsoft 365 E5/A5/F5/G5 Insider Risk Management** add-on. Admin turns it on in the Microsoft 365 admin center. Approvers = Global Administrators or the Customer Lockbox access-approver role. (Tenant-to-tenant migration is unsupported while Lockbox is enabled — applies to the Power Platform variant; note for migration scenarios.)
- **Citation:** see Citations table.

## Customer Key — admin-facing

**Exact Microsoft name:** Microsoft Purview Customer Key — service plan `CUSTOMER_KEY` (GUID `6db1f1db-2b46-403f-be40-e39395f08dbb`).

- **What it does.** Lets the organization supply and control its own root encryption keys (via Azure Key Vault) to add a layer of data-at-rest encryption across multiple Microsoft 365 workloads (Exchange, Teams, SharePoint/OneDrive). Revoking/deleting the key in Key Vault revokes access to the encrypted data.
- **Limits / licensing-count rules (load-bearing):**
  - **Multi-workload:** the tenant must hold **at least as many Customer Key licenses as the greater of (users assigned Exchange licenses) or (users assigned Teams licenses)**. SharePoint is **not** counted here (licensed separately).
  - **Exchange:** each mailbox must hold a persistent eligible license to receive a data-encryption policy; otherwise encryption reverts to default service encryption.
  - **SharePoint:** Customer Key licenses assigned must be **≥ number of users assigned SharePoint licenses**.
  - Microsoft periodically validates license counts; insufficient licenses → reversion to default service encryption.
- **Classification:** admin-facing.
- **Prerequisites:** **Microsoft 365 E5/A5/G5**, Purview Suite, **Microsoft 365 E5/A5/F5/G5 Information Protection & Governance** add-on, or **Office 365 E5/A5/G5**. Requires Azure Key Vault setup with the documented key/DEP configuration.
- **Citation:** see Citations table.

## Information Barriers — both (admin configures; user blocked from communicating)

**Exact Microsoft name:** Microsoft Purview Information Barriers — service plan `INFORMATION_BARRIERS` (GUID `c4801e8a-cb58-4c35-aca6-f2dcc106f287`).

- **What it does.** Policies that restrict two-way communication/collaboration between defined user segments in **Microsoft Teams, SharePoint, and OneDrive** (e.g., separate departments handling conflicting information). Also prevents lookups/discovery — a blocked user won't appear in the people picker.
- **Limits / thresholds:** None numeric. Users in segments under "Assigned Segments" in an IB policy (Block or Allow) require licenses.
- **Classification:** **both** — admin defines segments/policies; users directly experience the inability to communicate or find blocked users.
- **Prerequisites:** Each user in an assigned segment requires **Microsoft 365 E5/A5/G5**, Purview Suite, or **Microsoft 365 E5/A5/F5/G5 Insider Risk Management** add-on. **Tier resolved 2026-06-19 — IB is E5-class commercially and is a genuine E3→E5 gain.** The `INFORMATION_BARRIERS` service plan appearing in education A1/A3 SKUs is an education-specific bundling anomaly (Education is out of scope); it does NOT make IB an E3 commercial inclusion. See docs/decisions/2026-06-19-exo-plan2-mailbox-and-information-barriers-tier.md.
- **Citation:** see Citations table.

## Endpoint DLP — both (admin configures; user blocked from risky actions on device)

**Exact Microsoft name:** Microsoft Purview Endpoint Data Loss Prevention — service plan `MICROSOFTENDPOINTDLP` (friendly "Microsoft Endpoint DLP", GUID `64bfac92-2b17-4482-b5e5-a0304429de3e`).

- **What it does.** Extends DLP activity detection/protection to sensitive items physically stored on devices: monitors and can block/audit actions such as copy to USB/clipboard/network share, print, upload to cloud/unmanaged apps, paste to browser, etc.
- **Limits / supported platforms:** **Windows 10, Windows 11, and macOS (Catalina 10.15+)**. Policies are evaluated when a scoped user logs onto an **onboarded** device.
- **Classification:** **both** — admin configures; user is blocked/warned at the endpoint.
- **Prerequisites:** **Microsoft 365 E5/A5/G5**, Purview Suite, or **Microsoft 365 E5/A5/F5/G5 Information Protection & Governance** add-on. **Not** available with Office 365 E5 alone (requires the Microsoft 365 suite or IP&G add-on). Devices must be onboarded to Purview/Defender endpoint management.
- **Citation:** see Citations table.

## Premium Encryption in Office 365 (Advanced Message Encryption) — both

**Exact Microsoft name:** Premium Encryption in Office 365 — service plan `PREMIUM_ENCRYPTION` (GUID `617b097b-4b93-4ede-83de-5f075bb5fb2f`). This plan underpins **Microsoft Purview Advanced Message Encryption (AME)**.

- **What it does.** Extends Microsoft Purview Message Encryption with flexible controls over external recipients: automatic encryption policies (detect PII/financial/health IDs or keywords via mail-flow rules), **custom-branded** encrypted-message portal/templates, **expiration dates** on encrypted mail, and **revocation** of access at any time. External recipients access via a secure web portal with access logging. Revocation/expiration apply only to messages sent to **external** recipients.
- **Limits / thresholds:** None numeric; multiple branding/policy templates supported. Configured in the Exchange admin center under Mail flow → Rules (applies to all tenant users by default).
- **Classification:** **both** — admin defines policies/branding; senders gain control and external recipients experience the secure-portal/expiry/revocation behavior. (Baseline Microsoft Purview Message Encryption itself is available at E3/Business Premium; **Advanced** Message Encryption — expiry/revocation/branding — is the E5 add.)
- **Prerequisites:** **Microsoft 365 E5/A5/G5**, Purview Suite, **Microsoft 365 E5/A5/F5/G5 Information Protection & Governance** add-on, or **Office 365 E5/A5/G5**. Requires Azure Rights Management (Microsoft Purview Information Protection); orgs on on-prem AD RMS must migrate to Azure RMS first. Each benefiting user needs a license.
- **Citation:** see Citations table.

## Privileged Access Management (PAM) — admin-facing

**Exact Microsoft name:** Microsoft Purview Privileged Access Management — service plan `PAM_ENTERPRISE` (GUID `b1188c4c-1b36-4018-b48b-ee07604f6feb`).

- **What it does.** Just-in-time, **task-level** access control for privileged admin operations in **Exchange Online**: zero standing privileges; users request time-bound elevation through a scoped approval workflow. Distinct from Entra **PIM** (which is role-level and identity-based, requires Entra ID P2) — PAM applies at the *task* level and complements PIM.
- **Limits / thresholds:** Elevation requests are valid for **up to 24 hours** after submission; unactioned requests **expire after 24 hours**. Requested access duration is specified in hours (any number). Scope is Exchange.
- **Classification:** admin-facing.
- **Prerequisites:** **Microsoft 365 E5/A5/G5**, Purview Suite, or the **Microsoft 365 E5/A5/F5/G5 Insider Risk Management** add-on (per Microsoft 365 Education licensing tables; PAM is in the Purview "Insider Risk Management" capability group). Requires creating an approvers group, enabling privileged access, and creating an access policy. [FLAGGED — see report: the Purview service description article did not surface an explicit PAM feature-availability table in the chunks retrieved; the E5/A5/G5 entitlement is confirmed via the Microsoft 365 Education licensing page and the service-plan reference, not a dedicated PAM licensing table.]
- **Citation:** see Citations table.

## Information Protection for Office 365 - Premium (auto-labeling at scale) — admin-facing

**Exact Microsoft name:** Information Protection for Office 365 - Premium — service plan `MIP_S_CLP2` (GUID `efb0351d-3b08-4503-993d-383af8de41e3`). Pairs with the Standard plan `MIP_S_CLP1` (Information Protection for Office 365 - Standard).

- **What it does.** Unlocks **automatic sensitivity labeling at scale** beyond the manual/default labeling available at E3 (MIP_S_CLP1):
  - **Automatic (service-side) sensitivity labeling in Exchange, SharePoint, and OneDrive** (auto-labeling policies).
  - **Automatic client-side labeling in Microsoft 365 Apps** (recommended + automatic, vs. manual at Standard).
  - **Default sensitivity labels for SharePoint document libraries**.
  - **Sensitivity labels based on advanced classifiers** (trainable classifiers — see ML classification below — EDM, named entities, contextual).
  - **Sensitivity labels for meetings/calendar items**; monitor/report on label usage (Content & Activity Explorer interfaces require E5).
- **Limits / thresholds:** None numeric beyond auto-labeling policy scopes.
- **Classification:** admin-facing (information-protection admins configure auto-labeling). Users see labels applied automatically.
- **Prerequisites:** **A Standard/Plan 1 license (`MIP_S_CLP1`) must also be assigned** to the same user for sensitivity labeling to work — assigning the Premium plan alone is insufficient (analogous to the AIP P1+P2 pairing). Qualifying suite: **Microsoft 365 E5/A5/G5**, Purview Suite, **Microsoft 365 E5/A5/F5/G5 Information Protection & Governance** add-on; some auto-labeling (service-side in EXO/SPO/OneDrive) is also in **Office 365 E5/A5/G5**.
- **Citation:** see Citations table.

## ML-based classification (trainable classifiers) — admin-facing

**Exact Microsoft name:** Microsoft ML-based classification — service plan `ML_CLASSIFICATION` (GUID `d2d51368-76c9-4317-ada2-a12c004c432f`).

- **What it does.** Enables **trainable classifiers** — AI models that recognize content types by example/meaning/context rather than keywords/regex. Pre-trained classifiers ship (e.g., harassment, profanity, threat, resumes, source code), and orgs can create custom classifiers from labeled samples. Once trained, classifiers can auto-apply **sensitivity labels**, auto-apply **retention labels**, and drive **DLP** and **auto-labeling** policies.
- **Limits / thresholds:** None numeric in the licensing sources. (Custom classifier training requires a corpus of sample items per Microsoft training guidance — value not fixed in licensing docs.)
- **Classification:** admin-facing.
- **Prerequisites:** **Microsoft 365 E5/A5/G5**, Purview Suite, or **Microsoft 365 E5/A5/F5/G5 Information Protection & Governance** add-on. Auto-applying retention labels via trainable classifier specifically requires these E5-tier licenses. Works in concert with `MIP_S_CLP2` (sensitivity-label auto-application) and Records Management (retention auto-application).
- **Citation:** see Citations table.

---

## Prerequisites / migration blockers (cross-cutting)

- **Per-user license floor is the universal blocker.** For every Purview capability above, *each user who benefits from the policy/feature* must hold a qualifying license (E5, Purview Suite, or the relevant granular add-on). Tenant-level activation does **not** license the users — running a policy over unlicensed users is a compliance violation. Site/group **owners and members** in shared locations (SharePoint sites, M365 groups, Teams channels) need licenses; **visitors/view-only** users do not. Shared/resource mailboxes need a license for some features (e.g., Audit Premium retention); inactive mailboxes do not.
- **Office 365 E5 ≠ Microsoft 365 E5 for several plans.** Endpoint DLP, Information Barriers, Insider Risk Management, auto-labeling at scale (MIP_S_CLP2), and ML classification require the **Microsoft 365** suite or the granular **Information Protection & Governance** / **Insider Risk Management** add-ons — they are not in Office 365 E5 alone. Premium eDiscovery, Communication Compliance, Customer Lockbox, Customer Key, Advanced/Premium Message Encryption, Records Management, and DLP for Teams *are* also in Office 365 E5.
- **10-year audit retention requires a separate per-user add-on** beyond base E5 Audit (Premium). Base E5 = 1-year default.
- **MIP_S_CLP2 requires MIP_S_CLP1 co-assignment** on the same user.
- **Insider Risk Management is regionally gated** by Azure service-dependency availability — confirm tenant region before scoping.
- **Purview Suite add-on for Business Premium is capped at 300 seats** (Business family seat ceiling) and requires a Business Premium base.
- **Adjacent identity prerequisites (documented in identity files, noted here for derivation):** PAM is task-level and does *not* require Entra ID P2 (that is Entra **PIM**, see [[microsoft-entra-id-p1]] "not included"); the Insider Risk *Conditional Access* condition (Adaptive Protection → CA) requires **Entra ID P2**.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Service-plan string IDs + GUIDs (corrected/extended 2026-06-23): EQUIVIO_ANALYTICS (4de31727…), INSIDER_RISK (d587c7a3…) & INSIDER_RISK_MANAGEMENT (9d0c4ee5…), MICROSOFT_COMMUNICATION_COMPLIANCE (a413a9ff…, "Microsoft 365 Communication Compliance") & companion COMMUNICATIONS_COMPLIANCE (41fcdd7d…, "Microsoft Communications Compliance"), COMMUNICATIONS_DLP (6dc145d6…), M365_ADVANCED_AUDITING (2f442157…, base Advanced Auditing in E5), RECORDS_MANAGEMENT (65cc641f…), LOCKBOX_ENTERPRISE (9f431833…), CUSTOMER_KEY (6db1f1db…), INFORMATION_BARRIERS (c4801e8a…), MICROSOFTENDPOINTDLP (64bfac92…), PREMIUM_ENCRYPTION (617b097b…), PAM_ENTERPRISE (b1188c4c…), MIP_S_CLP2 (efb0351d…), MIP_S_CLP1 (5136a095…), ML_CLASSIFICATION (d2d51368…); separate 10-Year Audit Log Retention add-on = SKU 10_ALR_ADDON (c2e41e49-e2a2-4c55-832a-cf13ffba1d6a) / service plan Auditing_10Year_Retention_Add_On (7d16094b-4db8-41ff-a182-372a90a85407) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-06-23 |
| Purview Suite = former "Microsoft 365 E5 Compliance"; per-user license rules; which users benefit/need a license; shared/resource/inactive mailbox rules | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description | 2026-06-19 |
| Premium eDiscovery feature set, premium feature-availability table, premium-features enablement (org/new cases), reviewers don't need E5 | https://learn.microsoft.com/purview/edisc | 2026-06-19 |
| eDiscovery premium limits (10M chars, 150 MB file, depth 25, 24 MB OCR, 2 GB/hr indexing, 5M docs/500 GB export, 3 MB/50 doc download, 1,000/page, process/purge limits) | https://learn.microsoft.com/purview/edisc-ref-limits | 2026-06-19 |
| eDiscovery premium per-user E5 requirement for analyzed users; case members exempt | https://learn.microsoft.com/purview/edisc-permissions | 2026-06-19 |
| Insider Risk Management overview, privacy-by-design, escalation to eDiscovery; subscriptions/licensing; regional Azure-dependency constraint; HR connector / DLP / MDE template prerequisites; pay-as-you-go indicators | https://learn.microsoft.com/purview/insider-risk-management-configure ; https://learn.microsoft.com/purview/insider-risk-management-plan | 2026-06-19 |
| Communication Compliance scope (Teams/Exchange/Viva Engage/WhatsApp/Copilot), ML+keyword, remediation; feature-availability table (Copilot analysis needs E5+Copilot); per-user license requirement; reviewer mailbox/role requirements; 30-min role propagation | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-communications-compliance ; https://learn.microsoft.com/purview/communication-compliance-plan | 2026-06-19 |
| DLP for Teams licensing (E5 for chat); Communications DLP service selection; Teams DLP protection scope table (channels protected only for M365 groups); Teams DLP/Export Graph APIs + seeded capacity/consumption fees | https://learn.microsoft.com/purview/dlp-microsoft-teams ; https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-data-loss-prevention-dlp-for-teams | 2026-06-19 |
| Audit (Premium): 1-year default retention (Entra/Exchange/OneDrive/SharePoint); 180-day for other workloads; 10-year via add-on (not retroactive); ≤50 retention policies; up to 10-year custom; intelligent insights events; API 2,000 req/min baseline + ~2× bandwidth; non-user records fixed 1 year; per-user E5 + service-plan enablement; Standard 90→180 day change | https://learn.microsoft.com/purview/audit-solutions-overview ; https://learn.microsoft.com/purview/audit-log-retention-policies ; https://learn.microsoft.com/purview/audit-get-started | 2026-06-19 |
| Records Management: declare records, file plan, event-based retention, disposition, Priority cleanup; E5-specific actions vs. baseline retention; retention duration up to 36,525 days/Unlimited; file-plan roles | https://learn.microsoft.com/purview/records-management ; https://learn.microsoft.com/purview/file-plan-manager ; https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-data-lifecycle-&-records-management | 2026-06-19 |
| Customer Lockbox: approval workflow; scope (EXO/SPO/OneDrive/Teams/Windows 365); exclusions (break-glass, inadvertent, legal demands, Copilot manual review); E5/G5 inclusion + add-ons; approvers | https://learn.microsoft.com/purview/customer-lockbox-requests ; https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-customer-lockbox | 2026-06-19 |
| Customer Key: own keys/Azure Key Vault; multi-workload license-count rule (greater of Exchange/Teams; SharePoint separate & ≥ SharePoint-licensed users); reversion to default if under-licensed; plan availability (E5/G5 + Office 365 E5) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-customer-key | 2026-06-19 |
| Information Barriers: restrict two-way comms in Teams/SharePoint/OneDrive; prevents lookups/people-picker; assigned-segment users need licenses | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-ediscovery ; https://learn.microsoft.com/purview/information-barriers | 2026-06-19 |
| Endpoint DLP: extends DLP to Windows 10/11 + macOS 10.15+; evaluated on login to onboarded device; feature-availability table (M365 E5/Purview/IP&G — not Office 365 E5) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-data-loss-prevention-endpoint-data-loss-protection-dlp | 2026-06-19 |
| Advanced Message Encryption (Premium Encryption): auto policies, custom branding, expiration, revocation, secure portal, external-only; mail-flow rules; feature-availability (E5/G5 + Office 365 E5); requires Azure RMS / migrate AD RMS | https://learn.microsoft.com/purview/ome-advanced-message-encryption ; https://learn.microsoft.com/purview/ome-faq ; https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-advanced-message-encryption | 2026-06-19 |
| Privileged Access Management: task-level JIT for Exchange; 24-hour request validity/expiry; distinct from Entra PIM (role-level, P2); config steps; E5/A5/G5 entitlement (Education licensing tables, Insider Risk capability group) | https://learn.microsoft.com/purview/privileged-access-management ; https://learn.microsoft.com/purview/privileged-access-management-configuration ; https://learn.microsoft.com/microsoft-365/education/guide/0-start/all-license | 2026-06-19 |
| MIP_S_CLP2 auto-labeling at scale: auto labels in EXO/SPO/OneDrive, M365 Apps auto/recommended, default library labels, advanced-classifier labels, meeting labels; CLP1 must be co-assigned; E5/Office 365 E5 split | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-sensitivity-labeling ; https://learn.microsoft.com/compliance/anz/pspf-prerequisites | 2026-06-19 |
| ML_CLASSIFICATION trainable classifiers: pre-trained + custom; auto-apply sensitivity/retention labels + DLP; E5/Purview/IP&G; auto-apply retention label via trainable classifier requires E5 | https://learn.microsoft.com/purview/trainable-classifiers-learn-about ; https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-data-lifecycle-&-records-management | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
