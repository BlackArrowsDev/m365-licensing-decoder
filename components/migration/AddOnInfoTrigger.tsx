"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { overlayAboveAnchorStyle } from "@/lib/overlayAboveAnchor";
import { HOVER_REVEAL_FADE_CLASS, useHoverReveal } from "@/components/migration/useHoverReveal";

const TOOLTIP_GAP_PX = 8;

export function useInfoTooltip() {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { visible: isVisible, scheduleReveal, revealNow, scheduleHide, setVisible: setIsVisible } =
    useHoverReveal();

  useLayoutEffect(() => {
    if (!isVisible) return;
    const update = () => {
      if (triggerRef.current) {
        setAnchor(triggerRef.current.getBoundingClientRect());
      }
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [isVisible]);

  const tooltip = (children: ReactNode) =>
    isVisible && anchor
      ? createPortal(
          <div
            role="tooltip"
            onMouseEnter={revealNow}
            onMouseLeave={scheduleHide}
            style={overlayAboveAnchorStyle(anchor, {
              gap: TOOLTIP_GAP_PX,
              align: "right",
              viewport: window,
            })}
            className={`z-50 w-72 rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed text-muted-foreground shadow-xl shadow-black/50 ${HOVER_REVEAL_FADE_CLASS}`}
          >
            {children}
          </div>,
          document.body,
        )
      : null;

  return { triggerRef, isVisible, scheduleReveal, revealNow, scheduleHide, setIsVisible, tooltip };
}

export function AddOnInfoTrigger({
  label,
  children,
  tone = "default",
}: {
  label: string;
  children: ReactNode;
  tone?: "default" | "success" | "inline";
}) {
  const { triggerRef, isVisible, scheduleReveal, revealNow, scheduleHide, setIsVisible, tooltip } =
    useInfoTooltip();

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={isVisible}
        onMouseEnter={scheduleReveal}
        onMouseLeave={scheduleHide}
        onFocus={revealNow}
        onBlur={scheduleHide}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") {
            setIsVisible((visible) => !visible);
          }
        }}
        className={
          tone === "inline"
            ? "inline-flex items-center justify-center text-sm font-semibold leading-none text-status-success-text focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            : tone === "success"
              ? "inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-success bg-success text-[11px] font-semibold text-ink-on-success focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              : "inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-border text-[11px] font-semibold text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        }
      >
        i
      </button>
      {tooltip(children)}
    </>
  );
}
