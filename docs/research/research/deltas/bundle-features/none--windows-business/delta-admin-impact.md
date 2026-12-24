---
delta_type: bundle-feature
workload: Windows OS edition entitlement
from_key: none
to_key: windows-business
to_sku: WINBIZ
source_files:
  - research/taxonomy/bundle-level-features.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: (none) → Windows 10/11 Business entitlement

## Prerequisites / migration blockers (resolve first)

1. **Device must run Windows Pro to step up to Business.** The entitlement is a Pro → Business edition step-up right; devices on Home or non-qualifying editions are not covered. Confirm the device edition baseline.
2. **Per-user subscription right.** `WINBIZ` is assigned per user; the step-up applies to that user's qualifying device(s).
3. **Not Windows Enterprise.** Do not plan Enterprise-edition OS features (Credential Guard, Personal Data Encryption, organizational messages, Windows Experience customization) off this entitlement — they require Windows Enterprise (E3/E5). Asserting them here is a scope error. See [[prerequisite-patterns]] §"OS edition / version prerequisite."

## Reports to run before the transition

- **Windows edition inventory** — which devices are on Pro (eligible) vs. Home/other.
- **Device-to-user mapping** — confirm the users gaining `WINBIZ` map to the devices intended for step-up.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Subscription activation | Confirm Windows subscription activation steps eligible Pro devices to Business for licensed users. | https://learn.microsoft.com/windows/whats-new/windows-licensing |
| Verify edition | Validate device reports Windows 10/11 Business after activation. | https://learn.microsoft.com/windows/whats-new/windows-licensing |

## Downgrade note (Business entitlement → none)

On loss of `WINBIZ`, affected devices revert toward their base Windows Pro licensing per Microsoft's subscription-activation grace behavior. No user data is affected by the edition step-down itself; plan device licensing continuity if downgrading.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Business Premium = `WINBIZ` (Windows 10/11 Business); E3/E5 = `WIN10_PRO_ENT_SUB` (Enterprise) — distinct service plans | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
| Windows Enterprise per-user subscription; OS features and use rights (defines what Business does NOT grant) | https://learn.microsoft.com/windows/whats-new/windows-licensing | 2026-05-28 |
