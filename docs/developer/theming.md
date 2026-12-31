# Theming with DESIGN.md

Restyle your copy of the app with a `DESIGN.md`: a plain markdown design-system file whose YAML front matter lists color, type, radius, spacing and component tokens. The format comes from **[Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) by [VoltAgent](https://github.com/VoltAgent)**, a curated collection of more than 100 DESIGN.md files with previews on [getdesign.md](https://getdesign.md). You can use one of theirs or write your own.

```bash
# Try a design from the collection (kept outside this repo)
git clone https://github.com/VoltAgent/awesome-design-md.git ../awesome-design-md
npm run theme -- ../awesome-design-md/design-md/<name>      # a folder or a DESIGN.md path
npm run dev                                                 # preview
npm run theme -- --reset                                    # back to the default look (resets both files)
```

The command writes two files. **`app/theme.css`** loads after `app/globals.css` and sets the design's tokens. **`app/themeFonts.ts`** loads its fonts with `next/font/google`. Commit both in your fork and deploy (`npm run deploy`). Re-running the command replaces them.

A theme restyles the whole app, not just its colors: the top nav, cards, buttons, headline type, fonts and corner radii all follow the design. With no theme applied, the app uses its default look, a Vercel-inspired theme (`DESIGN.md`).

## What a theme changes

### Palette

| App token | Taken from DESIGN.md (first one present) |
|-----------|------------------------------------------|
| `--page` | `colors.canvas`, `surface`, `background` |
| `--surface` (panels, cards) | `surface-card`, `surface`, `canvas-soft`, `surface-soft`, `canvas` |
| `--border` | `hairline`, `hairline-soft`, `border` |
| `--foreground` | `ink` |
| `--muted-foreground` | `body`, `ink-muted`, `mute`, `muted`, `ink-soft`, `ink-subtle` |
| `--accent` (focus rings) | `primary` |
| `--accent-text` (links) | `link`, then `primary`; falls back to `ink` if it fails 4.5:1 contrast |
| `--radius-sm` … `--radius-2xl` | `rounded.sm`, `md`, `lg`, `xl`, `xxl` |

### Components

Component tokens come from the DESIGN.md `components:` block. References such as `"{colors.primary}"`, `"{rounded.md}"` and `"{spacing.lg}"` are resolved first.

| Part of the app | Tokens | Taken from |
|-----------------|--------|------------|
| Top nav | `--header-bg`, `--header-fg`, `--header-muted`, `--header-border` | `top-nav` or `nav-bar` colors, else `canvas` and `ink`, with a hairline bottom border. |
| Cards (module cards, card title bands) | `--card-bg`, `--card-border`, `--card-radius`, `--card-padding`, `--card-band-*`, `--card-shadow` | `feature-card`, `product-card`, `pricing-card` or `card` |
| Primary buttons | `--button-primary-bg/-fg/-hover`, `--button-radius`, `--button-padding`, `--button-min-height`, `--button-weight`, `--button-tracking`, `--button-transform` | `button-primary` (colors, `rounded`, `padding`, `typography`); hover from `primary-hover`, `primary-active`, `primary-deep` or `primary-press` |
| "On" toggles (add-on switches) | `--brand-fill`, `--brand-fill-ink` | the primary button color |
| Headlines | `--display-weight`, `--display-tracking`, `--display-transform`, `--hero-title-size` | the `display-*` typography style. Letter spacing is converted to `em` and capped so small headings stay legible. |
| Landing intro panel | `--hero-bg`, `--hero-fg`, `--hero-muted`, `--hero-padding` | `hero-band`, only when its background differs from the page |
| Module colors (Compare, Advise, Visualize) | `--module-*`, `--module-*-ink`, `--module-*-hover` | `primary` for Compare. The next clearly different brand hues (`accent-*`, `secondary` and others first) go to Advise and Visualize. A single-hue brand uses its primary for all three. |
| Category colors (the six family lines; comparison rows no longer draw them as bars or letter badges, but solid "info" and Advise labels still use them) | `--line-blue`, `--line-yellow`, `--line-lime`, `--line-brown`, `--line-purple`, `--line-turquoise`, each with `-ink` | The design's own distinct brand hues first (primary, then `accent-*`, `secondary` and others), at least 30° apart. Missing colors are filled with the hues farthest from those already chosen, at the brand's saturation and lightness. Colors within 24° of the status red, amber or green are skipped (except the brand primary), and so are the design's own `success`, `warning`, `error` and similar tokens. Ink switches to black or white for 4.5:1. |
| Risk and compliance callouts | `brand-card` plus theme fills | Card background, radius, padding, shadow, severity outline and label follow the theme. High uses `--brand-fill`; medium uses a surface fill with a stronger theme border; low uses the hairline surface. |
| Inclusion labels (Included, Partial) | `--brand-fill` and a foreground mix | Included uses the brand fill. Partial uses `--surface`, `--foreground` text, and a border mixed from `--foreground` into `--border`. Not Included stays the muted grey mix. |
| Impact tags and See impact | the same theme fills | Critical and Breaking Change use the brand fill. High, Capability Reduced, and Regression use the Partial treatment. Medium is a hairline surface pill. See impact uses `--foreground`. User Impact and Admin / IT Impact cards use the hairline border and page fill. |
| Card grid spacing | `--grid-gap` | `spacing.lg` |

The default value of every token is in `app/globals.css` (`:root`); components read them through the `brand-display`, `brand-button` and `brand-card` classes and `var()` utilities.

### Light and dark

- **Light designs** restyle light mode. Dark mode keeps the default dark palette and header, but borrows the brand's fills (accent, buttons, module colors) where they stay visible on the dark page. Shapes and fonts apply in both modes.
- **Dark designs** (dark `canvas`) apply to both modes.
- **Kept on purpose:** difference-glyph colors (success, warning, danger text and the reserved red, green, orange, gray and slate lines). Inclusion, risk, and impact *labels* follow the theme fill. Which category gets which line still comes from `lib/lineIdentity.ts`; a theme changes the colors, not the mapping.

The command prints contrast warnings (WCAG AA 4.5:1 for text). Text on brand fills switches to black or white when the design's own text color would fall below 4.5:1. A near-white `primary` that would vanish on the page is replaced by `ink`.

## Fonts

The command picks a font for headlines and one for body text, and writes `app/themeFonts.ts` to load them with `next/font/google`. The fonts are downloaded at build time and served from your site, so every visitor sees them.

1. If a family in the design's stack is on Google Fonts, it is used.
2. Otherwise a proprietary brand font gets an open lookalike (Söhne → Hanken Grotesk, Copernicus → Source Serif 4, Graphik → Public Sans and others; see `LOOKALIKES` in `lib/designFonts.ts`).
3. Otherwise a neutral sans (DM Sans), serif (Source Serif 4) or mono (JetBrains Mono) that matches the style.

The brand's own family names stay first in the CSS stack, so a visitor who has the real font installed sees it. To ship a proprietary font you have licensed, load it with `next/font/local` in `app/themeFonts.ts` instead.

## Licensing and trademarks

- The Awesome DESIGN.md repository is MIT licensed. Many files in it also carry a **getdesign.md License** (`license:` line in the front matter). That license allows using a file in your own and client projects and building your own design system from it. It **does not allow republishing the file** in a public repository or collection.
- So **do not commit third-party DESIGN.md files** to a public fork. Keep them outside the repo or in `.design/` (git-ignored). The generated `app/theme.css` contains only derived token values. When the source has `analyzedBy`, `source` and `license` lines, the command copies them into the CSS header. Keep them.
- Design files describe real brands for inspiration. They grant no trademark rights. Don't present your deployment as, or confusingly similar to, the brand's own product.

## How it works

| File | Role |
|------|------|
| `scripts/apply-design.ts` | The `npm run theme` command |
| `lib/designMd.ts` | Reads the front matter (colors, typography, rounded, spacing, components, attribution) |
| `lib/designRefs.ts` | Resolves `{colors.x}`-style references in components |
| `lib/designTheme.ts` | Maps the palette, checks contrast, decides what carries into dark mode |
| `lib/designSkin.ts` | Maps components to header, card, button and headline tokens |
| `lib/designModuleColors.ts` | Picks a brand color for each module |
| `lib/designLineColors.ts` | Picks the category line colors |
| `lib/colorHue.ts` | Hue math shared by the two pickers |
| `lib/designFonts.ts` | Chooses Google Fonts or lookalikes and renders `app/themeFonts.ts` |
| `lib/designThemeCss.ts` | Renders `app/theme.css` |
| `app/theme.css`, `app/themeFonts.ts` | The active theme; the committed defaults change nothing |

Designs without front matter, or with invalid YAML, are rejected with a message. Values that are not a color or a length are skipped, and CSS syntax characters are stripped from font names.
