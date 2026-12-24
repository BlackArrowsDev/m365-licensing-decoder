export type OverlayAlign = "left" | "right";

export type ViewportSize = {
  innerHeight: number;
  innerWidth: number;
};

export type AnchorRect = {
  top: number;
  left: number;
  right: number;
};

/**
 * Viewport-fixed style that sits an overlay above an anchor, independent of
 * overflow ancestors. `bottom` is used so the overlay height need not be known.
 */
export function overlayAboveAnchorStyle(
  rect: AnchorRect,
  options: { gap: number; align: OverlayAlign; viewport: ViewportSize },
): { position: "fixed"; bottom: number; left?: number; right?: number } {
  const { gap, align, viewport } = options;
  const bottom = viewport.innerHeight - rect.top + gap;
  if (align === "left") {
    return { position: "fixed", bottom, left: rect.left };
  }
  return {
    position: "fixed",
    bottom,
    right: viewport.innerWidth - rect.right,
  };
}
