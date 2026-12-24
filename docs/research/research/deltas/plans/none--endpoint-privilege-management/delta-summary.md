---
delta_type: plan
workload: Device & app management
from_key: none
from_sku: ""
to_key: endpoint-privilege-management
to_sku: (Intune Suite capability — service-plan string confirmed at bundle-composition build)
direction: upgrade
source_plan_file: research/plans/microsoft-intune-plan-2.md
status: validated
validated_by: maintainer (sign-off 2026-07-16)
validated: 2026-07-16
built: 2026-07-15
flag: RESOLVED at the 2026-07-16 validation — the EPM overview + policy pages (epm/overview, create-elevation-rules, manage-support-approvals, manage-elevation-settings, monitor-reports) loaded and CONFIRMED the capabilities and the Suite-only entitlement (the 2026-07-15 build-time fetch timeout is cleared). Residual: the exact enumerated elevation-type set and macOS platform coverage were not individually enumerated — re-check at the next full re-verify.
---

# Delta: (none) → Endpoint Privilege Management

**What this is:** the device-and-app-management diff where the lower bundle has **no** Endpoint Privilege Management (EPM) and the higher bundle adds it. Post-2026-07-01, Microsoft 365 E3 carries **Intune Plan 2** but **not** the three Intune Suite-only capabilities; Microsoft 365 E5 adds them. EPM is one of those three **E3 → E5 Intune differentiators**. It is the reusable building block the app joins to whenever a bundle pair is `none` vs. `endpoint-privilege-management` — chiefly the **E3 → E5** transition. This delta does **not** cover the Plan 1 → Plan 2 step (Remote Help, Advanced Analytics, Tunnel-for-MAM, FOTA, specialty devices) — that is its own delta.

> **`from_key: none` modeling note.** EPM is **wholly absent** in Microsoft 365 E3 (E3 = Intune Plan 2, which does not include the Suite-only capabilities) and **present** in Microsoft 365 E5 (Suite-equivalent). There is no lower-tier "basic EPM" baseline that persists across the boundary — the capability does not exist below E5 unless purchased as the Intune Suite or the standalone EPM add-on. Because the workload is genuinely absent on the low side (not a present-but-lesser tier), `from_key` is `none`, not a baseline SKU. See [[microsoft-intune-plan-2]] (§"NOT in Plan 2 — Suite-only") and [[2026-07-09-intune-suite-and-packaging-modeling]].

Feature definitions are not restated — see [[microsoft-intune-plan-2]].

## Capabilities gained (none → +EPM)

| Capability | Classification |
|---|---|
| **Run standard users without local admin** — de-privilege the broad user base to standard-user while still allowing approved elevations (Zero Trust / least-privilege posture) | admin-facing (users feel elevation prompts) |
| **Elevation rules policies** — identify specific files/scripts by attributes (file name, path, and other criteria) and proxy the target to run with administrator privileges on the device | admin-facing |
| **Elevation settings policies** — define elevation conditions and behavior for the device (policy-based control of when/how elevation is allowed) | admin-facing |
| **On-demand / just-in-time elevation** — users trigger specific IT-approved binaries or scripts to elevate temporarily rather than holding standing admin rights | both (user initiates the elevation; admin authors the rule) |
| **Support-approved elevation requests** — users request elevation for a file and an admin/help-desk approves or denies per request | both (user requests; admin approves) |
| **Child-process control** — govern how child processes spawned by an elevated application are handled | admin-facing |
| **EPM reporting / monitoring** — elevation reports and monitoring of EPM policy activity | admin-facing |

## Limits / thresholds

- **Two policy types** carry EPM: **elevation rules policies** (per-file/script rules) and **elevation settings policies** (device-level elevation behavior). [[microsoft-intune-plan-2]]
- **Elevation actions / types** — EPM supports multiple elevation behaviors including **support-approved** (per-request admin approval) elevation; the exact enumerated set of elevation types (e.g., automatic / user-confirmed / support-approved) remains to be individually enumerated against the elevation-settings page at the next full re-verify (the 2026-07-16 validation confirmed the policy types and the support-approved flow, but did not enumerate every elevation type).
- **Platform:** EPM targets supported **Windows** devices enrolled in Intune. The current supported-platform matrix (and any macOS coverage) must be re-confirmed at build — not asserted here.
- **GCC High / DoD:** no sovereign-cloud gap is asserted (none confirmed from an official source at build time; do not infer). Re-check the EPM supported-configurations page at validation.

## Prerequisite coupling

- **Entitlement:** EPM requires the **Intune Suite** capability (present in E5) or the standalone EPM add-on. In-scope users/devices must be licensed for the capability. See [[microsoft-intune-plan-2]].
- **Inherits Intune Plan 1 / Plan 2 prerequisites** — a per-user/device **Intune license** for every managed endpoint, and **Entra ID P1/P2** where Conditional Access on device compliance is in force. See [[microsoft-intune-plan-2]] and [[prerequisite-patterns]].
- **Enrollment:** target devices must be **enrolled in Intune** and running a supported Windows version before EPM policies apply.

## Reuse / boundary

- **Reused by:** any bundle pair that is `none` vs. `endpoint-privilege-management` — chiefly **Microsoft 365 E3 → E5** (post-2026-07-01).
- **Sibling deltas (the other two Suite-only E3 → E5 differentiators):** `none--microsoft-cloud-pki` and `none--intune-enterprise-app-management`. Together with this delta they compose the full E3 → E5 Intune Suite gain.
- **Reversal (EPM → none):** the same folder serves the downgrade direction (loss of EPM); see delta-user-impact.md for removal severity.

## Citations

Derived from [[microsoft-intune-plan-2]]; underlying Microsoft sources are cited there. Primary:

| Claim | Source | Accessed |
|---|---|---|
| EPM = run a broad user base at least privilege while elevating selected tasks (Zero Trust); Suite-only capability | https://learn.microsoft.com/intune/epm/overview | 2026-07-09 |
| Elevation rules policies identify files/scripts by attributes (file name, path) and proxy the target to run with admin privileges | https://learn.microsoft.com/intune/epm/create-elevation-rules | 2026-07-15 |
| Support-approved elevation — users request file elevation, admin approves per request | https://learn.microsoft.com/intune/epm/manage-support-approvals | 2026-07-15 |
| Elevation settings / elevation behavior configuration | https://learn.microsoft.com/intune/epm/manage-elevation-settings | 2026-07-15 |
| EPM reporting / monitoring of elevation policies | https://learn.microsoft.com/intune/epm/monitor-reports | 2026-07-15 |
| July 2026 redistribution: E5/E7 add EPM (Suite-only; absent in E3) | https://learn.microsoft.com/intune/fundamentals/planning-guide#step-3---determine-costs-and-licensing | 2026-07-09 |

*Built 2026-07-15 — VALIDATED 2026-07-16 (maintainer sign-off) — full live re-verify vs Learn. Re-verify after 2027-01-09.*
