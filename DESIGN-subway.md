# Design System — Subway

> Authoritative design spec for the **Microsoft Licensing Decoder** app. Written for people and for coding agents (Cursor, Claude Code,
> Codex). Every color role maps to a CSS variable in `app/globals.css`, mirrored in
> `tailwind.config.ts` and `@theme inline`.
>
> **Default theme.** This spec is the app's default look. `npm run theme` can replace it with
> a DESIGN.md (see `docs/developer/theming.md`): palette, fonts, header, cards, buttons, module
> colors and the corner radius of identity marks then follow that design, through the component
> tokens in `app/globals.css`. The rules below still govern structure under any theme: one
> header per page, circles/marks are identity only, status glyphs and tokens, workload line
> colors from `lib/lineIdentity.ts`, and WCAG AA. Components must read the tokens (`brand-*`
> classes, `var(--…)`) rather than hard-code the default values.
>
> **Status:** APPROVED by the maintainer, 2026-09-25, including every item previously marked
> `⚑ SIGN-OFF` and the callout changes in section 5.11.

---

## 1. Intent

The app should remind people of the New York City subway without copying it. Someone who
has ridden the subway should look at the site and feel something familiar; when told
"it's modeled on the NYC subway," they should say "oh, yes." No one should mistake it for
an MTA product.

The subway's design works because of a small number of disciplined rules. We borrow the
rules, not the artwork:

1. **Color identifies, it does not decorate.** On the subway, a color means one trunk line
   and nothing else. In this app, a line color means one module, one workload family or
   one add-on and nothing else.
2. **The route bullet is the signature.** A solid colored circle carrying one bold
   character. It is the most recognizable element and the one used most.
3. **Black sign band, white rule.** Headers read like station signs: a black band, a thin
   white rule near the top, bold white type, an arrow, bullets on the right.
4. **One typeface family, bold and plain.** Helvetica on the real system. Here, Inter
   Tight and Inter (section 4).
5. **Information at the point of decision.** A sign tells you what you need where you
   decide, not before. Detail lives in tooltips and drawers, next to the row it explains.
6. **Everything is a rectangle except the bullet.** Circles are reserved for bullets, so a
   circle always means "this is a line." That rule is what keeps status and identity apart
   (section 3.4).

**Two themes, two moods of the same system.**

| Theme | Mood | Reference |
|---|---|---|
| Dark (source of truth) | Station platform: black signage, white type, colored bullets | Platform direction signs |
| Light | Printed poster and map: white paper, black type, colored bullets | Typographic subway posters, the paper map |

The sign band is black in **both** themes. It is the constant.

---

## 2. Boundaries — what we never copy

The MTA holds registered trademarks in "the MTA symbol, the MetroCard and the NYC subway
route symbols," and treats its maps, signage and station names as protected intellectual
property ([MTA Licensing Program](https://www.mta.info/doing-business-with-us/licensing-program),
accessed 2026-09-25). The design must stay an homage.

- **Never** use the MTA logo, the MetroCard, station names, real route letters or numbers
  used as subway references, or a reproduction of the subway map.
- **Never** write "subway," "MTA," "NYC," "train," "station" or similar in user-facing copy.
  The reference lives in this spec, not in the product.
- **Never** pair a real route letter with its real color to mean that route (for example a
  yellow "N" meaning the N train). Our bullets carry our own letters for our own concepts
  (section 3.3). A letter coinciding with a real route is fine; presenting it as that route
  is not.
- Line colors are **modernized web tones near** the MTA values, not the MTA values
  themselves (section 3.1). Do not "correct" them to the official hex codes.

---

## 3. Color

### 3.1 Line palette

Eleven line colors, each with a fixed ink (the letter color inside a bullet). These are
the **default theme's** values. The six category lines (blue, yellow, lime, brown, purple,
turquoise) are theme tokens: `npm run theme` replaces them with the design's own colors
(see `docs/developer/theming.md`). The reserved status lines (red, green, orange, gray,
slate) are never themed. Values are the same in both color modes. Ink was chosen for WCAG AA (4.5:1) at bullet letter sizes, which
is why orange, lime and turquoise carry dark ink where the real system uses white. That is
a deliberate accessibility departure; do not flip it.

