---
delta_type: plan
workload: Device & app management
from_key: none
from_sku: ""
to_key: microsoft-cloud-pki
to_sku: (Intune Suite capability — service-plan string confirmed at bundle-composition build)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
---

# Admin impact: (none) → Microsoft Cloud PKI

## Prerequisites / migration blockers (resolve first)

1. **Suite / E5 entitlement is the gate.** Cloud PKI is an Intune **Suite-only** capability — absent in E3 (Plan 2), present in E5. In-scope users/devices must be covered by the Suite/E5 entitlement before Cloud PKI can be configured. See [[microsoft-intune-plan-2]].
2. **Inherited Intune blocker — device enrollment.** Certificates are delivered to **Intune-enrolled** devices; unenrolled devices cannot receive Cloud PKI certificates via device certificate profiles. A per-user/device Intune license is required for every managed endpoint.
3. **Inherited CA-on-compliance blocker.** Where Conditional Access on device compliance is in scope, every affected user must hold **Entra ID P1/P2**. Cloud PKI does not change this. See [[prerequisite-patterns]] and the `entra-id-free--entra-id-p1` delta.
4. **Platform support.** Certificate deployment is limited to Intune-supported platforms — **flag: confirm the supported-platform list against the primary page at sign-off** (the page could not be fetched at build; do not infer).

## Reports to run before the transition

- **Existing PKI / NDES / SCEP inventory** — enumerate on-prem CA(s), NDES/SCEP connector servers, and any third-party CA integrations currently issuing device certificates.
- **Existing Intune certificate profiles** — SCEP, PKCS, and imported-PKCS profiles already deployed, and the devices/groups they target (this defines the migration surface).
- **Certificate dependency map** — which Wi-Fi, VPN, and certificate-based authentication scenarios rely on device certificates today (these are what a Cloud PKI migration must continue to satisfy).
- **Enrollment coverage** — confirm target devices are Intune-enrolled (unenrolled devices are out of scope for device certificate profiles).

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Create CA hierarchy | Create the Cloud PKI **root CA** and one or more **issuing CAs** in the Intune admin center. | https://learn.microsoft.com/intune/cloud-pki/ |
| Certificate profiles | Configure **SCEP / PKCS certificate profiles** that reference the Cloud PKI issuing CA and assign them to device groups. | https://learn.microsoft.com/intune/cloud-pki/ |
| Migrate deployment | Repoint certificate-dependent scenarios (Wi-Fi / VPN / cert-based auth) to Cloud PKI-issued certificates; retire on-prem NDES/SCEP only once coverage is confirmed. | https://learn.microsoft.com/intune/cloud-pki/ |
| Validate lifecycle | Confirm issuance, renewal, and revocation behave as expected before decommissioning on-prem PKI. | https://learn.microsoft.com/intune/cloud-pki/ |

## Citations

Claims derive from [[microsoft-intune-plan-2]]; primary sources listed there. Direct:

| Claim | Source | Accessed |
|---|---|---|
| Cloud PKI = managed cloud CA (root/issuing CAs; SCEP/PKCS issuance; renewal; revocation; removes on-prem NDES/PKI) | https://learn.microsoft.com/intune/cloud-pki/ | 2026-07-09 |
| Cloud PKI is a Suite-only capability (present E5, absent E3) | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-07-09 |
| Capability × plan matrix: Cloud PKI under Standalone/Suite | https://learn.microsoft.com/intune/fundamentals/advanced-capabilities | 2026-07-09 |
| Inherited CA-on-compliance floor (Conditional Access requires Entra ID P1 per user) | https://learn.microsoft.com/entra/identity/conditional-access/overview#license-requirements | 2026-05-28 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
