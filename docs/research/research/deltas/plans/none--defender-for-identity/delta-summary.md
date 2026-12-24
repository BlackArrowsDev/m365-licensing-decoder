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

# Delta: (none) → Microsoft Defender for Identity

**What this is:** the identity-threat-detection-workload diff where the lower bundle has **no Defender for Identity at all** and the higher bundle adds Microsoft Defender for Identity (`ATA`, in Microsoft 365 E5 / A5 / G5, EMS E5, the Microsoft Defender Suite, and the F5 Security SKUs). Net-new workload. The headline case is **Microsoft 365 E3 → E5** — confirmed that `SPE_E3` carries no Defender for Identity service plan, so the E3 side is genuinely absent.

**`from_key: none` modeling note:** there is no lower-tier "Defender for Identity Plan 1." The plan is present or absent — Microsoft does not ship a Defender-for-Identity baseline. Per the composition-keys decision (docs/decisions/2026-06-17-composition-keys-and-delta-naming.md), a workload that has **no row** in the lower composition is `none`, distinct from a present-baseline row with an empty `sku`. E3 has no Defender for Identity row, so the from-side is `none` — this is a pure gain, not a tier change.

**Business Premium reachability (corrected 2026-06-24, maintainer sign-off).** The base Microsoft 365 Business Premium SKU carries no Defender for Identity (`ATA`) — confirmed against the service-plan reference. However, a Business Premium tenant **can** reach Defender for Identity without moving to E5, via the **Microsoft Defender Suite for Business Premium** add-on (requires a Business Premium base license; Business Premium caps at 300 users). That add-on layers Entra ID P2, Defender for Identity, Defender for Endpoint Plan 2, Defender for Office 365 Plan 2, and Defender for Cloud Apps onto Business Premium. So "DfI absent below E5" is true only of *base* bundles — the `none → DfI` gain modeled here also applies to the Business Premium → (BP + Defender Suite add-on) transition, not only E3 → E5. This corrects the earlier "no Business Premium path exists" assumption. See `docs/decisions/2026-06-24-business-premium-addon-bridge-skus.md`.

**Legacy names:** Azure Advanced Threat Protection ("Azure ATP"); the on-premises predecessor was Advanced Threat Analytics (ATA) — the service-plan string ID `ATA` is a legacy artifact of that lineage.

Feature definitions are not restated — see [[microsoft-defender-for-identity]].

## Capabilities GAINED (net-new — identity threat detection & response, ITDR)

| Capability gained | Classification | Notes |
|---|---|---|
| **Identity security posture assessments** surfaced in Microsoft Secure Score (Identity category) | admin-facing | Identifies risky configurations and exposures (e.g., unconstrained Kerberos delegation). |
| **Lateral movement path (LMP) detection** | admin-facing | Paths an attacker could traverse from a low-privilege identity toward sensitive/privileged accounts. |
| **Unmonitored-domain-controller assessment** | admin-facing | Continuously reports DCs without a sensor installed. |
| **Certificate template / certificate authority / hybrid security assessments** | admin-facing | CA assessments require a sensor on an AD CS server; hybrid recommendations require a sensor on Entra Connect servers (see Limits). |
| **Real-time threat detection (behavioral analytics)** | admin-facing | Behavioral profiles for users/devices/accounts with deviation detection across the identity attack lifecycle. |
| **Reconnaissance detection** | admin-facing | Enumeration of user names, group membership, IP addresses, resources. |
| **Compromised-credential detection** | admin-facing | Brute force, repeated failed authentications, suspicious group-membership changes. |
| **Lateral-movement detection** | admin-facing | Attempts to expand control of sensitive identities. |
| **AD domain-dominance detection** | admin-facing | Remote code execution on DCs, DCShadow, malicious DC replication, Golden Ticket activity. |
| **Detection for human and non-human identities** | admin-facing | Service accounts, synchronization accounts, applications. |
| **Investigation context & identity hunting / advanced hunting** in the Microsoft Defender portal | admin-facing | Affected identities, related activity, attacker techniques; identity entities queryable for hunting across cloud/on-prem/hybrid users. |
| **Correlation into unified incidents in Microsoft Defender XDR** | admin-facing | Identity signals correlated with endpoint, email, SaaS, cloud-workload signals. |
| **Remediation / response actions on compromised identities** from the Defender portal | admin-facing | |
| **Syslog security-alert forwarding** | admin-facing | v2.x sensor only — v3.x does not support syslog notifications (see Limits). |
| **Identity-source coverage** — on-prem AD DS, AD FS, AD CS, Entra Connect, Entra ID and third-party IAM (e.g., Okta) | admin-facing | AD sources via sensors; Entra ID / third-party IAM via API connectors. |

