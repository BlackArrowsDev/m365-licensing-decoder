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

- Components read tokens (`brand-display`, `brand-button`, `brand-card`,
  `var(--header-*)`, `var(--card-*)`, `var(--module-*)`, `var(--line-*)`). Never hard-code
  a theme's colors, radii, fonts or decorative shapes in a shared component.
- No raw hex outside `app/globals.css` (and the generated `app/theme.css`).
- Line colors come only from `lib/lineIdentity.ts`. The six category lines are
  theme tokens; `--line-red`, `-green`, `-orange`, `-gray`, `-slate` are reserved (status,
  unavailable) and never themed or assigned to a category.
- No letter marks anywhere, no colored side bars on rows, no colored pills behind nav words.
  Navigation is one sticky top nav (`SiteTopNav`): plain-text wordmark, repo link, modules as
  plain words, report and theme actions on the right. There is no sidebar. Status is never a
  mark. Difference glyphs `+ ~ ! ≠ =` use `--status-*-text`. Inclusion and risk
  labels and impact tags use theme fills from `lib/solidFill.ts` and the risk
  callout. See impact uses `--foreground`.
- Marks never change color with status, never fade, never get borders, shadows or gradients.
- Risk callout (`CalloutCard`): `brand-card`, 1.5px theme outline, solid severity label in a
  header row, no tinted body.
- One page header per page; no decorative rules or stripes.
- Keep: the theme toggle and the `--site-header-height` publishing in `SiteTopNav`.
- Check WCAG AA in both modes and run `make ci`.
- If the spec does not cover a case, stop and ask. A design change never touches `data/`.
