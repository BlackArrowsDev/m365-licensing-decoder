"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { RowImpactPresentation } from "@/lib/migrationRowImpact";
import { overlayAboveAnchorStyle } from "@/lib/overlayAboveAnchor";
import { useHoverReveal } from "@/components/migration/useHoverReveal";
import { ImpactTooltipCard } from "./ImpactTooltipCard";

const TOOLTIP_GAP_PX = 8;

function cn(...parts: (string | false | undefined | null)[]): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Wraps any trigger in a hover tooltip showing structured impact data.
 * `placement="left"` aligns the tooltip card to the left edge of the trigger
 * (for callouts in the feature-name column).
 * `placement="right"` aligns to the right edge (default, for diff-column labels).
 *
 * The card is portaled to `document.body` so overflow-x on the comparison table
 * body does not clip it against the pinned column header.
 */
export function ImpactTooltip({
  impact,
  onOpenDrawer,
  placement = "right",
  children,
}: {
  impact: RowImpactPresentation;
  onOpenDrawer: (() => void) | null;
  placement?: "left" | "right";
  children: ReactNode;
}) {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const { visible, scheduleReveal, revealNow, scheduleHide, setVisible } = useHoverReveal();

  useLayoutEffect(() => {
    if (!visible) return;
    const update = () => {
      const el = triggerRef.current;
      if (el) setAnchor(el.getBoundingClientRect());
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [visible]);

  if (!impact.kind) return <>{children}</>;

  const card =
    visible && anchor
      ? createPortal(
          <ImpactTooltipCard
            impact={impact}
            placement={placement}
            style={overlayAboveAnchorStyle(anchor, {
              gap: TOOLTIP_GAP_PX,
              align: placement,
              viewport: window,
            })}
            onShow={revealNow}
            onHide={scheduleHide}
            onOpenDrawer={
              onOpenDrawer
                ? () => {
                    setVisible(false);
                    onOpenDrawer();
                  }
                : null
            }
          />,
          document.body,
        )
      : null;

  return (
    <div
      ref={triggerRef}
      className={cn(
        "relative",
        placement === "left" ? "block w-full" : "inline-flex justify-end",
      )}
      onMouseEnter={scheduleReveal}
      onMouseLeave={scheduleHide}
      onFocus={revealNow}
      onBlur={scheduleHide}
    >
      <span className={placement === "left" ? "block" : undefined}>{children}</span>
      {card}
    </div>
  );
}
