---
delta_type: plan
workload: Office apps — Premium activation & capabilities
from_key: none
from_sku: ""
to_key: office-shared-computer-activation
to_sku: OFFICE_SHARED_COMPUTER_ACTIVATION
direction: neutral
source_plan_file: research/plans/microsoft-365-apps-for-business.md
status: validated
validated_by: maintainer (sign-off 2026-06-18)
validated: 2026-06-18
related_capabilities:
  - VDI / desktop virtualization use rights (no separate SKU; Premium entitlement)
  - Manual sensitivity labeling in Office apps (rides on AIP P1 — see cross-reference)
---

# Delta: (none) → Office Shared Computer Activation (Business Premium Apps capabilities)

**What this is:** the Apps-capability step-up gained at Standard → Premium. The same `OFFICE_BUSINESS` desktop suite is present in both, but **Business Premium unlocks capabilities Standard lacks**. This delta is **anchored on Shared Computer Activation** (`OFFICE_SHARED_COMPUTER_ACTIVATION`, the one capability with its own service-plan SKU) and folds in the related Premium-tier Apps capabilities that have no separate SKU (per the 2026-06-17 decision, option a).

Feature definitions are not restated — see [[microsoft-365-apps-for-business]] §"Present in Business PREMIUM only."

## Capabilities gained (Standard Apps → Premium Apps)

| Capability | Classification | SKU anchor |
|---|---|---|
| **Shared Computer Activation (SCA)** — RDS/VDI/multi-user-per-device activation | admin-facing | `OFFICE_SHARED_COMPUTER_ACTIVATION` |
| **Desktop virtualization (VDI) use rights** | admin-facing | none (Premium entitlement) |
| **Manual sensitivity labeling in Office apps** | both | none (rides on AIP P1) |
| **"Tap to find and reuse content"** | user-facing | none |
| **Support for blocking cloud-based file storage** | admin-facing | none |

> **Anti-double-count (manual sensitivity labeling):** the labeling *entitlement* is documented in `azure-rms-basic--azure-information-protection-p1`. It appears here only because the **Office-app surface** for manual labeling is a Premium Apps capability that rides on AIP P1. When deriving a Standard→Premium comparison, count the labeling capability **once** — attribute the entitlement to the AIP delta and the in-app surface to this one; do not sum them as two separate gains.

## Why this is its own delta (not part of `office-for-the-web--microsoft-365-apps-for-business`)

The Basic→Standard delta adds the desktop suite. This delta adds Premium-only *capabilities on that same suite*. They are different boundaries: a Standard tenant already has the desktop apps but **not** SCA/VDI/labeling. Keeping them separate prevents attributing Premium capabilities to a Basic→Standard move.

## Not affected by this delta

Apps-for-enterprise capabilities (3D Maps, Power Query, full client-app GPO, roaming settings, InfoPath, **automatic** sensitivity labeling) are **not** in Business Premium — they require E3/E5. Those belong to `microsoft-365-apps-for-business--microsoft-365-apps-for-enterprise`. See [[microsoft-365-apps-for-business]] §"Features NOT included."
