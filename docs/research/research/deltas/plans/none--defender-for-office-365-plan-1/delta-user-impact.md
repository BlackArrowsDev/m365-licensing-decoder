---
delta_type: plan
workload: Email & collaboration security
from_key: none
to_key: defender-for-office-365-plan-1
to_sku: ATP_ENTERPRISE
source_plan_file: research/plans/microsoft-defender-for-office-365-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
severity_scale: transparent | disruptive | destructive
---

# User impact: (none) → Microsoft Defender for Office 365 Plan 1

MDO is **both** (admin configures; users feel blocked links/attachments and warnings). Severity stated for the **removal** direction (MDO P1 → EOP baseline). No user data is lost, but the removal restores a measurably weaker protection surface — relevant to the Premium→E3 trap.

| User-facing change | Gain (EOP → +MDO P1) | Removal (MDO P1 → EOP) | Severity (on removal) |
|---|---|---|---|
| **Link safety (Safe Links)** | Links in mail/Teams/Office are detonated at time of click; malicious URLs are blocked with a warning page. | Time-of-click protection stops; users may reach malicious URLs that EOP did not pre-block. | **disruptive** — protection lost (security exposure) |
| **Attachment safety (Safe Attachments)** | Unknown attachments are sandbox-detonated before delivery; malicious files blocked in mail and in SPO/OneDrive/Teams. | Reverts to EOP signature/heuristic AV only; no sandbox detonation. | **disruptive** — protection lost |
| **Impersonation phishing warnings** | Users see impersonation/anti-phish warnings (lookalike senders/domains). | Those warnings stop. | **disruptive** — protection lost |
| **Slight delivery delay on attachments** | Dynamic Delivery / detonation can add minor delay on some attachments. | No detonation delay. | **transparent** (a minor convenience on removal) |

## Notes for the classifier

- Although classified **both**, the user perception is mostly *protective warnings appearing/disappearing*. The substantive effect of removal is increased exposure rather than a lost productivity feature — surface it as a security-posture downgrade with a real user-facing safety reduction.
- This is the **second** Premium→E3 downgrade workload (the first is endpoint via [[microsoft-defender-for-business]]). For a Premium→E3 comparison, the app should show both as losses even though E3 is the higher-priced bundle.
