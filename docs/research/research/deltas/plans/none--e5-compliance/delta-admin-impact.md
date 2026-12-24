---
delta_type: plan
workload: Advanced compliance (Microsoft Purview E5)
from_key: none
from_sku: ""
to_key: e5-compliance
to_sku: ""        # multi-plan set, no single bundling SKU
direction: upgrade
source_plan_files:
  - research/plans/microsoft-365-e5-compliance.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Admin impact: (none) → Microsoft 365 E5 Compliance (Microsoft Purview)

Feature definitions are not restated — see [[microsoft-365-e5-compliance]]. This set is almost entirely admin/compliance-facing configuration work.

## Prerequisites / migration blockers (resolve FIRST)

1. **Per-user license floor is the universal blocker.** Every user who *benefits from* a Purview policy/feature must hold a qualifying license (Microsoft 365 E5/A5/G5, the Purview Suite add-on, or the relevant granular Information Protection & Governance / Insider Risk Management add-on). Tenant-level activation does **not** license the users — running a policy over unlicensed users is a compliance violation. Site/group **owners and members** in shared locations need licenses; **visitors/view-only** users do not.
2. **Information Barriers — assigned-segment users must be licensed.** Every user in a segment under "Assigned Segments" of an IB policy (Block or Allow) requires Microsoft 365 E5/A5/G5, Purview Suite, or the M365 E5/A5/F5/G5 Insider Risk Management add-on. Enabling IB without licensing the segmented users is a compliance violation.
3. **Customer Key — multi-workload license-count rule + reversion blocker.** The tenant must hold Customer Key licenses **≥ the greater of (Exchange-licensed users) or (Teams-licensed users)**, and (SharePoint separately) **≥ SharePoint-licensed users**. Microsoft periodically validates counts; **insufficient licenses → encryption reverts to default service encryption**. Each Exchange mailbox must hold a persistent eligible license to keep its data-encryption policy. Requires Azure Key Vault key/DEP configuration.
4. **Advanced Message Encryption requires Azure Rights Management.** AME requires Azure RMS (Microsoft Purview Information Protection) be enabled; orgs on on-prem AD RMS must **migrate to Azure RMS first**. Each benefiting user needs a license.
5. **Auto-labeling at scale requires CLP1 co-assignment.** `MIP_S_CLP2` (IP Premium) is insufficient alone — the same user must also be assigned `MIP_S_CLP1` (IP Standard) for sensitivity labeling to work (analogous to AIP P1+P2 pairing).
6. **Auto-applying retention/sensitivity labels via trainable classifier requires E5-tier licensing** (`ML_CLASSIFICATION` + the relevant Records Management / `MIP_S_CLP2` plan).
7. **Insider Risk Management is regionally gated (hard).** Offered only in tenants hosted in regions supported by the underlying Azure service dependencies — verify tenant region against the Azure dependency-availability list before scoping. Template prerequisites: *Data theft by departing users* and *Risky user* need a configured Microsoft 365 HR connector; *Data leaks* needs ≥1 DLP policy; *Security policy violation* needs Microsoft Defender for Endpoint integration.
8. **Office 365 E5 ≠ Microsoft 365 E5 for several plans.** Endpoint DLP, Information Barriers, Insider Risk Management, auto-labeling at scale (`MIP_S_CLP2`), and ML classification require the **Microsoft 365** suite or the granular add-ons — they are not in Office 365 E5 alone. (This `none--e5-compliance` delta targets Microsoft 365 E5, where all are present; flagged for any Office 365 E5 derivation.)
9. **Purview Suite add-on on Business Premium is capped at 300 seats** (Business family ceiling) and requires a Business Premium base — relevant if the lower bundle is Business Premium rather than E3.
10. **10-year audit retention requires a separate per-user add-on** beyond base E5 Audit (Premium). Base E5 = 1-year default. Not retroactive.

## Reports to run before the transition

