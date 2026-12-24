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
severity_scale: transparent | disruptive | destructive
---

# User impact: Azure Information Protection Premium P1 → P2

The P1 → P2 delta is mostly **admin-facing configuration** (auto/recommended-labeling conditions, DKE, automated scanner), but it has a real **user-facing** dimension: under P2 the client can **recommend** a label to the user (a prompt the user accepts/dismisses) or **auto-apply** one (a label appears without user action), and content can become encrypted/usage-restricted as a result. Users also encounter content protected with **Double Key Encryption** that Microsoft-side services cannot open. On the upgrade direction these are additive and generally non-disruptive; the table below classifies severity **on the downgrade direction (removal)**, per project convention.

| User-facing change | On downgrade (P2 → P1) | Severity |
|---|---|---|
| **Manual labeling in Office apps** | No change — manual/default/mandatory labeling is a P1 capability, retained. | **transparent** |
| **Recommended-label prompts** | Removed — users no longer see recommended-label suggestions; they must choose labels manually. A behavioral change, no content lost. | **disruptive** |
| **Automatically applied labels** | Removed — labels that were auto-applied based on content conditions no longer apply going forward. Already-labeled content keeps its label; new content relies on the user to label. Potential under-protection of new content. | **disruptive** |
| **Access to existing labeled/encrypted content** | No change — protection on already-labeled content persists; users retain access per usage rights. | **transparent** |
| **DKE-protected content** | Existing DKE-protected content remains protected and openable by authorized users (the customer-held key still applies); new DKE protection cannot be applied. | **transparent** (existing access) |
| **Document tracking/revocation experience** | No change — tracking/revocation is present at both P1 and P2. | **transparent** |

## Notes for the classifier

- **Upgrade direction (P1 → P2): treat as transparent-to-additive.** New behaviors (recommended-label prompts, automatic labeling) appear and may newly encrypt/restrict content, but they are admin-configured safeguards, not removals. No user content or access is lost.
- **Downgrade direction (P2 → P1): the directly user-facing losses are the recommended-label prompts and automatic labeling — classify as disruptive** (the labeling experience changes and new content is no longer auto-protected). **Not destructive:** already-labeled/encrypted content (including DKE content) retains its protection and remains accessible to authorized users; nothing is automatically decrypted or deleted at transition.
- **The real risk on downgrade is latent under-protection of newly created content** — without auto/recommended labeling, protection now depends on users labeling manually. Worth a one-line caution on the admin dimension, not a user-facing severity escalation.
- DKE, the automated scanner, and label-condition configuration are **admin-facing** — surface those on the admin dimension. The user dimension is limited to the prompt/auto-apply behavior above.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| P2 adds automatic and recommended classification/labeling (user sees recommended prompts / auto-applied labels) and DKE over P1; manual/default/mandatory labeling and document tracking/revocation present at both | https://learn.microsoft.com/office365/servicedescriptions/azure-information-protection#feature-availability | 2026-06-19 |
| AIP labeling is built-in to Microsoft 365 apps (user labeling surface); Azure RMS provides the protection/encryption applied to content | https://learn.microsoft.com/azure/information-protection/what-is-information-protection | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
