---
delta_type: plan
workload: Information protection (labeling/encryption)
from_key: azure-information-protection-p1
from_sku: RMS_S_PREMIUM
to_key: azure-information-protection-p2
to_sku: RMS_S_PREMIUM2
direction: upgrade
source_plan_files:
  - research/plans/azure-information-protection-p1.md
  - research/plans/azure-information-protection-p2.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Admin impact: Azure Information Protection Premium P1 → P2

The administrative substance of this upgrade is **automation of labeling** — moving from manual/default/mandatory labeling (user-driven) to content-inspection-driven **automatic and recommended** labeling, plus Double Key Encryption and an automated on-premises scanner. The capabilities are unlocked by the P2 entitlement but require deliberate configuration; the most important gating fact is the P1 co-assignment requirement.

## Prerequisites / migration blockers (resolve first)

1. **AIP P2 requires AIP P1 (`RMS_S_PREMIUM`) co-assigned to the same user — hard stacking blocker.** P2 is **not** standalone-functional for sensitivity labeling. A user with only `RMS_S_PREMIUM2` and no `RMS_S_PREMIUM` will not have working labeling. Confirm both service plans are assigned (same pattern as Entra ID P2 over P1). Because Business Premium and E3 already carry P1, the practical case (Business Premium / E3 → E5) satisfies this automatically — but verify per-user assignment.
2. **Azure Rights Management must be activated in the tenant** for labels that apply encryption/protection (classification-only labels work without activation). Same as P1 — confirm RMS is active before relying on protection.
3. **Automated scanner prerequisite.** The Microsoft Purview Information Protection scanner must be deployed against file servers/repositories, and label configuration must use **automatic** classification (or enable "Treat recommended labeling as automatic," scanner **v2.7.x+**) for labels to apply during a scan. The scanner **cannot apply labels without an Office 365 / Information Protection license** backing it.
4. **DKE prerequisite.** Double Key Encryption requires configuring a customer-held key endpoint; content protected with DKE **cannot be opened by Microsoft-side services** — plan for the operational implications (no service-side processing of DKE content) before deploying.
5. **Built-in labeling is the supported path** (the AIP Unified Labeling add-in is retired). Works with the Office clients in the destination bundle. Do not plan around the retired add-in.
6. **Service-side auto-labeling at scale is NOT this entitlement.** If the requirement is Exchange/SharePoint/OneDrive auto-labeling **policies** (service-side, at scale), that is the E5-tier compliance entitlement `MIP_S_CLP2` — a separate prerequisite, not delivered by P2's `RMS_S_PREMIUM2`. See [[microsoft-365-e5-compliance]].

## Reports to run before the transition

- **Current label taxonomy and policy inventory** — document the manual/default/mandatory label policies in force under P1 so automatic/recommended conditions are layered on top intentionally.
- **Sensitive-information-type coverage** — review which SITs will drive auto/recommended labeling conditions before enabling them, to avoid over-labeling or false positives at scale.
- **On-premises repository inventory (for the scanner)** — identify file servers/repositories already scanned for discovery under P1, so automated labeling/protection is enabled deliberately where intended.
- **P1 entitlement assignment audit** — verify every user slated for P2 already holds P1 (`RMS_S_PREMIUM`); flag any P2-only assignments that would not function.
- **RMS activation status** — confirm Azure Rights Management is activated for protection-applying labels.

## Configuration steps after the transition (P2 baseline)

| Step | Action | Source |
|---|---|---|
| Verify P1 co-assignment | Confirm `RMS_S_PREMIUM` is assigned alongside `RMS_S_PREMIUM2` for every P2 user. | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview |
| Configure automatic/recommended labeling | Define content-inspection conditions on labels to auto-apply or recommend labels based on SITs. | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability |
| Deploy/upgrade the scanner for automated labeling | Deploy the Purview IP scanner (v2.7.x+); set labels to automatic classification or enable "Treat recommended labeling as automatic"; ensure an Office 365 / IP license backs the scanner. | https://learn.microsoft.com/purview/deploy-scanner-manage#run-a-discovery-cycle-and-view-reports-for-the-scanner |
| Configure Double Key Encryption (if required) | Stand up the customer-held key endpoint; apply DKE only to the most sensitive content (no Microsoft-side service processing). | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability |
| Confirm RMS activation | Ensure Azure Rights Management is activated for labels that apply protection. | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability |

## Downgrade note (P2 → P1)

Reverse direction (e.g., E5 → Business Premium / E3 on the information-protection axis) **loses** automatic and recommended classification/labeling, Double Key Encryption, and the **automated** scanner (the scanner reverts to **discovery + manual/bulk apply** only). Manual/default/mandatory labeling, generic protection, document tracking/revocation, the discovery scanner, and the IP SDK are **retained** (all P1 capabilities). Operationally significant: any labeling that relied on auto-application now requires users to label manually, and any DKE-protected content remains protected but new DKE protection cannot be applied. Treat as a **loss of labeling automation**, not a loss of the protection baseline.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| P2 adds automatic/recommended classification, DKE, automated scanner over P1; document tracking/revocation present at both | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability | 2026-06-19 |
| P2 requires P1 co-assigned; RMS_S_PREMIUM2 / RMS_S_PREMIUM service-plan IDs | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| Scanner automatic vs recommended; "Treat recommended labeling as automatic" (v2.7.x+); scanner needs an Office 365 license | https://learn.microsoft.com/purview/deploy-scanner-manage#run-a-discovery-cycle-and-view-reports-for-the-scanner | 2026-06-19 |
| Built-in labeling is the supported path (AIP UL add-in retired); Azure RMS activation for protection | https://learn.microsoft.com/azure/information-protection/what-is-information-protection | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
