# Microsoft 365 F5 Security Add-on

**Exact Microsoft name:** Microsoft 365 F5 Security Add-on.
**Type:** Add-on composition (not a standalone bundle). Layers onto a Microsoft 365 **F1/F3** (Frontline) base. Family: Frontline. See [[bundle-families]].
**SKU identifiers:** `SPE_F5_SEC` (`67ffe999-d9ca-49e1-9d2c-03fb28aa7a48`). Combined variant: `SPE_F5_SECCOMP` (Microsoft 365 F5 Security + Compliance, `32b47245-eb31-44fc-b945-a8b1576c439f`).
**Purpose of this file:** composition only. Component-plan features are **not** re-documented here. Source: Microsoft licensing service-plan reference, accessed 2026-07-05.

> **Modeling:** per the 2026-07-05 scope decision and the Business Premium add-on precedent (docs/decisions/2026-06-24), F5 add-ons are modeled as add-on compositions layered on a base — not standalone bundles, and never as bundle-to-bundle files. The workloads gained **reuse existing plan-level delta building blocks**; this file records the add-on's composition and the from-side (F1/F3 base) for each workload.

> **Status:** Staged research, **not validated** (2026-07-05).

---

## Composition — what F5 Security layers onto the F1/F3 base

| Workload | Base F1/F3 state (from-key) | With F5 Security (to-key) | sku | Reuses plan delta |
|---|---|---|---|---|
| Identity (privileged/risk) | `entra-id-p1` | `entra-id-p2` | `AAD_PREMIUM_P2` | `entra-id-p1--entra-id-p2` |
| Endpoint security | `none` (F base has no MDE) | `defender-for-endpoint-plan-2` | `WINDEFATP` | `none--defender-for-endpoint-plan-2` *(open build item)* |
| Email/collab security | `none` (F base has no MDO) | `defender-for-office-365-plan-2` (+ P1) | `THREAT_INTELLIGENCE` (+ `ATP_ENTERPRISE`) | `none--defender-for-office-365-plan-2` (P1 via `none--defender-for-office-365-plan-1`) |
| Identity threat detection | `none` | `defender-for-identity` | `ATA` | `none--defender-for-identity` |
| Cloud-app security | `cloud-app-discovery` | `defender-for-cloud-apps` (full CASB) | `ADALLOM_S_STANDALONE` | `cloud-app-discovery--defender-for-cloud-apps` |
| XDR | `none` | `microsoft-365-defender` (XDR portal/incidents) | `MTP` | (part of the MDO/MDE deltas) |

This is the **E5 Security spine** delivered onto a Frontline base. Component set matches the Microsoft 365 E5 Security add-on: Entra ID P2, MDE (P2), MDO P1+P2, MDCA, MDI, M365 Defender.

---

## Cross-bundle nuances (critical for the app)

- **F5 Security is the security-only bridge** for Frontline, exactly as Defender Suite for Business Premium is for BP (docs/decisions/2026-06-24). "Frontline can't reach enterprise-class security" is **false** where F5 Security applies.
- The from-side for endpoint/email/identity is **`none`** (Frontline base has no MDE/MDO/MDI), unlike E3→E5 where MDE steps P1→P2. So Frontline + F5 Security is a **larger** security gain than E3→E5 on those workloads (none → P2 vs P1 → P2).
- Requires an F1/F3 base per assignment — carries the same Frontline Worker use rights. See [[prerequisite-patterns]].

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| `SPE_F5_SEC` roster: M365 Defender (MTP), MDO P1 (ATP_ENTERPRISE), MDO P2 (THREAT_INTELLIGENCE), MDE (WINDEFATP), Entra ID P2 (AAD_PREMIUM_P2), MDCA (ADALLOM_S_STANDALONE), MDI (ATA) | https://learn.microsoft.com/entra/identity/users/licensing-service-plan-reference | 2026-07-05 |
| Defender for Endpoint P2 / Defender for Identity included in FLW/F5 Security | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description | 2026-07-05 |
| F5 Security + Compliance layers on M365 F1/F3 base | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |

*Created 2026-07-05. Staged research — NOT validated. Re-verify after 2027-01-05 (aligns with the security re-verify cadence).*
