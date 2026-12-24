# Microsoft Defender for Endpoint Plan 1

**Exact Microsoft name:** Microsoft Defender for Endpoint Plan 1 — service plan `MDE_LITE` (GUID `292cc034-7b7c-4950-aaf5-943befd3f1d4`; friendly name "Microsoft Defender for Endpoint Plan 1"). The standalone SKU `DEFENDER_ENDPOINT_P1` also bundles `MDE_SecurityManagement` / `Intune_Defender` (GUID `1689aade-3d6a-4bfc-b017-46d2672df5ad`). **Legacy name(s):** formerly marketed as "Microsoft Defender ATP Plan 1" / "Microsoft Defender for Endpoint P1."
**Type:** Component plan (canonical). Authoritative feature set for Defender for Endpoint Plan 1 wherever it appears (Microsoft 365 E3 / A3 / G3, and the standalone MDE Plan 1 user subscription). **Not** in any Business-family bundle — Business Premium carries [[microsoft-defender-for-business]], not MDE P1.
**Classification reference:** [[feature-classification]] — endpoint security is predominantly admin-facing (policy/config/monitoring); user-visible surfaces are web-content-filtering/web-threat block pages and antivirus prompts.

> **Scope notes — two delta axes, one of which is the project's headline downgrade trap.**
> 1. **CRITICAL cross-bundle nuance — Business Premium → M365 E3 is an endpoint DOWNGRADE.** Business Premium includes [[microsoft-defender-for-business]], which is "MDE Plan 1 PLUS several Plan 2-class features" (EDR optimized, automated investigation & remediation, automatic attack disruption, core vulnerability management, threat analytics optimized, monthly security summary reporting). M365 E3 carries only **MDE Plan 1** (service plan `MDE_LITE`), which **lacks all of those**. So moving Business Premium → E3 **loses** EDR, AIR, attack disruption, vulnerability management, and threat analytics on the endpoint dimension. A higher-priced bundle is **not** a superset here. See "Features NOT included" below and [[microsoft-defender-for-business]] scope note 3.
> 2. **Upward: MDE Plan 1 → MDE Plan 2.** Plan 2 (in M365 E5 / A5 / G5) adds EDR, AIR, threat & vulnerability management, threat analytics, advanced hunting, sandbox/deep analysis, Microsoft Threat Experts, 6 months of data retention, and live response — the endpoint half of the E3 → E5 (and the clean Business Premium → E5) story. Documented in [[microsoft-defender-for-endpoint-plan-2]].
> 3. **Onboarding is a prerequisite for any protection** (device must be onboarded before policy applies). See Prerequisites.

---

## Features INCLUDED in Defender for Endpoint Plan 1 (the E3-tier endpoint baseline)

### Next-generation protection — both (admin configures; user sees AV prompts/blocks)
- **Next-generation antivirus/antimalware** (Microsoft Defender Antivirus): behavior-based, heuristic, and real-time protection
- **Cloud-delivered protection** (near-instant detection and blocking of new and emerging threats)
- Dedicated protection and product updates, including Microsoft Defender Antivirus security-intelligence updates

### Attack surface reduction — admin-facing (some user-visible blocks)
- **Attack surface reduction (ASR) rules** (target risky software behavior used by attackers)
- **Ransomware mitigation via controlled folder access** (only trusted apps may access protected folders)
- **Device control** (block or allow removable peripherals/USB drives and files on removable media)
- **Web protection**: web threat protection (blocks phishing sites, malware vectors, exploit and low-reputation sites) **and** web content filtering (blocks sites by category — user-visible block pages)
- **Network protection** (prevents access to dangerous domains hosting phishing, exploits, malicious content)
- **Network firewall** (Windows Defender Firewall with advanced security — inbound/outbound traffic rules)
- **Application control** (run only trusted applications and code in the kernel; Windows 10 or later)

### Manual response actions — admin-facing
- **Run antivirus scan** on a device
- **Isolate device** (disconnect from the network while retaining connectivity to Defender for Endpoint)
- **Add a file indicator to block or allow** (block indicators prevent portable-executable files from being read/written/executed; allow indicators prevent block/remediation)

> Note: response in P1 is **manual only** — there is no automated investigation & remediation (AIR). AIR is a Plan 2 capability (see below).

### Centralized management — admin-facing
- **Microsoft Defender portal** (security.microsoft.com): view incidents and alerts, manage devices, view threat reports
- **Role-based access control (RBAC)** — fine-grained portal access. (Starting 2025-02-16, new MDE customers use Unified RBAC; existing customers keep current roles.)
- **Reporting**: Home page risk cards, Incidents & alerts, Action center (remediation history), Reports section
- **Integration with Microsoft Intune** for configuration
- **APIs** for workflow automation and custom-solution integration

### Platform support — admin-facing
- **Cross-platform**: Windows, macOS, iOS/iPadOS, Android

---

## Features NOT included in Plan 1 (TWO deltas — read both)

### A. What MDE Plan 1 LACKS vs [[microsoft-defender-for-business]] (drives the Business Premium → E3 DOWNGRADE)

