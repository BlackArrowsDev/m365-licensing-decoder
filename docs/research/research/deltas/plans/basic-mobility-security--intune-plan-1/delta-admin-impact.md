---
delta_type: plan
workload: Device & app management
from_key: basic-mobility-security
to_key: intune-plan-1
to_sku: INTUNE_A
source_plan_file: research/plans/microsoft-intune-plan-1.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
---

# Admin impact: Basic Mobility & Security → Microsoft Intune Plan 1

## Prerequisites / migration blockers (resolve first)

1. **Conditional Access on device compliance requires Entra ID P1/P2 per affected user — stacked prerequisite.** Intune supplies the compliance signal, but acting on it via CA requires every in-scope user to hold Entra ID P1 (or P2). Business Premium includes both; a mixed tenant does not. Treat as a hard blocker for any compliance-based CA scenario. See [[prerequisite-patterns]] and the `entra-id-free--entra-id-p1` delta.
2. **Each managed user/device needs an Intune license.** Admins can administer Intune unlicensed, but enrolled endpoints must be covered.
3. **Windows Autopilot** requires a supported Windows edition and Entra-joined/registered devices, plus enrollment configuration.
4. **Co-management with Configuration Manager:** fully cloud-managing devices needs a separate Intune license even where ConfigMgr grants Intune for co-management.

## Reports to run before the transition

- **Current Basic Mobility & Security enrolled-device inventory** — what is enrolled today and on which platforms; BM&S covers only iOS/Android/Samsung Knox/Windows.
- **Entra ID P1 license coverage** — required to validate prerequisite 1 before any compliance-based CA.
- **Existing device-access rules** (Exchange/SharePoint/Outlook conditional access via BM&S) — these must be re-implemented as Intune compliance + Entra CA; they do not migrate automatically.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Migrate device management | Move enrolled devices from Basic Mobility & Security to Intune; re-create compliance and configuration policies (they do not carry over). | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-devices-basic-mobility-security-overview#comparison-of-basic-mobility-and-security-and-microsoft-intune |
| App protection (MAM) | Author app protection policies for BYOD/unenrolled devices. | https://learn.microsoft.com/intune/fundamentals/what-is-intune#how-intune-works-with-microsoft-entra |
| Compliance + CA | Define compliance policies; pair with Entra CA (verify P1 coverage) for device-based access incl. Windows PCs. | https://learn.microsoft.com/intune/fundamentals/what-is-intune#how-intune-works-with-microsoft-entra |
| Autopilot | Configure Autopilot profiles for zero-touch provisioning. | https://learn.microsoft.com/autopilot/overview |
| Profiles | Deploy Wi-Fi/VPN/certificate/restriction profiles. | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-devices-basic-mobility-security-overview#comparison-of-basic-mobility-and-security-and-microsoft-intune |

## Citations

Claims derive from [[microsoft-intune-plan-1]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| BM&S vs Intune comparison (no macOS, MAM, app deploy, Wi-Fi/VPN, Autopilot; limited compliance/CA + remote actions) | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-devices-basic-mobility-security-overview#comparison-of-basic-mobility-and-security-and-microsoft-intune | 2026-06-15 |
| CA on compliance needs Intune + Entra ID P1/P2; each managed user/device licensed | https://learn.microsoft.com/intune/fundamentals/what-is-intune#how-intune-works-with-microsoft-entra | 2026-06-15 |
| Business Premium includes Intune Plan 1 (MDM+MAM, more platforms incl. macOS) | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-security-overview#device-security | 2026-06-15 |
