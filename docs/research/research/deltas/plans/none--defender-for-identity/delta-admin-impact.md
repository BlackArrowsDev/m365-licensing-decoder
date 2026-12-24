---
delta_type: plan
workload: Identity threat detection
from_key: none
from_sku: ""
to_key: defender-for-identity
to_sku: ATA
direction: upgrade
source_plan_files:
  - research/plans/microsoft-defender-for-identity.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Admin impact: (none) → Microsoft Defender for Identity

This is a **net-new identity-security workload with a heavy deployment dependency**. The license unlocks the service, but Defender for Identity delivers **no value until sensors are deployed on domain controllers** — and delivers little value at all without on-premises Active Directory. Treat the prerequisites below as gating, not optional.

## Prerequisites / migration blockers (resolve first)

1. **On-premises Active Directory is required — hard scoping blocker.** Defender for Identity protects on-prem AD DS accounts and accounts synced to Entra ID. A tenant with only cloud-native Entra ID accounts gains little; Microsoft directs that scenario to [[microsoft-entra-id-p2]] Identity Protection instead. If there is no on-prem AD, this workload's gain is effectively inert.
2. **Sensors must be installed on every domain controller (including read-only DCs) — deployment blocker.** Full coverage requires a sensor on each DC; unmonitored DCs reduce visibility and are flagged as a posture risk. Install the v2.x sensor on AD FS / AD CS / Entra Connect servers that are not DCs to extend coverage and assessments.
3. **Sensor version requirements gate which DCs can be protected.**
   - **v2.x:** Windows Server 2016 / 2019 (KB4487044, build 17763.316+) / 2022 / 2025; .NET Framework 4.7+; min 6 GB free disk (10 GB recommended); 2 cores + 6 GB RAM.
   - **v3.x:** Windows Server 2019+; **March 2026 or later** cumulative update; **Defender for Endpoint onboarded on the same server** (endpoint-only deployment is not sufficient). v3.x does not support VPN integration, syslog notifications, port mirroring, or migrating Windows Server 2025 DCs from v2.x.
4. **Network egress:** every DC must reach the Defender for Identity cloud service — open `*.atp.azure.com` on **port 443** through firewall/proxy before sensors will report.
5. **Identity / roles:** a Microsoft Entra ID tenant; a user with the **Security Administrator** role to create the workspace; at least one **Directory Service account** with read access to all objects in monitored domains (recommended).
6. **Licensing floor:** EMS E5/A5; Microsoft 365 E5/A5/G5; Microsoft 365 E5/A5/G5/F5 Security; Microsoft 365 F5 Security + Compliance (both F5 options additionally require Microsoft 365 F1/F3 or Office 365 F3 **plus** EMS E3); or a standalone Defender for Identity license. Not in Business Premium or E3.

   > **UNRESOLVED (carried from the plan file):** whether any Microsoft 365 Business Premium security add-on carries the `ATA` service plan is **UNVERIFIED**. The Defender Suite add-ons for Business Premium documented on the Entra licensing page list Entra ID P2, not Defender for Identity. Flagged for sign-off; do not assert a Business Premium path to Defender for Identity without confirmation.

## Reports to run before the transition

- **Domain controller inventory** — enumerate every DC (incl. RODCs) and its Windows Server build so sensor version (v2.x vs v3.x) and CU prerequisites can be planned per DC.
- **AD FS / AD CS / Entra Connect server inventory** — identify non-DC servers that need v2.x sensors for CA and hybrid assessments.
- **Defender for Endpoint onboarding status on DCs** — required specifically for the v3.x sensor; confirm before choosing v3.x.
- **Firewall/proxy egress check** — confirm `*.atp.azure.com:443` reachability from each DC.
- **Cloud-only vs hybrid identity assessment** — determine whether on-prem AD exists at sufficient scope to justify deployment; if cloud-only, route value to Entra ID Protection instead.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Create the workspace | Use a Security Administrator account to create the Defender for Identity workspace. | https://learn.microsoft.com/defender-for-identity/deploy/deploy-defender-identity |
| Configure Directory Service account | Provision a Directory Service account with read access to all objects in monitored domains. | https://learn.microsoft.com/defender-for-identity/deploy/prerequisites-sensor-version-2 |
| Deploy sensors on all DCs | Install the appropriate sensor (v2.x or v3.x) on every domain controller incl. RODCs; extend to AD FS/AD CS/Entra Connect non-DC servers. | https://learn.microsoft.com/defender-for-identity/deploy/deploy-defender-identity |
| Open network egress | Allow `*.atp.azure.com` on port 443 from each DC. | https://learn.microsoft.com/defender-xdr/pilot-deploy-defender-identity#pilot-and-deploy-workflow-for-defender-identity |
| Review posture assessments | Check identity posture assessments in Microsoft Secure Score; remediate flagged exposures (e.g., unmonitored DCs, unconstrained Kerberos delegation). | https://learn.microsoft.com/defender-for-identity/security-assessment |

## Downgrade note (Defender for Identity → none, e.g., E5 → E3)

Read in reverse this is a **full loss of identity threat detection & response**: all posture assessments, behavioral detections (recon/compromised credentials/lateral movement/domain dominance), identity hunting, unified-incident correlation, and remediation actions are removed; sensors should be uninstalled from DCs. There is no E3-level replacement for on-prem identity ITDR. The on-prem identity dimension reverts to no Defender coverage; only [[microsoft-entra-id-p2]] (if also lost at E3 → E1, etc.) governs the cloud identity dimension separately.

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Sensors on all DCs incl. RODCs; v2.x sensor on AD FS/AD CS/Entra Connect non-DC servers | https://learn.microsoft.com/defender-for-identity/deploy/deploy-defender-identity | 2026-06-19 |
| v2.x prerequisites and licensing list; Security Administrator role; Directory Service account | https://learn.microsoft.com/defender-for-identity/deploy/prerequisites-sensor-version-2 | 2026-06-19 |
| v3.x sensor requirements (Windows Server 2019+, March 2026 CU, Defender for Endpoint onboarded; no VPN/syslog/port-mirroring) | https://learn.microsoft.com/defender-for-identity/deploy/deploy-sensor-v3 | 2026-06-19 |
| Cloud-only → Entra ID Protection; `*.atp.azure.com` 443; architecture | https://learn.microsoft.com/defender-xdr/pilot-deploy-defender-identity#pilot-and-deploy-workflow-for-defender-identity | 2026-06-19 |
| Posture assessments require a Defender for Identity license | https://learn.microsoft.com/defender-for-identity/security-assessment | 2026-06-19 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
