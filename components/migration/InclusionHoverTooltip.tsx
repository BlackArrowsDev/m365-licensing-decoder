"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { overlayAboveAnchorStyle } from "@/lib/overlayAboveAnchor";
import { HOVER_REVEAL_FADE_CLASS, useHoverReveal } from "@/components/migration/useHoverReveal";

const TOOLTIP_GAP_PX = 8;

/**
 * Immediate hover label, portaled so comparison-table overflow does not clip it.
 * Native `title` is delayed and easy to miss on the 16px inclusion icons.
 */
export function InclusionHoverTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const { visible, scheduleReveal, revealNow, scheduleHide } = useHoverReveal();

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

  const card =
    visible && anchor
      ? createPortal(
          <div
            role="tooltip"
            style={overlayAboveAnchorStyle(anchor, {
              gap: TOOLTIP_GAP_PX,
              align: "left",
              viewport: window,
            })}
            className={`pointer-events-none z-[60] max-w-xs rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground shadow-card ${HOVER_REVEAL_FADE_CLASS}`}
          >
            {label}
          </div>,
          document.body,
        )
      : null;

  return (
    <div
      ref={triggerRef}
      className="inline-flex items-center justify-center"
      onMouseEnter={scheduleReveal}
      onMouseLeave={scheduleHide}
      onFocus={revealNow}
      onBlur={scheduleHide}
    >
      {children}
      {card}
    </div>
  );
}
