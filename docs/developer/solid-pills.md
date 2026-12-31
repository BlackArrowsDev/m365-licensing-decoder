# Solid status pills

Status chips use a **solid fill**: an opaque background and readable ink.
Outline-plus-transparent-fill is gone.

Tokens live in `lib/solidFill.ts`.

**Included** and the high-risk callout label use the theme brand fill
(`--brand-fill` / `--brand-fill-ink`). **Partial**, read-only, reduced, and the
medium-risk callout use `--surface` with `text-foreground` and a border mixed
from `--foreground` into `--border`, so the words keep body-text contrast on
every theme.
**Not Included** stays a 20% mix of `--semantic-neutral` into `--surface`, with
`text-muted-foreground`, so it recedes on a long grid.

Impact severity, kind, and regression tags use the same theme fills
(`IMPACT_PILL` in `lib/solidFill.ts`). **See impact** uses `--foreground`.
Savings promo chips still use the status fills (`--semantic-*` with
`--ink-on-*`). Add-on badges keep `--line-blue`.