## Limits / thresholds & sensor constraints (exact values — these are features)

- **v2.x sensor:** supports DCs on Windows Server 2016 or earlier and non-DC AD FS/AD CS/Entra Connect servers. Requires Windows Server 2016 / 2019 (with KB4487044, build 17763.316+) / 2022 / 2025, .NET Framework 4.7+, minimum **6 GB free disk** (10 GB recommended), **2 cores + 6 GB RAM** on the DC.
- **v3.x sensor** (recommended for Windows Server 2019+ DCs): requires Windows Server 2019+, the **March 2026 or later** cumulative update, and Defender for Endpoint onboarded on the same server. v3.x does **not** support VPN integration, syslog notifications, port mirroring, or migrating Windows Server 2025 DCs from v2.x.
- **Network:** DCs must reach the Defender for Identity cloud service — open `*.atp.azure.com` on **port 443**.
- **Assessment scoping:** certificate-authority assessments require a sensor on an AD CS server; hybrid security recommendations require a sensor on an Entra Connect server; certificate-template assessments are available to all customers with AD.

## Distinct from Entra ID Protection (do not conflate)

Defender for Identity protects **on-premises Active Directory** identities (and synced/AD FS/AD CS signals) via sensors. [[microsoft-entra-id-p2]] Identity Protection protects **cloud** Entra ID accounts via sign-in/user risk. They are complementary, not substitutes — Microsoft directs cloud-only environments to Entra ID Protection and hybrid/on-prem-AD environments to Defender for Identity. (At the E3 → E5 boundary, both are gained: Entra ID P2 via `entra-id-p1--entra-id-p2`, Defender for Identity via this delta.)

## Not affected by this delta (the absence boundary)

A tenant with only cloud-native Entra ID accounts gains little practical value from this workload — see the hard scoping blocker in delta-admin-impact.md. The cloud-identity-risk capability for that scenario lives in [[microsoft-entra-id-p2]], not here.

## Citations

Derived from validated plan research; underlying Microsoft sources are cited there. Primary sources:

| Claim | Source | Accessed |
|---|---|---|
| Capabilities: posture assessments via Secure Score, LMP analysis, behavioral threat detection (recon/compromised credentials/lateral movement/domain dominance), human & non-human identities, investigation/hunting, unified incidents, remediation; protects on-prem AD + Entra-synced accounts; cloud-only → use Entra ID Protection | https://learn.microsoft.com/defender-for-identity/what-is | 2026-06-19 |
| Sensors on all DCs incl. RODCs; v2.x sensor on AD FS/AD CS/Entra Connect non-DC servers | https://learn.microsoft.com/defender-for-identity/deploy/deploy-defender-identity | 2026-06-19 |
| v3.x sensor requirements: Windows Server 2019+, March 2026 CU, Defender for Endpoint onboarded; no VPN/syslog/port-mirroring; no 2025 DC migration from v2.x | https://learn.microsoft.com/defender-for-identity/deploy/deploy-sensor-v3 | 2026-06-19 |
| Posture assessments require a Defender for Identity license; CA assessments need AD CS sensor; hybrid recommendations need Entra Connect sensor | https://learn.microsoft.com/defender-for-identity/security-assessment | 2026-06-19 |
| Service plan `ATA` = Microsoft Defender for Identity; present in M365 E5, EMS E5, F5 Security; NOT in Business Premium or E3 | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |
| `SPE_E3` composition carries no Defender for Identity (`ATA`) service plan — E3 side is genuinely absent | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-06-23 |
| Microsoft Defender Suite for Business Premium add-on (BP base required) layers Entra ID P2, Defender for Identity, MDE Plan 2, MDO Plan 2, Defender for Cloud Apps onto Business Premium | https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/add-defender-suite-business-premium | 2026-06-24 |

*Created 2026-06-23 — validated 2026-06-23 (maintainer sign-off). BP-reachability correction added 2026-06-24 (maintainer sign-off). Re-verify after 2026-12-23.*
