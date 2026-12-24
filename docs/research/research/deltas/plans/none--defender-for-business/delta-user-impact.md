---
delta_type: plan
workload: Endpoint security
from_key: none
to_key: defender-for-business
to_sku: MDE_SMB
source_plan_file: research/plans/microsoft-defender-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft Defender for Business

Endpoint security is predominantly admin-facing. Severity is stated for the **removal** direction (Defender for Business → no endpoint security). No user data is lost on removal, so nothing here is destructive — but the *security posture* loss is the material consequence for the business (an admin-side risk, not a user-data event).

| User-facing change | Gain (→ DfB) | Removal (→ none) | Severity (on removal) |
|---|---|---|---|
| **Web content filtering block pages** | Users see block pages when navigating to disallowed site categories. | Block pages disappear; previously filtered categories become reachable. | **transparent**–**disruptive** (users regain access; admin loses control) |
| **Antivirus prompts / quarantine** | Occasional AV detections/quarantine notifications on managed endpoints. | Those notifications stop (protection removed). | **transparent** to the user; **security loss** for the org |
| **Performance / background scanning** | Minimal; background AV/EDR agent present. | Agent removed. | **transparent** |

## Notes for the classifier

- This delta's weight is on the **admin/posture** side, not the user side. The user-facing surface is thin (block pages, the occasional AV prompt). Do not over-rate user impact for endpoint security gains/losses.
- The important signal for the app is the **Business Premium → E3 endpoint downgrade** (DfB loses EDR/AIR/attack-disruption/vuln-management when dropping to MDE P1). That is an admin-impact/posture event surfaced in the `defender-for-business--defender-for-endpoint-plan-1` delta, and should not be modeled as a user-facing change.
