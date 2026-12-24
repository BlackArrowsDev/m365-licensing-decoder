import type { CSSProperties } from "react";
import { APP_LOGO_LABEL, APP_LOGO_MARK } from "@/lib/appBrand";
import {
  sidebarLogoSlotWidthPx,
  sidebarMotionTransition,
} from "@/lib/sidebarExpand";

export type AppLogoProps = {
  expanded: boolean;
  /** Outer slot size in px when collapsed (square). Default 40 matches module icons. */
  height?: number;
  className?: string;
};

/**
 * Sidebar logo: a sign plate that shows the short mark when collapsed and the
 * full label when expanded. The label reveals through a CSS grid 0fr→1fr
 * transition so the plate widens smoothly with the rail.
 */
export function AppLogo({ expanded, height = 40, className }: AppLogoProps) {
  const reveal: CSSProperties = {
    display: "inline-grid",
    gridTemplateColumns: expanded ? "minmax(0, 1fr)" : "0fr",
    transition: sidebarMotionTransition("grid-template-columns"),
  };

  return (
    <div
      data-logo-slot
      className={`overflow-hidden ${className ?? ""}`.trim()}
      style={{
        width: sidebarLogoSlotWidthPx(expanded),
        height,
        transition: sidebarMotionTransition("width"),
      }}
    >
      <div
        id="app-logo"
        data-expanded={expanded ? "true" : "false"}
        className="flex h-full w-full items-center justify-center gap-1.5 overflow-hidden rounded-[8px] bg-[var(--brand-fill)] px-2 font-display text-[15px] font-bold leading-none text-[color:var(--brand-fill-ink)]"
      >
        {expanded ? null : <span>{APP_LOGO_MARK}</span>}
        <span style={reveal}>
          <span className="overflow-hidden whitespace-nowrap">
            {APP_LOGO_LABEL}
          </span>
        </span>
      </div>
    </div>
  );
}
