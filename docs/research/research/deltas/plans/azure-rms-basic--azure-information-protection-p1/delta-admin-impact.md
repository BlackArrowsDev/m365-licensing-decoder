---
delta_type: plan
workload: Information protection (labeling & rights management)
from_key: azure-rms-basic
to_key: azure-information-protection-p1
to_sku: RMS_S_PREMIUM
source_plan_file: research/plans/azure-information-protection-p1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: Azure RMS basic → Azure Information Protection P1

## Prerequisites / migration blockers (resolve first)

1. **Azure Rights Management must be activated** in the tenant before labels that apply encryption/protection will work. Classification-only labels function without activation; protection labels do not. Hard gate for any protection scenario.
2. **Built-in labeling is the only supported client path.** The AIP Unified Labeling add-in is retired; do not plan around it. Labeling rides on the Business Premium Office clients (Apps for business). See [[microsoft-365-apps-for-business]].
3. **On-premises scanner deployment** is required to use the content-discovery / bulk-apply scanner against file servers.
4. **Power BI labeling** requires AIP P1 **plus** a Power BI Pro / PPU license (additional purchasing gate if in scope).

## Reports to run before the transition

- **Existing label/protection state** — whether any RMS templates or Message Encryption flows already exist on the baseline.
- **Sensitive-information discovery scope** — file repositories that would be targeted by the scanner.
- **Office client inventory** — confirm built-in-labeling-capable clients are deployed.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Activate Azure RMS | Activate Rights Management in the tenant. | https://learn.microsoft.com/azure/information-protection/compare-on-premise |
| Define labels | Author sensitivity labels and a label policy (manual/default/mandatory); publish to users. | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability |
| Built-in labeling | Confirm labels appear in Office apps via built-in labeling. | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection |
| Scanner (optional) | Deploy the Purview Information Protection scanner for on-prem discovery / bulk apply. | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability |
| Tracking | Enable document tracking/revocation as policy requires. | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability |

## Downgrade note (AIP P1 → baseline)

On loss of AIP P1, manual labeling/classification, generic protection, the scanner, and tracking/revocation cease. Already-protected content remains encrypted and governed by its existing usage rights, but the org can no longer apply new labels or use the scanner. Plan label-policy wind-down explicitly.

## Citations

Claims derive from [[azure-information-protection-p1]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Baseline vs P1 vs P2 feature table (P1 adds manual/default/mandatory classification, generic protection, scanner discovery + manual apply, tracking/revocation, IP SDK) | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability | 2026-06-15 |
| AIP delivered via built-in labeling; UL add-in retired; entitlement persists | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection | 2026-06-15 |
| Azure RMS activation requirement; capabilities | https://learn.microsoft.com/azure/information-protection/compare-on-premise | 2026-06-15 |
