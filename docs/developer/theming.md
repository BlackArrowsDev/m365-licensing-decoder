# Theming with DESIGN.md

Restyle your copy of the app with a `DESIGN.md`: a plain markdown design-system file whose YAML front matter lists color, type and radius tokens. The format comes from **[Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) by [VoltAgent](https://github.com/VoltAgent)**, a curated collection of more than 100 DESIGN.md files with previews on [getdesign.md](https://getdesign.md). You can use one of theirs or write your own.

```bash
# Try a design from the collection (kept outside this repo)
git clone https://github.com/VoltAgent/awesome-design-md.git ../awesome-design-md
npm run theme -- ../awesome-design-md/design-md/<name>      # a folder or a DESIGN.md path
npm run dev                                                 # preview
npm run theme -- --reset                                    # back to the default look
```

The command writes **`app/theme.css`**, which loads after `app/globals.css`. Commit that file in your fork and deploy (`npm run deploy`). Re-running the command replaces it.

## What a theme changes

| App token | Taken from DESIGN.md (first one present) |
|-----------|------------------------------------------|
| `--page` | `colors.canvas`, `surface`, `background` |
| `--surface` (cards, panels) | `surface-card`, `surface`, `canvas-soft`, `surface-soft`, `canvas` |
| `--border` | `hairline`, `hairline-soft`, `border` |
| `--foreground` | `ink` |
| `--muted-foreground` | `body`, `ink-muted`, `mute`, `muted`, `ink-soft`, `ink-subtle` |
| `--accent` (focus rings) | `primary` |
| `--accent-text` (links) | `link`, then `primary`; falls back to `ink` if it fails 4.5:1 contrast |
| `--sign-bg` / `--sign-fg` (page header band) | `ink` on `canvas`, light designs only |
| `--brand-font-display` / `--brand-font-sans` | `typography` display and body `fontFamily` |
| `--radius-sm` … `--radius-2xl` | `rounded.sm`, `md`, `lg`, `xl`, `xxl` |

- **Light designs** restyle light mode. Dark mode keeps the default dark palette with the brand accent if it stays visible.
- **Dark designs** (dark `canvas`) apply to both modes.
- **Unchanged on purpose:** module colors (Compare green, Advise purple, Visualize orange), route bullets, and status colors. They carry meaning (see `DESIGN-subway.md`). To recolor them anyway, add `--module-compare`, `--module-advise` and `--module-visualize` to `app/theme.css` by hand after running the command.

The command prints contrast warnings (WCAG AA 4.5:1 for text) so you can judge whether a design reads well here.

## Fonts

Brand fonts are named first in the stack, with the app's bundled Inter / Inter Tight as the fallback. A visitor only sees the brand font if they have it installed. To ship it to everyone:

- **Google Fonts:** add it with `next/font/google` in `app/layout.tsx` and put its CSS variable first in `--brand-font-sans` / `--brand-font-display`.
- **Proprietary fonts** (Söhne, SF Pro and others named in many designs) need your own license. Use a free substitute otherwise.

## Licensing and trademarks

- The Awesome DESIGN.md repository is MIT licensed. Many files in it also carry a **getdesign.md License** (`license:` line in the front matter). That license allows using a file in your own and client projects and building your own design system from it. It **does not allow republishing the file** in a public repository or collection.
- So **do not commit third-party DESIGN.md files** to a public fork. Keep them outside the repo or in `.design/` (git-ignored). The generated `app/theme.css` contains only derived token values. When the source has `analyzedBy`, `source` and `license` lines, the command copies them into the CSS header. Keep them.
- Design files describe real brands for inspiration. They grant no trademark rights. Don't present your deployment as, or confusingly similar to, the brand's own product.

## How it works

| File | Role |
|------|------|
| `scripts/apply-design.ts` | The `npm run theme` command |
| `lib/designMd.ts` | Reads the front matter (colors, typography, rounded, attribution) |
| `lib/designTheme.ts` | Maps tokens to app variables and checks contrast |
| `lib/designThemeCss.ts` | Renders `app/theme.css` |
| `app/theme.css` | The active theme; the committed default overrides nothing |

Designs without front matter, or with invalid YAML, are rejected with a message. Values that are not a color or a length are skipped, and CSS syntax characters are stripped from font names.
