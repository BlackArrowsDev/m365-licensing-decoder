# Microsoft Defender for Identity

**Exact Microsoft name:** Microsoft Defender for Identity — service plan `ATA` (GUID `14ab5db5-e6c4-4b20-b4bc-13e36fd2227f`). **Legacy names:** Azure Advanced Threat Protection ("Azure ATP"); the on-premises predecessor was **Advanced Threat Analytics (ATA)** — the service-plan string ID `ATA` is a legacy artifact of that lineage.
**Type:** Component plan (canonical). Authoritative feature set wherever it appears (Microsoft 365 E5, EMS E5, Microsoft 365 E5/A5/G5 Security [Microsoft Defender Suite], Microsoft 365 F5 Security / F5 Security + Compliance, and the standalone Defender for Identity SKU). **Not** in Microsoft 365 Business Premium or Microsoft 365 E3.
**Classification reference:** [[feature-classification]] — **admin-facing** (a SecOps/identity-security tool: posture assessments, threat detection, investigation, response surfaced in the Microsoft Defender portal). End users do not interact with it directly; impact is mediated through admin response actions on compromised accounts.

> **Scope notes — delta axes.**
> 1. **This is an E5-tier identity-security entitlement with no Business/E3 equivalent.** There is no lower-tier "Defender for Identity Plan 1" — the plan is present or absent. Adding it (e.g., E3 → E5, or Business Premium → a Security add-on that carries `ATA`) is a pure gain of identity threat detection & response (ITDR).
> 2. **Distinct from [[microsoft-entra-id-p2]] Identity Protection.** Entra ID Protection (P2) protects **cloud** Entra ID accounts via sign-in/user risk. Defender for Identity protects **on-premises Active Directory** identities (and syncs/AD FS/AD CS signals) via sensors. They are complementary, not substitutes — Microsoft explicitly directs cloud-only environments to Entra ID Protection and hybrid/on-prem-AD environments to Defender for Identity.
> 3. **Headline prerequisite / deployment blocker: requires on-premises Active Directory with sensors installed on domain controllers.** No on-prem AD = no Defender for Identity value. See Prerequisites.

---

## Features INCLUDED in Microsoft Defender for Identity (E5-tier gain; no lower tier)

### Identity security posture — admin-facing
- **Identity security posture assessments** surfaced in **Microsoft Secure Score** (Recommended actions, Identity category) — identify risky configurations and exposures.
- **Lateral movement path (LMP) detection** — analysis of paths an attacker could traverse from a low-privilege identity toward sensitive/privileged accounts.
- **Identification of risky configurations and exposures** (e.g., easily exploited issues such as unconstrained Kerberos delegation flagged for correction).
- **Unmonitored-domain-controller assessment** — continuously reports DCs without a sensor installed.
- **Certificate template assessments** (all customers with AD CS); **certificate authority assessments** (only with a sensor on an AD CS server); **hybrid security recommendations** (only with a sensor on Microsoft Entra Connect servers).

### Identity threat detection (ITDR) — admin-facing
- **Real-time threat detection** using behavioral analytics and signal correlation across the identity attack lifecycle (behavioral profiles for users, devices, accounts; deviation detection).
- **Reconnaissance detection** — enumeration of user names, group membership, IP addresses, resources.
- **Compromised-credential detection** — brute force, repeated failed authentications, suspicious group-membership changes.
- **Lateral-movement detection** — attempts to expand control of sensitive identities across environments.
- **AD domain-dominance detection** — remote code execution on DCs, DCShadow, malicious DC replication, Golden Ticket activity.
- **Detection for human and non-human identities** — service accounts, synchronization accounts, applications.

### Investigation and response — admin-facing
- **Investigation context** in the Microsoft Defender portal — affected identities, related activity, attacker techniques.
- **Identity hunting / advanced hunting** — identity entities and authentication activity available in the Defender portal for hunting across cloud/on-prem/hybrid users.
- **Correlation into unified incidents** in Microsoft Defender XDR (identity signals correlated with endpoint, email, SaaS, cloud-workload signals).
- **Remediation / response actions** on compromised identities and related entities from the Defender portal.
- **Syslog security-alert forwarding** (v2.x sensor only — v3.x does not support syslog notifications).

### Identity-source coverage — admin-facing
- **On-premises Active Directory (AD DS)** via sensors on domain controllers.
- **AD FS and AD CS** via sensors (parses authentication/network traffic).
- **Microsoft Entra Connect** servers via sensors (enables hybrid security recommendations).
- **Microsoft Entra ID and third-party IAM (e.g., Okta)** signals via API connectors.

---

## Prerequisites / migration blockers

