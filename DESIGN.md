# Design System

The authoritative design spec for the **Microsoft Licensing Decoder**, for people and for coding agents (Cursor, Claude Code, Codex). Token values live in `app/globals.css` (`:root` for light mode, `.dark` for dark mode), are exposed in `@theme inline`, and are mirrored in `tailwind.config.ts`.

The **default theme** is derived from the Vercel-inspired `DESIGN.md` in [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) by VoltAgent: Geist type, ink on near-white, hairline borders, pill buttons, quiet cards. It is not affiliated with Vercel. Forks can replace it with any DESIGN.md (`npm run theme`, see `docs/developer/theming.md`). The rules in sections 3 to 6 hold under every theme.

## 1. Intent

- **Quiet surfaces, loud data.** Neutral chrome (white, near-black, one gray ladder) so the plan differences, status glyphs and category colors carry the page.
- **Color identifies.** A category color means one workload family and nothing else. Status has its own colors and glyphs and never borrows an identity color.
- **Themeable by construction.** Components read tokens; they never hard-code the default theme's values or shapes.

## 2. Default theme

| Role | Light | Dark |
|---|---|---|
| Page `--page` | `#FAFAFA` | `#0A0A0A` |
| Surface, cards `--surface` | `#FFFFFF` | `#111111` |
| Border `--border` | `#EBEBEB` | `#2E2E2E` |
| Text `--foreground` | `#171717` | `#EDEDED` |
| Secondary text `--muted-foreground` | `#4D4D4D` | `#A1A1A1` |
| Links, focus `--accent-text`, `--accent` | `#0761D1` | `#52A8FF`, `#3291FF` |
| Primary button `--button-primary-*` | `#171717` on white text | `#EDEDED` with `#0A0A0A` text |
| Page header `--header-*` | white, ink text, hairline bottom border | `#0A0A0A`, light text, hairline |

- **Type:** Geist for everything (`--brand-font-sans`, `--brand-font-display`), Geist Mono for SKUs and code. Headlines 600 weight, `-0.04em` tracking (`--display-*`).
- **Shapes:** pill buttons (`--button-radius: 100px`, `--button-min-height: 2.5rem`), cards 12px (`--card-radius`), radius scale 6 / 8 / 12 / 16px, circular identity marks (`--mark-radius`).
- **Depth:** cards sit on the page with a hairline and a barely-there shadow in light mode (`--card-shadow`); flat in dark mode.
- **Modules:** Compare ink (`#171717`, light ink in dark mode), Advise blue `#0070F3`, Visualize violet `#7928CA`.

## 3. Identity colors

### 3.1 Who owns which line

`lib/lineIdentity.ts` is the only file that maps a concept to a line and a letter. A family shares one color; the letter identifies the category.

| Family | Line | Categories (letter) | Default color |
|---|---|---|---|
| Productivity | `--line-blue` | Office Applications (A), Cloud Storage (O), SharePoint (P) | `#0070F3` blue |
| Communication | `--line-brown` | Email & Calendar (E), Microsoft Teams (T) | `#FF0080` pink |
| Identity & endpoints | `--line-yellow` | Identity & Access (I), Intune (N), Windows Licensing (W) | `#F9CB28` yellow |
| Security | `--line-purple` | Microsoft Defender (D) | `#7928CA` violet |
| Compliance | `--line-turquoise` | Microsoft Purview (G) | `#29BC9B` teal |
| Data, AI & automation | `--line-lime` | Analytics (B), Automation (F), Copilot (Q) | `#A3D930` lime |

Add-ons take the color of the family they restore: Security (S) purple, Compliance (C) turquoise, Teams Phone (V) brown. Letters form one namespace; no two concepts share a letter.

The line names are historical identifiers, not color descriptions: a theme recolors the six category lines (`npm run theme` picks them from the design's palette). Default category colors are hand-picked from the Vercel-inspired palette and kept clear of the status hues.

### 3.2 Reserved lines

`--line-red`, `--line-green`, `--line-orange`, `--line-gray` (unavailable, coming soon) and `--line-slate` (neutral) are never assigned to a category and never themed.

### 3.3 Marks

`components/IdentityMark.tsx` renders every colored identity mark: a solid fill with its letter, `brand-mark` corners (a circle by default), the line's `-ink` color for the letter. A mark never changes color with status, never fades, and never gets a border, shadow or gradient. Unavailable means `--line-gray`. Every mark has an accessible name.

## 4. Status

Status is never an identity mark. It uses the glyphs `+ ~ ! ≠ =`, the `--status-*-text` tokens for text, the `--semantic-*` fills with `--ink-on-*` text for solid labels (`lib/solidFill.ts`), and the risk callout. Status colors are the same under every theme.

## 5. Components

All components read the tokens through the `brand-display`, `brand-button`, `brand-card` and `brand-mark` classes (`app/globals.css`) and `var(--…)` utilities.

- **Page header** (`components/migration/ComparisonSiteHeader.tsx`) and **header band** (`components/HeaderBand.tsx`): `--header-*` colors, `brand-display` title. One page header per page. No decorative rules or stripes.
- **Buttons** (`components/Button.tsx`): `brand-button`; primary uses `--button-primary-*`.
- **Cards** (module cards, panels): `brand-card` with `--card-padding`; card title bands use `--card-band-*`.
- **Risk callout** (`components/CalloutCard.tsx`): a `brand-card` with a 1.5px outline in the severity color and a solid severity label ("Risk of Change · Low") in a header row. No tinted body. One callout per view.
- **Sidebar** (`components/LicensingSidebar.tsx`): module marks (`components/SidebarModuleMark.tsx`) in module colors; keep every `.sidebar-*` transition class and the `SidebarCollapseProvider` behavior.
- **Arrows** (`components/ArrowGlyph.tsx`): drawn in `currentColor`, hidden from assistive tech because nearby words carry the meaning.

## 6. Rules

**Do**

- Read colors, radii, fonts and spacing from tokens. Add a token (with a default in `:root`) when a component needs a new themeable value.
- Map concepts to lines and letters only in `lib/lineIdentity.ts`.
- Express status with glyph, status text color and the callout.
- Pair every mark and arrow with visible text or a tooltip.
- Check WCAG AA in both modes (4.5:1 text, 3:1 UI) and run `make ci`.

**Don't**

- Write raw hex outside `app/globals.css` and the generated `app/theme.css` (a test enforces this; the theme generator's `lib/design*.ts` files are allowlisted).
- Bake a theme's look into a shared component (fixed colors, decorative shapes, one-off radii).
- Assign a reserved line to a category, or change a mark's color for status.
- Use gradients, glows, or uppercase monospace labels.
- Touch `data/` or infrastructure for a design change.
