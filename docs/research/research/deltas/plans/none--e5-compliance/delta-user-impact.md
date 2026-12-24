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
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft 365 E5 Compliance (Microsoft Purview)

Feature definitions are not restated — see [[microsoft-365-e5-compliance]]. **Most of this set is admin/compliance-facing** (compliance/security admins configure policies; end users are passively monitored or affected). A few capabilities are classified **both** because the end user directly experiences the result. Severity is stated for the **removal** direction (E5 Compliance → none).

| User-facing change | Gain (none → E5 Compliance) | Removal (E5 Compliance → none) | Severity (on removal) |
|---|---|---|---|
| **Information Barriers** (both) | Users in conflicting segments cannot two-way communicate/collaborate in Teams/SharePoint/OneDrive and don't appear in each other's people picker. | Segmented users regain the ability to communicate and discover each other; the comms restriction disappears. | **disruptive** — a compliance control is lost; previously blocked communication paths reopen |
| **Communication Compliance** (both) | A user's non-compliant Teams/Exchange/Viva Engage message may be **removed** and the sender may receive a conduct notification. | Message-removal/notification remediation stops; non-compliant messages are no longer captured/acted on. | **disruptive** — monitoring/remediation control lost (no user data loss) |
| **DLP for Teams chat** (both) | Senders are blocked/warned when sharing sensitive info in Teams 1:1/group chats (and M365-group channels). | Block/warn stops in Teams chat; sensitive info can be shared without DLP intervention. | **disruptive** — protection lost |
| **Endpoint DLP** (both) | Users are blocked/warned at the device for risky actions on sensitive items (copy to USB/clipboard/network share, print, cloud upload, paste to browser). | Endpoint block/warn stops; those actions proceed unrestricted. | **disruptive** — protection lost |
| **Advanced Message Encryption** (both) | External recipients open encrypted mail via a **custom-branded secure web portal**; senders can set **expiry** and **revoke** access at any time. | Reverts to baseline Message Encryption — no expiry/revocation/custom branding (baseline encryption itself persists at E3). External recipients lose the managed-access experience for new mail. | **disruptive** — capability lost (baseline encryption remains; sent-mail behavior changes) |
| **Auto-labeling at scale** (admin-facing; user sees result) | Sensitivity labels are applied **automatically** to documents/emails/meetings (service-side + client recommended/automatic), default library labels appear. | Auto-application stops; only manual/default labeling (`MIP_S_CLP1`) remains. Existing applied labels persist. | **transparent** — users simply stop seeing new auto-applied labels/prompts |
| **Audit retention** (admin-facing; passive) | A user's activity is retained longer (1-year default for Entra/Exchange/OneDrive/SharePoint). | Retention drops to the 180-day Standard default for non-E5 users. | **transparent** — no direct user experience |
| **Premium eDiscovery / Insider Risk / Customer Lockbox / Customer Key / PAM / trainable classifiers** (admin-facing) | No direct end-user experience (admins/investigators/approvers operate these; users passively monitored or unaffected). | No direct end-user experience on removal. | **transparent** |

## Notes for the classifier

- The set is **dominantly admin-facing**; only Information Barriers, Communication Compliance, DLP for Teams chat, Endpoint DLP, and Advanced Message Encryption have a direct user-felt result, and all are classified **both** in [[microsoft-365-e5-compliance]]. Surface these five as the user-visible items; treat the rest as posture/governance changes with no end-user touchpoint.
- **No destructive user-data loss** results from this delta in either direction. Removal of Records Management does not delete already-declared records (they remain immutable); removal of AME does not decrypt already-sent mail. The substantive effect of removal is **loss of compliance controls and protections**, not loss of user productivity features or user data — frame it as a compliance/governance-posture downgrade.
- The gain direction is an **upgrade** (`direction: upgrade`): from none of the set to the full Purview E5 layer. For a Business Premium → E5 or E3 → E5 comparison, this is the clean compliance-half gain; for the reverse, show it as the controls lapsing.

## Citations

Claims derive from [[microsoft-365-e5-compliance]]; primary sources are listed in that file's citation block (reproduced in delta-summary.md).

*Validated 2026-06-23 (maintainer sign-off). Derived from [[microsoft-365-e5-compliance]]. Re-verify after 2026-12-23.*
