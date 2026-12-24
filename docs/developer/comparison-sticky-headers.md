# Comparison sticky headers

The compare page pins two bars while you read a long table: the site title, then
the table's column labels. Both use `position: sticky` against the **document**
scrollport. Horizontal scroll is a separate pair of overflow containers whose
`scrollLeft` is kept in sync in JavaScript.

## Why not a CSS one-liner

`overflow-x: auto` on a wrapper makes that wrapper a scroll container on **both**
axes in current browsers (`overflow-y` computes to `auto`). A sticky child then
pins inside the wrapper, not the page, so the column labels still scroll away.

`overflow: auto clip` (single-axis scrollers) would let the header pin to the
viewport while the wrapper scrolls sideways. That is still experimental
(Chrome 148 behind a flag as of 2026) and is not the fallback for Safari or
Firefox.

`overflow-hidden` on the rounded table card would also clip a sticky child.
The card is therefore `overflow: visible`. Rounding lives on the card border
plus `rounded-t-2xl` / `rounded-b-2xl` on the header and body.

## Layout

```mermaid
graph TD
  Viewport[Document scrollport]
  SiteHeader["Site header sticky top 0"]
  Card["Table card overflow visible"]
  ColHeader["Column header sticky top var --site-header-height"]
  HeadScroll[Header overflow-x auto]
  BodyScroll[Body overflow-x auto]
  Viewport --> SiteHeader
  Viewport --> Card
  Card --> ColHeader
  ColHeader --> HeadScroll
  Card --> BodyScroll
  HeadScroll -->|"scrollLeft sync"| BodyScroll
```

Heights are measured with `ResizeObserver` and published on `:root`:

- `--site-header-height` from `ComparisonSiteHeader`
- `--comparison-table-header-height` from `ComparisonTableStickyFrame`

`html { scroll-padding-top: calc(var(--site-header-height, 0px) + var(--comparison-table-header-height, 0px)); }`
keeps keyboard focus from landing under the pinned bars.

The site header condenses after 8px of scroll (title only, smaller type, brand
stripe kept) so its height is already stable by the time a long comparison table
pins. Logic: `lib/stickyLayout.ts`.

Row impact tooltips portal to `document.body` (`ImpactTooltip` +
`lib/overlayAboveAnchor.ts`). The body scroller still clips descendants; the
card has to leave that tree to draw over the pinned column header.
