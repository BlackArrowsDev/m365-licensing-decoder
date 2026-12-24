---
paths:
  - "app/**/*.{tsx,ts,css}"
  - "components/**/*.{tsx,ts}"
  - "tailwind.config.ts"
  - "lib/lineIdentity.ts"
  - "lib/moduleColors.ts"
  - "lib/landingModules.ts"
  - "lib/solidFill.ts"
  - "lib/riskProfileFilter.ts"
  - "lib/migrationPresentation.ts"
---

# Design System

Source of truth: `DESIGN.md` at the repo root. Read it before any styling, color,
typography or component change. This rule is the short guardrail; if the two disagree,
the spec wins and you say so.

The default theme is Vercel-inspired (Geist, ink on near-white, hairlines, pill buttons).
Any DESIGN.md applied with `npm run theme` may replace it, so:

- Components read tokens (`brand-display`, `brand-button`, `brand-card`, `brand-mark`,
  `var(--header-*)`, `var(--card-*)`, `var(--module-*)`, `var(--line-*)`). Never hard-code
  a theme's colors, radii, fonts or decorative shapes in a shared component.
- No raw hex outside `app/globals.css` (and the generated `app/theme.css`).
- Line colors and letters come only from `lib/lineIdentity.ts`. The six category lines are
  theme tokens; `--line-red`, `-green`, `-orange`, `-gray`, `-slate` are reserved (status,
  unavailable) and never themed or assigned to a category.
- Identity marks (`components/IdentityMark.tsx`, `brand-mark`) are identity only; status is
  never a mark. Status uses the glyphs `+ ~ ! ≠ =`, `--status-*-text`, solid fills from
  `lib/solidFill.ts` and the risk callout.
- Marks never change color with status, never fade, never get borders, shadows or gradients.
  Unavailable means `--line-gray`.
- Risk callout (`CalloutCard`): `brand-card`, 1.5px severity outline, solid severity label in a
  header row, no tinted body.
- One page header per page; no decorative rules or stripes.
- Keep: the app logo (`AppLogo`), theme toggle, `.sidebar-*` transitions,
  `SidebarCollapseProvider` behavior.
- Check WCAG AA in both modes and run `make ci`.
- If the spec does not cover a case, stop and ask. A design change never touches `data/`.
