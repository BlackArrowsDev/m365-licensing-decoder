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
---

# Admin impact: (none) → Microsoft Defender for Office 365 Plan 1

## Prerequisites / migration blockers (resolve first)

1. **Safe Links in Office apps requires the right clients.** Microsoft 365 Apps / Business Premium clients, modern auth, and signed-in users are required for Office-app Safe Links. Web/legacy clients do not get it. See [[microsoft-365-apps-for-business]].
2. **Workload presence for collaboration protection.** Safe Attachments for SharePoint/OneDrive/Teams requires those workloads to exist in the tenant. See [[sharepoint-online-plan-1]], [[microsoft-teams]].
3. **Per-user policy scoping.** Users must be licensed for MDO and included in the relevant policies; org-wide MDO licenses do not require per-user assignment but policies must target users to take effect.
4. **Downgrade blocker (Premium → E3).** Dropping to E3 removes MDO entirely (back to EOP). Any reliance on Safe Links/Safe Attachments/impersonation protection must be re-sourced (MDO add-on on E3, or E5) before the transition or those protections lapse. Treat as a hard pre-transition check.

## Reports to run before the transition

- **Current EOP policy state** — anti-spam/malware/spoofing baseline already in place.
- **Mail-flow / threat reports** — to baseline detections before MDO layering.
- **Client inventory** — confirm Apps-for-business clients for Office-app Safe Links.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Preset policies | Enable Standard or Strict preset security policies (fastest path to MDO coverage). | https://learn.microsoft.com/defender-office-365/mdo-about |
| Safe Attachments | Configure email Safe Attachments (Block/Monitor/Dynamic Delivery) and enable for SPO/OneDrive/Teams. | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability |
| Safe Links | Configure Safe Links for email, Teams, and Office apps. | https://learn.microsoft.com/defender-office-365/safe-links-about#safe-links-settings-for-office-apps |
| Anti-phishing | Configure impersonation protection (users/domains/mailbox intelligence) and thresholds. | https://learn.microsoft.com/defender-office-365/mdo-about |
| Reporting | Deploy the Report Message add-in; wire alerts/SIEM. | https://learn.microsoft.com/defender-office-365/mdo-about |

## Citations

Claims derive from [[microsoft-defender-for-office-365-plan-1]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Tier ladder EOP→P1→P2; P1 vs P2 cheat sheet | https://learn.microsoft.com/defender-office-365/mdo-about | 2026-06-15 |
| MDO feature-availability table (P1 items; Safe Documents requires E5/Defender Suite) | https://learn.microsoft.com/office365/servicedescriptions/office-365-advanced-threat-protection-service-description#feature-availability | 2026-06-15 |
| Safe Links app support requires M365 Apps/Business Premium clients, modern auth | https://learn.microsoft.com/defender-office-365/safe-links-about#safe-links-settings-for-office-apps | 2026-06-15 |
| E3 service-plan list lacks `ATP_ENTERPRISE` (E3 has no MDO) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-15 |