| Token | Hex | Ink | Ink contrast | Inspired by (reference only) |
|---|---|---|---|---|
| `--line-blue` | `#1D4ED8` | `#FFFFFF` | 6.70 | Eighth Avenue blue `#0039A6` |
| `--line-orange` | `#F96B1E` | `#111111` | 6.43 | Sixth Avenue orange `#FF6319` |
| `--line-lime` | `#6CC24A` | `#111111` | 8.50 | Crosstown lime `#6CBE45` |
| `--line-gray` | `#A1A1AA` | `#111111` | 7.37 | Canarsie light gray `#A7A9AC` |
| `--line-brown` | `#8F6030` | `#FFFFFF` | 5.41 | Nassau Street brown `#996633` |
| `--line-yellow` | `#FACC15` | `#111111` | 12.33 | Broadway yellow `#FCCC0A` |
| `--line-red` | `#DC2626` | `#FFFFFF` | 4.83 | Broadway–Seventh Avenue red `#EE352E` |
| `--line-green` | `#15803D` | `#FFFFFF` | 5.02 | Lexington Avenue green `#00933C` |
| `--line-purple` | `#B43AB0` | `#FFFFFF` | 5.03 | Flushing purple `#B933AD` |
| `--line-turquoise` | `#0AA8CC` | `#111111` | 6.73 | Second Avenue turquoise `#00ADD0` |
| `--line-slate` | `#71717A` | `#FFFFFF` | 4.83 | Shuttle dark gray `#808183` |

Each line token has a companion ink token: `--line-blue-ink`, `--line-orange-ink`, and so
on. Never compute ink at runtime; read the token.

