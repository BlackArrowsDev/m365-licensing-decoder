# Solid status pills

Status chips (inclusion badges, savings promo, impact tags, soon) use the same
**solid fill** as the CalloutCard severity label: a full-strength hue and dark
foreground ink. Outline-plus-transparent-fill is gone.

Tokens live in `lib/solidFill.ts`. Hue-to-meaning is unchanged (green included,
amber partial/read-only/reduced, blue add-on, grey not included).

**Not Included** is the exception on *density*, not on hue. A solid `#94a3b8`
block on every missing capability would dominate a long F3 → E3 grid. That kind
uses a 20% mix of the same grey into `--surface`, with `text-muted-foreground`,
so it stays grey and opaque but recedes.