- **On-premises Active Directory is required.** Defender for Identity protects on-prem AD DS accounts and accounts synced to Entra ID. A tenant with only cloud-native Entra ID accounts gains little — Microsoft directs that scenario to [[microsoft-entra-id-p2]] Identity Protection instead. Hard scoping blocker.
- **Sensors must be installed on every domain controller** (including read-only DCs) for full coverage; unmonitored DCs reduce visibility and are flagged as a posture risk. Install the v2.x sensor on AD FS / AD CS / Entra Connect servers that are not DCs.
- **Sensor version requirements:**
  - **v2.x sensor:** supports DCs on Windows Server 2016 or earlier, and non-DC AD FS/AD CS/Entra Connect servers. Requires Windows Server 2016 / 2019 (with KB4487044, build 17763.316+) / 2022 / 2025, .NET Framework 4.7+, minimum 6 GB free disk (10 GB recommended), 2 cores + 6 GB RAM on the DC.
  - **v3.x sensor (recommended for Windows Server 2019+ DCs):** requires Windows Server 2019+, the March 2026 or later cumulative update, and **Defender for Endpoint onboarded on the same server** (endpoint-only deployment is not sufficient; MDAV may be active or passive). v3.x does **not** support VPN integration, syslog notifications, port mirroring, or migrating Windows Server 2025 DCs from v2.x.
- **Network:** DCs must reach the Defender for Identity cloud service — open `*.atp.azure.com` on port 443 through firewall/proxy.
- **Identity / roles:** a Microsoft Entra ID tenant; a user with the **Security Administrator** role to create the workspace; at least one **Directory Service account** with read access to all objects in monitored domains (recommended).
- **Licensing floor (one of the following bundles per the deployment docs):** EMS E5/A5; Microsoft 365 E5/A5/G5; Microsoft 365 E5/A5/G5/F5 Security; Microsoft 365 F5 Security + Compliance (both F5 options additionally require Microsoft 365 F1/F3 or Office 365 F3 **plus** EMS E3); or a standalone Defender for Identity license. **Not** included in Business Premium or E3. [UNVERIFIED — whether any Microsoft 365 Business Premium security add-on carries the `ATA` service plan; the Defender Suite add-ons for Business Premium documented on the Entra licensing page list Entra ID P2, not Defender for Identity. Flagged for sign-off.]

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Capabilities: posture assessments via Secure Score, lateral-movement-path analysis, real-time behavioral threat detection, detection table (recon/compromised credentials/lateral movement/domain dominance), human & non-human identities, investigation/hunting, unified incidents, remediation actions; protects on-prem AD + Entra-synced accounts; cloud-only → use Entra ID Protection | https://learn.microsoft.com/defender-for-identity/what-is | 2026-06-19 |
| Sensors on all DCs incl. RODCs; v2.x sensor on AD FS/AD CS/Entra Connect non-DC servers; detects privilege escalation, lateral movement, unconstrained Kerberos delegation | https://learn.microsoft.com/defender-for-identity/deploy/deploy-defender-identity | 2026-06-19 |
| v2.x prerequisites and licensing list (EMS E5, M365 E5, M365 F5 Security, M365 F5 Security + Compliance, standalone); F5 requires F1/F3 or O365 F3 + EMS E3; Security Administrator role; Directory Service account | https://learn.microsoft.com/defender-for-identity/deploy/prerequisites-sensor-version-2 | 2026-06-19 |
| v3.x sensor requirements: Windows Server 2019+, March 2026 CU, Defender for Endpoint onboarded on server; no VPN/syslog/port-mirroring; no 2025 DC migration from v2.x | https://learn.microsoft.com/defender-for-identity/deploy/deploy-sensor-v3 | 2026-06-19 |
| Posture assessments require a Defender for Identity license; CA assessments need AD CS sensor; hybrid recommendations need Entra Connect sensor | https://learn.microsoft.com/defender-for-identity/security-assessment | 2026-06-19 |
| Unmonitored-domain-controller posture assessment | https://learn.microsoft.com/defender-for-identity/security-posture-assessments/identity-infrastructure#unmonitored-domain-controllers | 2026-06-19 |
| Architecture: sensors on AD DS/AD FS/AD CS; signals to Defender XDR; cloud-only → Entra ID Protection; `*.atp.azure.com` 443; server OS/RAM/disk specs | https://learn.microsoft.com/defender-xdr/pilot-deploy-defender-identity#pilot-and-deploy-workflow-for-defender-identity ; https://learn.microsoft.com/microsoft-365/fasttrack/microsoft-defender#microsoft-defender-for-identity | 2026-06-19 |
| Service plan ID: ATA (Microsoft Defender for Identity) = 14ab5db5-e6c4-4b20-b4bc-13e36fd2227f; present in M365 E5 USGOV, M365 F5 Security Add-on (SPE_F5_SEC), M365 Security & Compliance for FLW | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
