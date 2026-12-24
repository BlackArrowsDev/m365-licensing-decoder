---
delta_type: plan
workload: Advanced compliance (Microsoft Purview E5)
from_key: none
from_sku: ""
to_key: e5-compliance
to_sku: ""        # multi-plan set, no single bundling SKU — see modeling note
direction: upgrade
source_plan_files:
  - research/plans/microsoft-365-e5-compliance.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Delta: (none) → Microsoft 365 E5 Compliance (Microsoft Purview)

**What this is:** the compliance-half diff where the lower bundle (Microsoft 365 E3 / Business Premium) carries **none** of the E5-tier Microsoft Purview capability set, and the higher bundle (Microsoft 365 E5, or the Microsoft Purview Suite add-on, formerly "Microsoft 365 E5 Compliance") adds the full set. Net-new compliance layer. Feature definitions are not restated — see [[microsoft-365-e5-compliance]].

> **Business Premium reachability (2026-06-24).** This compliance set is reachable from Business Premium without moving to E5, via the **Microsoft Purview Suite for Business Premium** / **Microsoft Defender + Purview Suite for Business Premium** add-on (Business Premium base required, ≤300 seats). The exact component composition of that add-on is **not yet enumerated** in this project — treat it as a known bridge, not a documented composition. So this gain is **not strictly E5-only**. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`.

> **`to_sku` modeling note.** E5 Compliance is **not a single SKU**. The licensing service-plan reference lists the capabilities as individual service plans (no single bundling plan), so `to_sku` is left `""`. The to_key `e5-compliance` rolls up the component service plans documented in [[microsoft-365-e5-compliance]]: `EQUIVIO_ANALYTICS`, `INSIDER_RISK` (+ companion `INSIDER_RISK_MANAGEMENT`), `MICROSOFT_COMMUNICATION_COMPLIANCE`, `COMMUNICATIONS_DLP`, `M365_ADVANCED_AUDITING`, `RECORDS_MANAGEMENT`, `LOCKBOX_ENTERPRISE`, `CUSTOMER_KEY`, `INFORMATION_BARRIERS`, `MICROSOFTENDPOINTDLP`, `PREMIUM_ENCRYPTION`, `PAM_ENTERPRISE`, `MIP_S_CLP2`, `ML_CLASSIFICATION`.

> **`from_key: none` modeling note.** The Business/E3 baseline lacks every capability in this set (confirmed against [[m365-e3]]: `SPE_E3` carries only IP **Standard** `MIP_S_CLP1`, baseline retention, base auditing, and baseline Purview Message Encryption — none of the E5-tier plans above). Per [[m365-e5]], all of these ship in `SPE_E5`. So `from_key: none` is correct — the workload is genuinely absent below E5, not merely a lower tier. A handful of capabilities are **deltas on top of an E3 baseline** (Advanced Message Encryption builds on baseline Message Encryption; Records Management builds on baseline retention; auto-labeling at scale builds on `MIP_S_CLP1` manual labeling); those baselines persist on both sides and are called out under "Not affected / boundary."

## Capabilities gained (none → E5 Compliance set)

| Capability | Classification |
|---|---|
| Premium eDiscovery (`EQUIVIO_ANALYTICS`) — custodian management, review sets, advanced indexing, OCR, conversation threading, decryption, analytics (near-dup, themes, relevance), external-data import | admin-facing |
| Insider Risk Management (`INSIDER_RISK`) — risky/inadvertent insider detection, triage, Adaptive Protection (dynamic risk → CA/DLP), escalation to Premium eDiscovery | admin-facing |
| Communication Compliance (`MICROSOFT_COMMUNICATION_COMPLIANCE`) — detect/act on non-compliant messages across Teams/Exchange/Viva Engage/connectors; investigators can remove messages | both |
| Communications DLP / DLP for Teams (`COMMUNICATIONS_DLP`) — DLP for Teams chat/channel messages; Teams DLP + Export Graph APIs | both |
| Audit (Premium) (`M365_ADVANCED_AUDITING`) — 1-year default retention, custom audit-log retention policies, intelligent insights, higher Management Activity API bandwidth | admin-facing |
| Records Management (`RECORDS_MANAGEMENT`) — declare records/regulatory records, file plan, event-based retention, disposition review, Priority cleanup | admin-facing |
| Customer Lockbox (`LOCKBOX_ENTERPRISE`) — customer approval workflow for Microsoft-engineer access to content | admin-facing |
| Customer Key (`CUSTOMER_KEY`) — customer-supplied root keys (Azure Key Vault) for at-rest encryption across EXO/Teams/SPO/OneDrive | admin-facing |
| Information Barriers (`INFORMATION_BARRIERS`) — restrict two-way comms/discovery between segments in Teams/SharePoint/OneDrive | both |
| Endpoint DLP (`MICROSOFTENDPOINTDLP`) — DLP detection/blocking of sensitive items on devices (USB, clipboard, print, cloud upload, etc.) | both |
| Advanced Message Encryption (`PREMIUM_ENCRYPTION`) — expiry, revocation, custom-branded secure portal for external encrypted mail | both |
| Privileged Access Management (`PAM_ENTERPRISE`) — task-level JIT elevation for Exchange Online admin operations | admin-facing |
| Auto-labeling at scale / IP Premium (`MIP_S_CLP2`) — service-side auto-labeling in EXO/SPO/OneDrive, auto/recommended client labeling, default library labels, classifier-based labels, meeting labels | admin-facing |
| ML-based / trainable classifiers (`ML_CLASSIFICATION`) — pre-trained + custom classifiers; auto-apply sensitivity/retention labels, drive DLP/auto-labeling | admin-facing |

## Limits / thresholds (exact values — load-bearing)

- **Premium eDiscovery:** single-file character extraction max **10 million**; single-file size max **150 MB**; embedded-item depth max **25**; OCR file-size max **24 MB**; advanced indexing throughput max **2 GB/hour**; review-set export max **5 million documents or 500 GB** (whichever smaller); review-set download (selected) **3 MB or 50 documents**; **1,000** items per review-set page; concurrent processes org **200** / per user **50**; concurrent tenant-wide processes org **50**; jobs/day org **1,000**; max process duration before cancel **7 days**; purge **100** items per location, **100,000** total locations per purge.
- **Audit (Premium):** **1-year (12-month) default retention** for Entra ID/Exchange/OneDrive/SharePoint records (non-modifiable default policy); **180 days** for all other activities; custom audit-log retention policies up to **50 per org**, configurable up to **10 years**; non-user-entity records fixed **1 year** (not configurable); Management Activity API baseline **2,000 requests/minute**, ~**2×** Standard bandwidth. **10-year retention** requires the **separate per-user "10-Year Audit Log Retention" add-on** (not in base E5; not retroactive). See conflict flag below.
- **Records Management:** retention duration per label integer days up to **36,525 days (100 years)**, or **Unlimited**.
- **Customer Key:** tenant must hold Customer Key licenses **≥ the greater of (users assigned Exchange licenses) or (users assigned Teams licenses)**; SharePoint counted separately (**≥ users assigned SharePoint licenses**); under-licensing → reversion to default service encryption on periodic Microsoft validation.
- **Privileged Access Management:** elevation requests valid/expire after **up to 24 hours**; requested access duration specified in hours; scope is Exchange Online.
- **Communication Compliance:** role-group permission propagation up to **30 minutes**.
- **Endpoint DLP supported platforms:** Windows 10, Windows 11, macOS (Catalina **10.15+**).

## Not affected / boundary (what is NOT part of this gain)

- **E3-level compliance baselines persist on both sides** — not part of this delta: baseline retention policies + retention label creation/publish; **base auditing** (Audit Standard, 180-day default since 2023-10-17); IP **Standard** manual/default sensitivity labeling (`MIP_S_CLP1`); baseline **Microsoft Purview Message Encryption** (the AME *expiry/revocation/branding* are the E5 add); DLP for SharePoint/OneDrive/Exchange (DLP for Teams *chat* is the E5 add).
- **10-year audit retention is NOT in base E5** — it is a separate per-user add-on SKU. Base E5 = 1-year default.
- **`MIP_S_CLP2` alone is insufficient** — requires `MIP_S_CLP1` co-assignment; the Standard plan is the E3 baseline.
- **PAM ≠ Entra PIM.** PAM (task-level, Exchange) is in this set and does **not** require Entra ID P2; Entra PIM (role-level) is the AIP/identity P2 story, documented elsewhere ([[microsoft-entra-id-p2]]).
- **Endpoint/email threat protection (MDE, MDO) are NOT compliance** — documented in the Defender deltas, not here. This delta is the *compliance* half of E3 → E5.
- **DLP for Teams channel scope is limited:** standard/private/shared channel messages are protected **only when scoped to Microsoft 365 groups**, not individual accounts or security/distribution groups.

## UNRESOLVED / flags

- **UNRESOLVED (carried, do not resolve): 10-year audit add-on SKU IDs.** The plan file carries an open correction on the 10-Year Audit Log Retention add-on identifiers — SKU `10_ALR_ADDON` (GUID `c2e41e49-e2a2-4c55-832a-cf13ffba1d6a`) / service plan `Auditing_10Year_Retention_Add_On` (GUID `7d16094b-4db8-41ff-a182-372a90a85407`), "corrected 2026-06-23" noting the earlier `M365_ADVANCED_AUDITING_10` does not exist in the service-plan reference. Carried as-is from [[microsoft-365-e5-compliance]]; not re-verified or resolved here. The add-on is out of scope of this `none--e5-compliance` gain regardless (base E5 = 1-year).
- **FLAG (carried from plan file): PAM licensing source.** The plan file flags that the Microsoft Purview service description did not surface an explicit PAM feature-availability table; the E5/A5/G5 entitlement is confirmed via the Microsoft 365 Education licensing page + service-plan reference, not a dedicated PAM licensing table. Carried as-is.

## Citations (from [[microsoft-365-e5-compliance]])

| Claim | Source | Accessed |
|---|---|---|
| Service-plan string IDs + GUIDs for all E5 Compliance plans; 10-Year Audit add-on SKU/plan IDs (carried flag) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-06-23 |
| Purview Suite = former "Microsoft 365 E5 Compliance"; per-user license rules; benefiting-user/owner/visitor rules | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description | 2026-06-19 |
| Premium eDiscovery feature set + limits | https://learn.microsoft.com/purview/edisc ; https://learn.microsoft.com/purview/edisc-ref-limits ; https://learn.microsoft.com/purview/edisc-permissions | 2026-06-19 |
| Insider Risk Management overview, regional gating, template prerequisites | https://learn.microsoft.com/purview/insider-risk-management-configure ; https://learn.microsoft.com/purview/insider-risk-management-plan | 2026-06-19 |
| Communication Compliance scope + per-user license + 30-min propagation | https://learn.microsoft.com/purview/communication-compliance-plan | 2026-06-19 |
| DLP for Teams licensing + channel protection scope | https://learn.microsoft.com/purview/dlp-microsoft-teams | 2026-06-19 |
| Audit (Premium) retention values, 10-year add-on, custom policies, API bandwidth | https://learn.microsoft.com/purview/audit-solutions-overview ; https://learn.microsoft.com/purview/audit-log-retention-policies ; https://learn.microsoft.com/purview/audit-get-started | 2026-06-19 |
| Records Management features + 36,525-day/Unlimited retention | https://learn.microsoft.com/purview/records-management ; https://learn.microsoft.com/purview/file-plan-manager | 2026-06-19 |
| Customer Lockbox scope + approvers | https://learn.microsoft.com/purview/customer-lockbox-requests | 2026-06-19 |
| Customer Key license-count rule + reversion | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-customer-key | 2026-06-19 |
| Information Barriers scope + assigned-segment licensing | https://learn.microsoft.com/purview/information-barriers | 2026-06-19 |
| Endpoint DLP platforms + licensing (not Office 365 E5) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-data-loss-prevention-endpoint-data-loss-protection-dlp | 2026-06-19 |
| Advanced Message Encryption features + Azure RMS requirement | https://learn.microsoft.com/purview/ome-advanced-message-encryption ; https://learn.microsoft.com/purview/ome-faq | 2026-06-19 |
| PAM task-level JIT + 24-hour validity (carried PAM-source flag) | https://learn.microsoft.com/purview/privileged-access-management ; https://learn.microsoft.com/microsoft-365/education/guide/0-start/all-license | 2026-06-19 |
| MIP_S_CLP2 auto-labeling at scale + CLP1 co-assignment requirement | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-sensitivity-labeling | 2026-06-19 |
| ML_CLASSIFICATION trainable classifiers + auto-apply retention via classifier requires E5 | https://learn.microsoft.com/purview/trainable-classifiers-learn-about | 2026-06-19 |

*Validated 2026-06-23 (maintainer sign-off). Derived from [[microsoft-365-e5-compliance]] (created 2026-06-19). Re-verify after 2026-12-23.*
