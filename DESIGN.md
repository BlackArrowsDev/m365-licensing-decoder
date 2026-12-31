# Design System

The authoritative design spec for the **Microsoft Licensing Decoder**, for people and for coding agents (Cursor, Claude Code, Codex). Token values live in `app/globals.css` (`:root` for light mode, `.dark` for dark mode), are exposed in `@theme inline`, and are mirrored in `tailwind.config.ts`.

The **default theme** is derived from the Vercel-inspired `DESIGN.md` in [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) by VoltAgent: Geist type, ink on near-white, hairline borders, pill buttons, quiet cards. It is not affiliated with Vercel. Forks can replace it with any DESIGN.md (`npm run theme`, see `docs/developer/theming.md`). The rules in sections 3 to 6 hold under every theme.

## 1. Intent

- **Quiet surfaces, loud data.** Neutral chrome (white, near-black, one gray ladder) so the plan differences and status glyphs carry the page.
- **Color identifies.** A category color means one workload family and nothing else. Status glyphs keep their own text colors and never borrow an identity color.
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
| Top nav `--header-*` | white, ink wordmark, muted links, hairline bottom border | `#0A0A0A`, light text, hairline |

- **Type:** Geist for everything (`--brand-font-sans`, `--brand-font-display`), Geist Mono for SKUs and code. Headlines 600 weight, `-0.04em` tracking (`--display-*`).
- **Shapes:** pill buttons (`--button-radius: 100px`, `--button-min-height: 2.5rem`), cards 12px (`--card-radius`), radius scale 6 / 8 / 12 / 16px.
- **Depth:** cards sit on the page with a hairline and a barely-there shadow in light mode (`--card-shadow`); flat in dark mode.
- **Modules:** all three share the ink fill (`#171717`, light ink in dark mode). `--module-advise` and `--module-visualize` point at `--module-compare` so a theme can still split them.
- **Layout:** one sticky top nav, no sidebar. Content sits in a centered `max-w-7xl` column.

## 3. Identity colors

### 3.1 Who owns which line

`lib/lineIdentity.ts` is the only file that maps a concept to a line. A family shares one color. The letters in that file are internal identifiers; the default theme does not draw them.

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

Comparison-table rows carry no colored side bar and no letter badge, and add-on switches carry no letter badge. A category row shows its name and subtitle only. When a switched-on add-on restores features in a category, the row shows the add-on's name in a neutral tag (hairline border, muted text) with a tooltip listing what it restores. A switched-on add-on uses the brand fill (`--brand-fill`), not a category color.

The app draws no letter marks at all: no lettered circles in the nav, rows or switches, and no colored pills behind nav words.

## 4. Status

Status is never an identity mark. Difference glyphs `+ ~ ! ≠ =` keep the `--status-*-text` tokens. Inclusion labels (**Included**, **Partial**, **Not Included**), the risk callout label, **See impact**, and impact tags follow the theme: **Included**, **Risk of Change · High**, **Critical**, and **Breaking Change** use `--brand-fill` with `--brand-fill-ink`; **Partial**, **Risk of Change · Medium**, **High**, **Capability Reduced**, and **Regression** use `--surface` with `--foreground` text and a border mixed from `--foreground` into `--border`; **Risk of Change · Low** and **Medium** are hairline `--surface` pills. **Not Included** and **Low** stay a muted grey mix. **See impact** uses `--foreground`. User Impact and Admin / IT Impact cards use the hairline `--border` and `--page` fill. The words stay visible; the fills restyle with the theme (`lib/solidFill.ts`).

## 5. Components

All components read the tokens through the `brand-display`, `brand-button` and `brand-card` classes (`app/globals.css`) and `var(--…)` utilities.

- **Top nav** (`components/SiteTopNav.tsx`): one sticky bar, 64px tall, `--header-*` colors with a hairline bottom border. Left to right: the plain-text wordmark ("Licensing Decoder", `brand-display`, links home), a bordered GitHub repository link (wide screens only), the modules as plain words (`SITE_NAV_ITEMS` in `lib/pagePath.ts`; current page in `--header-fg` with `aria-current`, others `--header-muted`; Visualize muted with "soon"), then "Report an issue" and the theme toggle on the right. No fills, pills, icons or marks on nav words. The site name is the page's `h1` (visually hidden). It publishes `--site-header-height` for the sticky comparison header.
- **Header band** (`components/HeaderBand.tsx`): `--header-*` or `--card-band-*` colors, `brand-display` title. No decorative rules or stripes.
- **Buttons** (`components/Button.tsx`): `brand-button`; primary uses `--button-primary-*`.
- **Cards** (module cards, panels): `brand-card` with `--card-padding`; card title bands use `--card-band-*`. Module cards show the title and call to action only, with no trailing arrow.
- **Risk callout** (`components/CalloutCard.tsx`): a `brand-card` with a 1.5px theme outline and a solid severity label ("Risk of Change · Low") in a header row. No tinted body. One callout per view.
- **Arrows** (`components/ArrowGlyph.tsx`): drawn in `currentColor`, hidden from assistive tech because nearby words carry the meaning.

## 6. Rules

**Do**

- Read colors, radii, fonts and spacing from tokens. Add a token (with a default in `:root`) when a component needs a new themeable value.
- Map concepts to lines only in `lib/lineIdentity.ts`.
- Express inclusion, risk, and impact tags with theme fills and visible words; keep See impact on `--foreground` and difference glyphs on `--status-*-text`.
- Pair every mark and arrow with visible text or a tooltip.
- Check WCAG AA in both modes (4.5:1 text, 3:1 UI) and run `make ci`.

**Don't**

- Write raw hex outside `app/globals.css` and the generated `app/theme.css` (a test enforces this; the theme generator's `lib/design*.ts` files are allowlisted).
- Bake a theme's look into a shared component (fixed colors, decorative shapes, one-off radii).
- Assign a reserved line to a category, or change a mark's color for status.
- Add a colored side bar or a letter badge to comparison-table rows or add-on switches.
- Bring back a sidebar, lettered module marks, or colored pills behind nav words.
- Use gradients, glows, or uppercase monospace labels.
- Touch `data/` or infrastructure for a design change.