Reference values from [New York City Subway nomenclature](https://en.wikipedia.org/wiki/New_York_City_Subway_nomenclature)
and the [MTA Brand Colors](https://www.mta.info/document/168976) sheet, accessed 2026-09-25.
The current trunk-color scheme dates to 1979: each service takes the color of the trunk it
uses below 60th Street in Manhattan. We mirror that idea: a color is a family, letters
distinguish members.

### 3.2 Who owns which line

**Modules** (top-level app sections):

| Module | Line | Why |
|---|---|---|
| Compare | `--line-green` | Continuity with today's Compare green |
| Advise | `--line-purple` | Continuity with today's Advise magenta |
| Visualize | `--line-orange` | Continuity with today's Visualize orange |

**Workload families** (comparison table categories). A family shares one color; the letter
identifies the category, the way A, C and E share one blue.

| Family | Line | Category (`data/categories.yaml` id) | Letter |
|---|---|---|---|
| Productivity | `--line-blue` | Office Applications (`productivity`) | A |
| | | Cloud Storage, OneDrive (`storage`) | O |
| | | SharePoint (`sharepoint`) | P |
| Communication | `--line-brown` | Email & Calendar (`email`) | E |
| | | Microsoft Teams (`teams`) | T |
| Identity & endpoints | `--line-yellow` | Identity & Access, Entra ID (`identity`) | I |
| | | Microsoft Intune (`intune`) | N |
| | | Windows Licensing (`windows`) | W |
| Security | `--line-purple` | Microsoft Defender (`defender`) | D |
| Compliance | `--line-turquoise` | Microsoft Purview (`purview`) | G |
| Data, AI & automation | `--line-lime` | Analytics & BI (`analytics`) | B |
| | | Automation & Development (`automation`) | F |
| | | Microsoft Copilot (`copilot`) | Q |

**Add-ons** take the color of the family they restore:

| Add-on (`data/frontline-add-ons.yaml` id) | Line | Letter |
|---|---|---|
| Security (`f5-security`) | `--line-purple` | S |
| Compliance (`f5-compliance`) | `--line-turquoise` | C |
| Teams Phone (`teams-phone-flw`) | `--line-brown` | V (voice) |

Letters form **one namespace**: no two concepts share a letter, because categories and
add-on bullets appear side by side in the same row.

**Reserved lines, never assigned to a category:**

- `--line-red` — reserved. Red is the breaking-change status color; keeping it off
  categories keeps the table readable.
- `--line-gray` — unavailable or coming soon (the "not running" line).
- `--line-slate` — neutral or system-level (no change, generic).
- `--line-green` and `--line-orange` are module colors only, never categories.

Advise and Security share purple. That is accepted because Advise screens do not render
category bullets. If a future Advise view shows category bullets, revisit this.

**Single source of truth:** the mapping above lives in one file, `lib/lineIdentity.ts`
(section 7). Components never hard-code a line color or a letter.

### 3.3 Neutrals, sign and accent

| Role | Variable | Dark | Light |
|---|---|---|---|
| Page | `--page` | `#111111` | `#F7F7F8` |
| Surface (cards, table, sidebar) | `--surface` | `#1F1F1F` | `#FFFFFF` |
| Hairline | `--border` | `#2A2A2A` | `#E4E4E7` |
| Primary text | `--foreground` | `#F1F2F4` | `#111111` |
| Muted text | `--muted-foreground` | `#A1A1AA` | `#5C5C66` |
| Sign band background | `--sign-bg` | `#000000` | `#000000` |
| Sign band text and rule | `--sign-fg` | `#FFFFFF` | `#FFFFFF` |
| Sign band secondary text | `--sign-muted` | `#A1A1AA` | `#A1A1AA` |
| Accent: focus ring, active state, links | `--accent` | `#4D8BFF` | `#1D4ED8` |
| Accent text | `--accent-text` | `#4D8BFF` | `#1D4ED8` |

Pure white (`#FFFFFF`) is allowed **only** inside a sign band and as bullet ink. Body text
stays `--foreground`.

### 3.4 Status colors — kept apart from line colors by shape

Upgrade, downgrade and breaking change keep conventional green, orange and red. Line colors
include green, orange and red too. The rule that keeps them from being confused:

> **A circle is always identity. Status is never a circle.**

- Status is expressed with the diff glyphs (`+` addition, `~` downgrade, `!` breaking,
  `≠` limits differ, `=` no change), the status text color, and the risk callout.
- No colored status dots. The small round status dots in the comparison table become the
  glyph in status color.
- Status pills become rectangular tiles (section 5.6).
- A category's bullet never changes color with the category's status.

Status text needs different values per theme. Today's values fail AA on white (success
`#21C55E` is 2.28:1 on `#FFFFFF`). Add text tokens:

| Role | Fill token (both themes) | Text token | Dark text | Light text |
|---|---|---|---|---|
| Addition / success | `--semantic-success` `#21C55E` | `--status-success-text` | `#21C55E` | `#15803D` |
| Downgrade / warning | `--semantic-warning` `#F19E39` | `--status-warning-text` | `#F19E39` | `#B45309` |
| Breaking / danger | `--semantic-danger` `#F87171` | `--status-danger-text` | `#F87171` | `#DC2626` |
| Neutral | `--semantic-neutral` `#94A3B8` | `--status-neutral-text` | `#94A3B8` | `#475569` |

One value per role, everywhere. Today the code carries two warnings (`#F19E39`, `#F59E0B`)
and two dangers (`#F87171`, `#EF4444`). Collapse each to the token.

Solid status tiles (fill plus dark ink) keep today's ink shades, as tokens:
`--ink-on-success: #054536`, `--ink-on-warning: #6B2710`, `--ink-on-danger: #450A0A`
(same in both themes).

**Impact severity tiles** (Impact drawer and tooltip, four levels): critical = danger fill
with `--ink-on-danger`; high = warning fill with `--ink-on-warning`; medium = 1px warning
border, no fill, `--status-warning-text`; low = muted tile. Amber is retired.

**Impact type tags** (User, Admin / IT, Compliance, User & Admin) are neutral tiles: muted
background, `--foreground` text, no color. Color is reserved for lines and status.

### 3.5 Retired

`--brand-stripe`, `--gradient-magenta`, `--gradient-violet`, `--gradient-orange`,
`--gradient-coral`, `--brand-magenta`, `--brand-orange`, `--brand-blue`, and amber
`#FBBF24`. No gradients
anywhere. Repoint then remove (section 9).

---

## 4. Typography

| Family | Source | Use |
|---|---|---|
| **Inter Tight** | `next/font/google`, variable `--font-display` | Headings, sign bands, bullets, buttons |
| **Inter** | `next/font/google`, variable `--font-sans` (was Geist) | Body, tables, forms |
| Geist Mono | already loaded, `--font-mono` | SKUs, service plan IDs, code only |

Helvetica is the real system's face but is not free to self-host. Inter Tight at bold
weights is the closest free match and renders the same on every OS. Do not add Helvetica to
the stack: Mac users would see a different site from Windows users.

| Role | Font | Size | Weight | Line height | Tracking |
|---|---|---|---|---|---|
| Poster headline (landing hero only) | Inter Tight | 48px (32px mobile) | 800 | 1.0 | -0.03em |
| Page title | Inter Tight | 30px (24px mobile) | 700 | 1.1 | -0.02em |
| Sign band text | Inter Tight | 22–28px | 700 | 1.1 | -0.01em |
| Section heading | Inter Tight | 20px | 700 | 1.2 | -0.01em |
| Group label (sidebar, table groups) | Inter | 12px | 600 | 1.2 | 0.02em |
| Body | Inter | 14px | 400 | 1.5 | normal |
| Body large | Inter | 16px | 400 | 1.5 | normal |
| Caption | Inter | 13px | 400 | 1.45 | normal |
| Bullet letter | Inter Tight | see 5.1 | 700 | 1 | 0 |
| SKU / code | Geist Mono | 13px | 400 | 1.5 | normal |

- **Title Case in sign bands** ("Compare Plans"), sentence case everywhere else.
- **No uppercase monospace labels.** The `./LABEL` motif is retired. Group labels are plain
  Inter 600 in `--muted-foreground`.
- Left-aligned, ragged right. Tight, heavy headlines; calm body.

---

## 5. Components

### 5.1 Route bullet — `components/subway/RouteBullet.tsx`

The signature element. One component; never hand-roll a colored circle.

- Solid circle, fill = line token, letter = the line's ink token, Inter Tight 700, centered.
- One character only.
- Sizes: `xs` 16px circle / 10px letter · `sm` 20 / 12 · `md` 28 / 16 · `lg` 40 / 24 ·
  `xl` 56 / 34.
- No outline, border, shadow, gradient, opacity change or hover color shift. A bullet looks
  the same everywhere.
- Accessible name is the full concept name (`aria-label="Security add-on"`). The letter is
  never the only way to learn what the bullet means: pair it with visible text or a tooltip.
- Unavailable state: the bullet switches to `--line-gray` with its ink. Never fade it.
- Groups of bullets sit in a row with a 4px gap, in the order defined in
  `lib/lineIdentity.ts`.

**Where bullets appear:** category rows in the comparison table, add-on restoration marks
under a category (the existing S / C marks are the model), add-on switches, the landing hub,
filters and legends. Nowhere else.

### 5.2 Sign band — `components/subway/SignBand.tsx`

A header that reads like a platform sign.

- Background `--sign-bg`, text `--sign-fg`, Inter Tight 700.
- A 2px `--sign-fg` rule, full width, 6px below the band's top edge. This rule replaces the
  retired gradient stripe.
- Layout, left to right: optional arrow · title (one or two lines) · bullets or arrow at the
  right edge.
- Radius 0 when full-bleed; 6px when used as a card header.
- Uses: the page header on each route, the landing hub module cards, the Impact drawer
  header. **One sign band per page header.** Do not turn every section into a sign.

### 5.3 Arrows — `components/subway/SignArrow.tsx`

Heavy, geometric arrows in eight directions (up, down, left, right and the four diagonals).
Stroke weight scales with size, square line ends.

- **Direction of travel:** `→` between two plans ("Business Premium → Microsoft 365 F3").
  Replaces the chevron in `PlanTransitionLabel` and `TransitionChevron`.
- **Classification:** `↗` upgrade, `↘` downgrade, `→` lateral. Always next to the words
  "Upgrade," "Downgrade" or "No change." An arrow never carries meaning alone.
- **Navigation:** `→` on hub cards and "open" links.

### 5.4 Line strip

A 4px vertical bar in the family's line color on the left edge of a comparison table
category row. Pairs with the category bullet. It lets a user scan the table by color the way
a rider scans a platform.

In Visualize (future), plans render as a line diagram: uniform stroke, 45 and 90 degree
angles only, stations as ticks, shared stops as white circles with a black outline.

### 5.5 Buttons — `components/Button.tsx`

- Radius 6px. Rectangles, never pills.
- `primary`: module line fill with its ink (`tone="compare" | "advise" | "visualize"`),
  Inter Tight 600. Hover darkens 8% (`color-mix(in srgb, <line> 92%, #000)`).
- `secondary`: quiet text, no fill, no border.
- `text`: plain link style.
- `destructive`: `--semantic-danger` fill, `#450A0A` ink.
- Focus: 2px `--accent` ring, 2px offset, on every interactive element.

### 5.6 Tiles (replace pills)

Every `rounded-full` element that is not a bullet becomes a tile or a rounded square.
Small round icons (the partial-inclusion icon, the add-on "i" info trigger) become 16–20px
squares with a 4px radius. Pills become tiles: 4px radius, 2px 8px padding,
Inter 500 12px. This covers inclusion badges ("Included," "Not included"), savings chips,
impact labels and "soon" chips. Solid status tiles keep the existing fill-plus-dark-ink
pairs from `lib/solidFill.ts`, repointed to tokens.

### 5.7 Add-on switches

Each switch is a tile holding the add-on's bullet, its label and its price.

- Off: surface background, hairline border, bullet in `--line-gray`, muted label.
- On: `--sign-bg` background, `--sign-fg` label, bullet in its own line color, 1px border
  in the add-on's line color (without it, a black tile disappears on the dark page). The
  tile "lights up" like a sign.
- Keeps `role="switch"` and `aria-checked`.

### 5.8 Comparison table

- Header row: `--surface`, Inter 600 13px, `--muted-foreground`.
- Category row: line strip, then category bullet (`sm`), then name in Inter 700. Restoration
  bullets (`xs`) sit under the name, exactly as they do today.
- Status column: glyph plus label in the status text token. No dots.
- Row hairlines `1px --border`. Zebra optional at 2% foreground.

### 5.9 Sidebar

- Surface stays neutral. The app logo (`components/AppLogo.tsx`, a `--sign-bg` plate with
  the short mark collapsed and the label expanded) stays at the top.
- Active module and nav hover: a neutral highlight that runs edge to edge across
  the sidebar, with square corners, open and closed. Active is `color-mix` of
  `--foreground` at 8% into `--surface` (dark: white at 8%). Hover is the same mix at
  4% (dark: white at 4%). Label stays `--foreground`. No line-color bar.
- Coming-soon module: label muted, a gray "Soon" tile. No colored badge.
- Keep every `.sidebar-*` transition class and the collapse behavior in
  `SidebarCollapseProvider`. Expanded state survives module navigation.

### 5.10 Landing hub

Each module card: a sign band header (module name and a `→` arrow; modules carry no
letter bullet, so they never collide with category letters), a short description, and the primary button in the module's line color. Coming-soon cards use
`--line-gray` for the button tile. An optional poster headline sits above the cards.

### 5.11 Risk callout

`components/CalloutCard.tsx` is a themed card (`brand-card`: card background, radius,
padding and shadow from the theme) with a 1.5px outline in the severity color and a header
row holding a solid severity label ("Risk of Change · Breaking"): severity fill, darkest
ink of the hue, the theme's button radius and display type, 13px, Title Case. One callout
per view. No severity tint on the card body.

The downward tab ("tongue") hanging from the top edge was retired on 2026-12-24: it was a
shape tied to this default theme and did not survive re-theming. Shared components must not
carry theme-specific shapes.

### 5.12 Cards, inputs, overlays

- Cards: `--surface`, `1px --border`, 8px radius. Dark is flat; light uses `--card-shadow`.
- Inputs: `--surface`, `1px --border`, 6px radius, focus ring per 5.5.
- Overlays (popovers, drawers, dialogs): as cards plus `0 8px 24px rgb(0 0 0 / 0.4)` dark,
  `0 8px 24px rgb(17 17 17 / 0.12)` light.

---

## 6. Layout and motion

- 8px spacing base: 2, 4, 8, 12, 16, 24, 32, 48, 64.
- Generous space between sections, dense inside tables. Poster calm, not dashboard clutter.
- Motion is functional only: 150ms color fades, the existing 350ms sidebar transitions, the
  160ms hover-reveal fade. No decorative animation. Honor `prefers-reduced-motion`.
- Breakpoints unchanged: mobile under 768px, tablet 768–1024px, desktop above.
- Touch targets at least 40px (44px preferred).

---

## 7. Implementation map

| Concern | Where |
|---|---|
| Token values | `app/globals.css` `:root` and `.dark`; exposed in `@theme inline` |
| Tailwind names | `tailwind.config.ts` mirrors every new token (`line-blue`, `line-blue-ink`, `sign-bg`, `sign-fg`, `status-success-text`, …) |
| Fonts | `app/layout.tsx` via `next/font/google` |
| Line identity (who owns which color and letter) | `lib/lineIdentity.ts` — **the only file allowed to map a concept to a line** |
| Module colors | `lib/moduleColors.ts` reads from `lib/lineIdentity.ts` |
| Bullets, sign band, arrows | `components/subway/` |
| Solid fills and pills | `lib/solidFill.ts`, `lib/riskProfileFilter.ts` repointed to tokens |

**Raw hex anywhere outside `app/globals.css` is a defect.** Components use Tailwind token
classes (`bg-line-purple text-line-purple-ink`) or `var(--line-purple)`, never
`bg-[#B43AB0]`. The existing `ADD_ON_MARK` map in `FeatureComparisonTable.tsx` is the first
thing to move into `lib/lineIdentity.ts`.

---

## 8. Do and don't

**Do**

- Use `RouteBullet` for every colored circle.
- Read line colors and letters from `lib/lineIdentity.ts`.
- Use one sign band per page header; black in both themes.
- Express status with glyph, status text color and the callout.
- Pair every bullet and arrow with visible text or a tooltip.
- Check WCAG AA in both themes after any color change; run `make ci`.

**Don't**

- Use a circle for anything that is not a bullet (no status dots, no pill buttons, no round
  avatars inside the data UI).
- Assign `--line-red`, `--line-green`, `--line-orange`, `--line-gray` or `--line-slate` to
  a category.
- Change a bullet's color to reflect status.
- Use gradients, glows, drop shadows on bullets, or uppercase monospace labels.
- Write raw hex in components or `lib/` (other than `lib/lineIdentity.ts` reading tokens).
- Mention the subway, MTA or NYC in the product, or reproduce any MTA mark.
- Rename existing CSS variables; add new ones only from this spec.
- Touch `data/` or infrastructure for a design change.

---

## 9. Migration order

1. **Tokens and fonts.** Add `--line-*`, `--line-*-ink`, `--sign-*`, `--status-*-text`,
   `--ink-on-*`; repoint `--module-*` to line tokens; switch `--accent`; load Inter Tight and
   Inter. Keep retired tokens alive so nothing breaks.
2. **Primitives.** `lib/lineIdentity.ts`, `RouteBullet`, `SignBand`, `SignArrow`, with
   tests. Move `ADD_ON_MARK` into `lib/lineIdentity.ts`.
3. **Chrome.** Page header sign band, plan arrow, sidebar active bar, landing hub, `./`
   eyebrows retired, buttons, heading font, risk callout.
4. **Comparison table and impact UI.** Line strip, category bullets, glyph status, pills to
   tiles, add-on switch tiles, impact severity and type tiles.
5. **Cleanup.** Repoint `lib/solidFill.ts` and `lib/riskProfileFilter.ts` to tokens, remove
   retired tokens, add a test that fails on raw hex outside `app/globals.css`.

Each step ships as its own PR.

---

## 10. Agent quick reference

- Spec: this file. Guardrails: `.cursor/rules/subway-design-system.mdc`,
  `.claude/rules/subway-design-system.md`, `AGENTS.md`.
- Circle means identity. Status is never a circle.
- Line colors and letters come from `lib/lineIdentity.ts`. Nothing else decides them.
- Sign band: black, 2px white rule 6px from top, Inter Tight 700 white, arrow and bullets.
- Fonts: Inter Tight (display), Inter (body), Geist Mono (SKUs only).
- No gradients, no `./LABEL`, no raw hex, no subway or MTA references in the product.
- If this spec does not cover a case, stop and ask. Do not invent a color, letter or shape.
