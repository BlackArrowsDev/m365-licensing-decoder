# Solid status pills

Status chips use a **solid fill**: an opaque background and readable ink.
Outline-plus-transparent-fill is gone.

Tokens live in `lib/solidFill.ts`.

**Included** and the high-risk callout label use the theme brand fill
(`--brand-fill` / `--brand-fill-ink`). **Partial**, read-only, reduced, and the
medium-risk callout use an 18% mix of `--foreground` into `--surface`, with
`text-foreground`, so the words stay visible and the fill follows the theme.
**Not Included** stays a 20% mix of `--semantic-neutral` into `--surface`, with
`text-muted-foreground`, so it recedes on a long grid.

Savings promo chips and impact tags still use the status fills (`--semantic-*`
with `--ink-on-*`). Add-on badges keep `--line-blue`.
