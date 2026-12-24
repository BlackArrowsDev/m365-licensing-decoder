---
delta_type: plan
workload: Device & app management
from_key: intune-plan-1
from_sku: INTUNE_A
to_key: intune-plan-2
to_sku: (composite — discrete service plans per bundle; see research/plans/microsoft-intune-plan-2.md)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
flag: RH/AA attribution RESOLVED 2026-07-16 — modeled as Plan 2 (maintainer sign-off); the Intune add-ons capability table has since been removed from Learn, so no conflicting source remains.
---

# Delta: Microsoft Intune Plan 1 → Microsoft Intune Plan 2

**What this is:** the device-and-app-management-workload diff between a bundle carrying **Intune Plan 1** (`INTUNE_A`, in Business Premium, and pre-July E3/E5) and one carrying **Intune Plan 2**. This is the reusable building block for every transition where the Intune tier steps P1 → P2 — most importantly **into Microsoft 365 E3 post-2026-07-01** (E3 now carries Plan 2). It does **not** cover the three Suite-only capabilities that separate E3 from E5 — those are their own `none--<capability>` deltas (see boundary below).

Feature definitions are not restated — see [[microsoft-intune-plan-2]] (§"Capabilities ADDED over Intune Plan 1").

## Capabilities gained (Intune Plan 1 → Plan 2)

| Capability | Classification |
|---|---|
| **Remote Help** — cloud, RBAC-controlled remote help-desk sessions (view / take control) for enrolled and, per platform, unenrolled devices | both (user receives the session; admin/helper drives it) |
| **Advanced Analytics** — device query (near-real-time on-device querying), resource performance, anomaly detection, battery health, richer endpoint analytics beyond Plan 1's basic reporting | admin-facing |
| **Microsoft Tunnel for Mobile Application Management (Tunnel for MAM)** — extends the Tunnel VPN gateway to Android/iOS devices **not** enrolled in Intune (MAM-only access to on-prem resources) | admin-facing |
| **Firmware-over-the-air (FOTA) update** — remote firmware updates to supported Android devices, no user action | admin-facing |
| **Specialty / specialized device management** — AR/VR headsets, large smart-screen devices, conference-room/meeting devices | admin-facing |

### Attribution — RESOLVED 2026-07-16 (maintainer sign-off)

Remote Help and Advanced Analytics are modeled as **Intune Plan 2**, per the Intune plan-definition page + planning guide (which win over the former add-ons capability table under the CLAUDE.md source hierarchy). Confirmed on the 2026-07-16 live re-verify: the Intune **add-ons capability table has since been removed from Learn** (the page now redirects to `/intune/fundamentals/advanced-capabilities`, which has no per-tier columns), so **no conflicting source remains**. The prior "if resolved the other way" scenario (RH + AA moving to Suite-only) is closed. See [[2026-07-09-intune-suite-and-packaging-modeling]] and [[microsoft-intune-plan-2]].

## Limits / thresholds

- **Remote Help** in Plan 2 covers the helper and sharer licensing that the standalone product otherwise requires; **not available on GCC High / DoD**.
- **Advanced Analytics:** some features (Device query, Resource performance) are **unavailable in DoD**.

## Prerequisite coupling (see delta-admin-impact.md)

- Inherits all **Intune Plan 1 prerequisites** — per-user/device Intune license; **Entra ID P1/P2** for Conditional Access on device compliance. See [[microsoft-intune-plan-1]] and [[prerequisite-patterns]].
- **Remote Help:** enrolled devices must be **Entra-registered**; supported platform.
- **Advanced Analytics:** endpoint analytics must be configured; Windows devices **Intune-managed or co-managed, Entra joined or hybrid joined**.

## Not affected by this delta (define the E3→E5 boundary)

The three **Suite-only** Intune capabilities — **Endpoint Privilege Management, Microsoft Cloud PKI, Enterprise App Management** — are **not** in Plan 2. Post-2026-07-01 they are the **E3 → E5 Intune differentiators** and are modeled as separate `none--endpoint-privilege-management`, `none--microsoft-cloud-pki`, and `none--intune-enterprise-app-management` deltas. See [[microsoft-intune-plan-2]] (§"NOT in Plan 2 — Suite-only").

## Reuse / reversal

- **Reused by:** any transition stepping Intune P1 → P2 — chiefly **Business Premium → M365 E3** (post-July) and any move into E3/E5.
- **Reversal (P2 → P1):** the same folder serves the downgrade direction (loss of the five capabilities above); see delta-user-impact.md for removal severity.