- **License inventory vs. policy scope** — confirm every benefiting/segmented/monitored user (and shared/resource mailboxes where required, e.g., Audit Premium) will hold a qualifying license before enabling policies.
- **Customer Key license count** — count Exchange-, Teams-, and SharePoint-licensed users to confirm the ≥-greater-of rule will be satisfied (avoid reversion).
- **Azure RMS / AD RMS state** — confirm Azure Rights Management is active (or plan AD RMS → Azure RMS migration) before AME.
- **Tenant region check** — confirm Insider Risk Management Azure-dependency availability for the tenant region.
- **Existing retention / DLP / labeling baseline** — inventory E3-level retention policies, DLP for SPO/OneDrive/Exchange, and `MIP_S_CLP1` manual labels to know what the E5 capabilities build on.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Premium eDiscovery | Enable premium features for the org (eDiscovery Administrator → Settings → eDiscovery → General); applies only to **new** cases. | https://learn.microsoft.com/purview/edisc |
| Insider Risk Management | Configure HR connector / DLP policy / MDE integration per chosen templates; set up RBAC role groups; confirm pay-as-you-go billing for gated indicators. | https://learn.microsoft.com/purview/insider-risk-management-configure |
| Communication Compliance | Add reviewers to Communication Compliance Analysts/Investigators role groups (Exchange mailboxes required); allow up to 30 min for role propagation; create policies. | https://learn.microsoft.com/purview/communication-compliance-plan |
| DLP for Teams | Select "Microsoft Communications DLP" service in the Microsoft 365 admin center; create Teams DLP policies (channels protected only when scoped to M365 groups). | https://learn.microsoft.com/purview/dlp-microsoft-teams |
| Audit (Premium) | Enable the Advanced Auditing service plan per user (logging begins within 24 h); create custom audit-log retention policies (≤50, up to 10 yr). Org Configuration role required. | https://learn.microsoft.com/purview/audit-log-retention-policies |
| Records Management | Assign Retention Manager / View-only Retention Manager role; build file plan; configure event-based retention, disposition review, Priority cleanup. | https://learn.microsoft.com/purview/records-management |
| Customer Lockbox | Turn on in the Microsoft 365 admin center; designate approvers (Global Admins or Customer Lockbox access-approver role). | https://learn.microsoft.com/purview/customer-lockbox-requests |
| Customer Key | Configure Azure Key Vault key + DEP; verify license counts satisfy the multi-workload rule. | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-customer-key |
| Information Barriers | Define segments and IB policies (Block/Allow); confirm all assigned-segment users are licensed. | https://learn.microsoft.com/purview/information-barriers |
| Endpoint DLP | Onboard Windows 10/11 + macOS 10.15+ devices to Purview/Defender endpoint management; create endpoint DLP policies. | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-data-loss-prevention-endpoint-data-loss-protection-dlp |
| Advanced Message Encryption | Confirm Azure RMS; create mail-flow (transport) rules in the Exchange admin center; configure branding templates, expiry, revocation. | https://learn.microsoft.com/purview/ome-advanced-message-encryption |
| Privileged Access Management | Create approvers group, enable privileged access, create an access policy (Exchange task scope; 24-h request validity). | https://learn.microsoft.com/purview/privileged-access-management-configuration |
| Auto-labeling at scale | Co-assign `MIP_S_CLP1` + `MIP_S_CLP2`; create auto-labeling policies (service-side EXO/SPO/OneDrive), default library labels, classifier-based labels. | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-purview-service-description#microsoft-purview-information-protection-sensitivity-labeling |
| Trainable classifiers | Use pre-trained classifiers or train custom ones; wire to sensitivity/retention auto-labeling and DLP. | https://learn.microsoft.com/purview/trainable-classifiers-learn-about |

## Downgrade note (loss direction — E5 → E3 / Business Premium)

Dropping below E5 (and not re-sourcing via Purview Suite / granular add-ons) **removes the entire set**. What breaks or locks:

- **Customer Key — reverts to default service encryption** on Microsoft's periodic license validation once the tenant falls under the count rule. Data remains accessible but customer-key control is lost.
- **Information Barriers policies stop enforcing** once assigned-segment users are unlicensed (compliance violation if left running) — segmented users regain ability to communicate/discover each other.
- **Records Management / retention beyond baseline:** E5-specific actions stop — declaring records/regulatory records, event-based retention, disposition review, auto-relabel, file-plan import/export. Baseline retention policies/labels (E3 level) persist; items already declared as records remain immutable.
- **Audit retention drops to the Standard 180-day default**; the 1-year default for Entra/Exchange/OneDrive/SharePoint and intelligent insights stop for non-E5 users. 10-year add-on retention (if held) is separate.
- **Endpoint DLP, DLP for Teams chat, Communication Compliance, Insider Risk, Premium eDiscovery, AME (expiry/revocation/branding), PAM, auto-labeling at scale, trainable classifiers** all lapse; underlying E3 baselines (manual labels via `MIP_S_CLP1`, baseline Message Encryption, DLP for SPO/OneDrive/Exchange) remain.

Treat any E5 → E3 / Business Premium transition as a **hard pre-transition check**: re-source via Purview Suite or granular add-ons, or accept loss, before the change.

## Citations

Claims derive from [[microsoft-365-e5-compliance]]; primary sources are listed in that file's citation block (reproduced in delta-summary.md). Cite the source artifact, not the underlying Microsoft pages, when deriving comparisons.

*Validated 2026-06-23 (maintainer sign-off). Derived from [[microsoft-365-e5-compliance]]. Re-verify after 2026-12-23.*