| Feature absent in MDE P1 but present in Defender for Business | Impact of Business Premium → E3 | Classification |
|---|---|---|
| **Endpoint detection & response (EDR)** | Lost (DfB has EDR "optimized") | admin-facing |
| **Automated investigation and remediation (AIR)** | Lost (E3/MDE P1 is manual-response only) | admin-facing |
| **Automatic attack disruption** | Lost | admin-facing |
| **Threat & vulnerability management (core)** — software inventory, weaknesses, secure score, recommendations | Lost (DfB has core vuln mgmt) | admin-facing |
| **Threat analytics** | Lost (DfB has threat analytics "optimized") | admin-facing |
| **Monthly security summary reporting** | Lost | admin-facing |

> This is the project's "higher bundle is not a superset" case for endpoints. Business Premium (Defender for Business) → M365 E3 (MDE Plan 1) is a net **loss** of EDR, AIR, attack disruption, vulnerability management, and threat analytics. The clean upgrade that regains and exceeds these is M365 E5 ([[microsoft-defender-for-endpoint-plan-2]]). Source: the Defender for Business vs MDE comparison table, see [[microsoft-defender-for-business]].

### B. What MDE Plan 1 LACKS vs MDE Plan 2 (the E3 → E5 endpoint upgrade)

| Feature | Where it lives | Classification |
|---|---|---|
| Endpoint detection & response (EDR) | [[microsoft-defender-for-endpoint-plan-2]] (M365 E5) | admin-facing |
| Automated investigation and remediation (AIR) | MDE Plan 2 | admin-facing |
| Threat & vulnerability management (Defender Vulnerability Management core) | MDE Plan 2 | admin-facing |
| Advanced threat hunting (30-day query window) | MDE Plan 2 | admin-facing |
| Threat intelligence / threat analytics | MDE Plan 2 | admin-facing |
| Sandboxing (deep analysis) | MDE Plan 2 | admin-facing |
| Managed threat hunting service (Microsoft Threat Experts / Defender Experts) | MDE Plan 2 | admin-facing |
| Six months of data retention | MDE Plan 2 | admin-facing |
| Microsoft Secure Score for devices | MDE Plan 2 | admin-facing |

> Note: the **Simplified firewall and antivirus configuration for Windows** convenience is unique to Defender for Business and is in **neither** MDE P1 nor MDE P2 (per the Defender for Business comparison table — see [[microsoft-defender-for-business]]).

---

## Prerequisites / migration blockers

- **Device onboarding is required before any protection applies.** A device must be onboarded to Defender for Endpoint (via Intune, Group Policy, or other supported method) before policies take effect. Hard prerequisite for the workload to function.
- **Server protection is NOT included.** MDE Plan 1 protects client endpoints (Windows, macOS, iOS/iPadOS, Android). Windows/Linux **server** OSEs require a separate per-OSE server license (Microsoft Defender for Endpoint for Servers / Defender for Servers). Purchasing gate. See [[microsoft-defender-for-business]] server caveat for the SMB equivalent.
- **Application control** requires Windows 10 or later.
- **Conditional Access to act on device risk/compliance** requires Entra ID P1/P2 — present in E3 (which includes [[microsoft-entra-id-p1]]). Not an MDE-internal blocker but relevant to device-based CA. See [[prerequisite-patterns]].
- **No per-user license floor beyond the assigned MDE P1 SKU** to use P1 features themselves; advanced (P2) capabilities require the P2 SKU.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| MDE P1 capability list: next-gen protection, manual response actions (AV scan, isolate device, file block/allow indicators), ASR (ASR rules, controlled folder access, device control, web protection, network protection, network firewall, application control), centralized management (Defender portal, RBAC/URBAC, reporting, Intune integration, APIs) | https://learn.microsoft.com/defender-endpoint/defender-endpoint-plan-1 | 2026-06-19 |
| MDE P1 vs P2 feature comparison: EDR, AIR, threat & vulnerability management, advanced threat hunting, threat intelligence, sandboxing, managed threat hunting service, Microsoft Secure Score for devices = P2 only (❌ in P1); next-gen protection, ASR, manual response, centralized management, cross-platform = both | https://learn.microsoft.com/microsoft-365/education/guide/3-standard/security/standard-security-threat-protection#microsoft-defender-for-endpoint-plan-1-and-plan-2 | 2026-06-19 |
| MDE P1 in Microsoft 365 E3/A3/G3 and standalone; P1 = next-gen anti-malware, ASR rules, device control, endpoint firewall, network protection, application control | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-endpoint | 2026-06-19 |
| Defender for Business = MDE P1 features + several P2 features (EDR optimized, AIR, automatic attack disruption, core vuln mgmt, threat analytics optimized, monthly summary) — basis of the Business Premium → E3 downgrade; MDE P1 lacks these | https://learn.microsoft.com/defender-business/mdb-overview#how-does-defender-for-business-compare-to-microsoft-defender-for-endpoint | 2026-06-19 |
| Service plan `MDE_LITE` (GUID `292cc034-7b7c-4950-aaf5-943befd3f1d4`) = "Microsoft Defender for Endpoint Plan 1"; present in SPE_E3 (M365 E3); standalone DEFENDER_ENDPOINT_P1 bundles MDE_LITE + MDE_SecurityManagement (`1689aade-3d6a-4bfc-b017-46d2672df5ad`) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference#overview | 2026-06-19 |

*Created 2026-06-19. To be staged to data/raw/. NOT validated — awaiting maintainer sign-off. Re-verify after 2026-12-19 (6-month rule).*
