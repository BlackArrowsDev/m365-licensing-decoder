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

# Subway Design System

Source of truth: `DESIGN-subway.md` at the repo root. Read it in full before any styling,
color, typography or component change. This rule is the short guardrail; if the two
disagree, the spec wins and you say so.

The app borrows the NYC subway's design rules, not its artwork.

- A circle is always identity; status is never a circle. Colored circles come only from
  `components/subway/RouteBullet.tsx`. Status uses the glyphs `+ ~ ! ≠ =`, the
  `--status-*-text` tokens and the risk callout.
- Line colors and letters come only from `lib/lineIdentity.ts`. Never invent a line,
  letter or color mapping.
- No raw hex outside `app/globals.css` (and the generated `app/theme.css`). Use token classes or `var(--line-*)`.
- `--line-red`, `--line-green`, `--line-orange`, `--line-gray`, `--line-slate` are never
  category colors.
- Bullets never change color with status, never fade, never get borders, shadows or
  gradients. Unavailable means `--line-gray`.
- Sign band: black in both themes, 2px white rule 6px from the top, Inter Tight 700 white,
  Title Case, one per page header.
- Fonts: Inter Tight for display, Inter for body, Geist Mono for SKUs only.
- Rectangles everywhere except bullets: buttons 6px, tiles 4px, cards 8px. No `rounded-full` outside `RouteBullet`.
- Retired: gradient stripe, `--gradient-*`, `./LABEL` monospace headings, amber `#FBBF24`,
  pill buttons.
- Never mention the subway, MTA or NYC in the product; never reproduce an MTA mark, map,
  station name or real route presented as a route.
- Risk callout: card background is `--surface` for every severity, no tinted wash;
  the tongue label is centered on both axes; tongue geometry unchanged.
- Keep: the app logo (`AppLogo`), theme toggle, `.sidebar-*` transitions, the `CalloutCard` tongue
  geometry, `SidebarCollapseProvider` behavior.
- Check WCAG AA in both themes and run `make ci`.
- If the spec does not cover a case, stop and ask. A design change never touches `data/`.
