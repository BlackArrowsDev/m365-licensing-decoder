# Bundle-feature deltas

Deltas for **bundle-level entitlements** — features tied to a bundle tier rather than to a named component-plan SKU — that differ **within a single family** (so a family delta does not apply).

Established 2026-06-17 (see docs/decisions/2026-06-17-composition-keys-and-delta-naming.md).

## What lives here

Entitlements with their own Microsoft service-plan ID but no standalone purchasable plan. Within the Business family these are gained at Standard → Premium:

- `none--windows-business/` — Windows 10/11 Business OS step-up entitlement (`WINBIZ`)
- `none--wufb-deployment-service/` — Windows Update for Business Deployment Service (`WINDOWSUPDATEFORBUSINESS_DEPLOYMENTSERVICE`), delivered via Windows Autopatch; reframe verified 2026-06-18 (Intune + Entra ID P1 + Autopatch entitlement, all in Business Premium)

## What does NOT live here

- Component-plan tier changes → `research/deltas/plans/`
- Cross-family differences (Business ↔ Enterprise) independent of any plan → `research/deltas/families/`
- **Bundle-to-bundle comparisons** — these are never stored anywhere; they are derived at runtime (CLAUDE.md). Each folder here is keyed to a single entitlement, not a pair of bundles.

## Structure

Same three files and the same `[from-key]--[to-key]` naming as plan deltas:

```
none--windows-business/
  ├── delta-summary.md
  ├── delta-admin-impact.md
  └── delta-user-impact.md
```
