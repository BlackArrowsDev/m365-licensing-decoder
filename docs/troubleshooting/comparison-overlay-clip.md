# Comparison table overlays clip at body top

## Symptom

Hovering **See impact** on the first feature row of an expanded category shows a
cut-off tooltip: the popover stops at the column-header / body boundary instead
of painting over the sticky header. Narrow viewports may also grow a page-level
horizontal scrollbar when the billing savings chip is visible.

## Diagnosis

The comparison table splits sticky column labels and rows into two
`overflow-x: auto` panes (`ComparisonTableStickyFrame`). In current browsers
`overflow-x: auto` makes that element a scrollport on **both** axes, so
absolutely positioned descendants that open upward are clipped at the body
scrollport's top edge.

Separately, the savings promo chip used `whitespace-nowrap` + `shrink-0` with
longer copy (`annualUpfrontSavingsPromoLabel`). On a phone-width layout (sidebar
padding + card padding) the chip exceeded the controls card and forced document
horizontal scroll, competing with the table's own sideways pan.

## Fix

- `ImpactTooltip` portals the card to `document.body` and positions it with
  `position: fixed` via `lib/overlayAboveAnchor.ts`.
- The savings chip uses `max-w-full` and allows wrapping (no `whitespace-nowrap`
  / `shrink-0`).

## Prevention

Do not put upward absolute overlays inside the comparison body scroller. Prefer
a portal + fixed coordinates (`overlayAboveAnchorStyle`), or open the overlay
downward within the scrollport content box. Keep promo chips wrappable when copy
is longer than ~20 characters.
