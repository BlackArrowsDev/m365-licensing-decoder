# Teams Phone Standard for Frontline Workers Add-on

**Exact Microsoft name:** Microsoft Teams Phone Standard for Frontline Workers.
**Type:** Add-on (single-entitlement). Grants the Microsoft 365 Phone System application to a Frontline user. Family: Frontline. See [[bundle-families]].
**SKU identifier:** SKU part name `MCOEV` (shared with the standard Teams Phone Standard license; distinguished by the Frontline-eligible product wrapper).
**Purpose of this file:** composition only. Component features are **not** re-documented here. Source: Microsoft Teams add-on licensing docs, accessed 2026-07-05.

> **Status:** Staged research, **not validated** (2026-07-05).

---

## Composition

| Workload | Base F1/F3 state (from-key) | With add-on (to-key) | sku | Reuses plan delta |
|---|---|---|---|---|
| Voice — calling (PBX) | `none` (F base has no Phone System) | `teams-phone` | `MCOEV` | `none--teams-phone` (existing) |

Single entitlement: the Microsoft 365 Phone System application (Teams PBX). Delta content reuses the existing [[microsoft-teams-phone]] plan and the `none--teams-phone` building block.

---

## Prerequisites (blockers)

1. **Base license:** assignable only to a user licensed with Microsoft 365 **F1/F3** or Office 365 F3. Not valid on any non-Frontline base. Hard blocker per assignment. See [[prerequisite-patterns]].
2. **PSTN connectivity is separate:** the add-on grants PBX/Phone System only. Making/receiving external calls requires a PSTN option — Microsoft Calling Plan, Operator Connect, or Direct Routing — each a further purchase/config. Not included.
3. **Frontline Worker use rights** apply (screen < 10.9" / shared-device eligibility), same as the F base.

---

## Cross-bundle nuances (critical for the app)

- Frontline base Teams (F1/F3 with Teams) supports peer-to-peer VoIP within the org but **not** Teams Phone PBX/PSTN — this add-on is the only Frontline path to Teams Phone. E3/E5 users use the standard Teams Phone Standard license instead (different eligibility).
- Distinct from **Teams Shared Device** and **Teams Rooms** licenses (common-area phones / room systems) — those are device-account licenses, not user Frontline add-ons.

---

## Citations
| Claim | Source | Accessed |
|---|---|---|
| Teams Phone Standard for Frontline Workers requires M365 F1/F3 or O365 F3 prerequisite; grants Phone System; SKU part `MCOEV` | https://learn.microsoft.com/microsoftteams/teams-phone-licensing | 2026-07-05 |
| Frontline base can add the Frontline Teams Phone license; PSTN connectivity separate; Frontline Worker eligibility rules | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |

*Created 2026-07-05. Staged research — NOT validated. Re-verify after 2027-01-05.*
