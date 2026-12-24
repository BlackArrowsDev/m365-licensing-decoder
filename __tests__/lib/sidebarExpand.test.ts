import { describe, it, expect } from "vitest";
import {
  SIDEBAR_COLLAPSED_WIDTH_REM,
  SIDEBAR_EXPANDED_WIDTH_REM,
  SIDEBAR_HOVER_EXPAND_DELAY_MS,
  SIDEBAR_LOGO_SLOT_COLLAPSED_PX,
  SIDEBAR_LOGO_SLOT_EXPANDED_PX,
  SIDEBAR_WIDTH_TRANSITION_MS,
  SIDEBAR_COLLAPSE_SOFT_CLOSE_MS,
  SIDEBAR_COLLAPSE_TRANSITION_MS,
  SIDEBAR_TRANSITION_EASING,
  SIDEBAR_ASIDE_TRANSITION_CLASS,
  SIDEBAR_MODULE_MARK_EDGE_FADE_PX,
  isSidebarVisuallyExpanded,
  sidebarLogoSlotWidthPx,
  sidebarMotionTransition,
  SIDEBAR_MODULE_MARK_COLLAPSED_PX,
  SIDEBAR_MODULE_MARK_EXPANDED_PX,
} from "@/lib/sidebarExpand";

describe("sidebarExpand", () => {
  it("should open on hover after the same short delay Cursor uses", () => {
    expect(SIDEBAR_HOVER_EXPAND_DELAY_MS).toBe(100);
  });

  it("should match the Cursor sidebar width timing in both directions", () => {
    expect(SIDEBAR_WIDTH_TRANSITION_MS).toBe(150);
    expect(SIDEBAR_TRANSITION_EASING).toBe("ease-out");
    expect(SIDEBAR_COLLAPSE_TRANSITION_MS).toBe(SIDEBAR_WIDTH_TRANSITION_MS);
  });

  it("should fade clipped letters only at the end of that same close", () => {
    expect(SIDEBAR_COLLAPSE_SOFT_CLOSE_MS).toBe(20);
    expect(SIDEBAR_COLLAPSE_SOFT_CLOSE_MS).toBeLessThan(
      SIDEBAR_COLLAPSE_TRANSITION_MS,
    );
  });

  it("should fade clipped letters across a short edge", () => {
    expect(SIDEBAR_MODULE_MARK_EDGE_FADE_PX).toBeGreaterThan(0);
    expect(SIDEBAR_MODULE_MARK_EDGE_FADE_PX).toBeLessThan(
      SIDEBAR_MODULE_MARK_COLLAPSED_PX / 2,
    );
  });

  it("should point inline motion at the shared timing variables", () => {
    expect(sidebarMotionTransition("width")).toBe(
      "width var(--sidebar-motion-duration) var(--sidebar-motion-easing)",
    );
  });

  it("should expose a reusable aside transition class", () => {
    expect(SIDEBAR_ASIDE_TRANSITION_CLASS).toBe("sidebar-width-transition");
  });

  it("should treat the sidebar as expanded when not collapsed", () => {
    expect(isSidebarVisuallyExpanded(false)).toBe(true);
  });

  it("should treat the sidebar as collapsed when collapsed", () => {
    expect(isSidebarVisuallyExpanded(true)).toBe(false);
  });

  it("should expose rail widths that fit a future mobile drawer or top bar", () => {
    expect(SIDEBAR_COLLAPSED_WIDTH_REM).toBe(4);
    expect(SIDEBAR_EXPANDED_WIDTH_REM).toBe(16);
  });

  it("should size the logo slot to the mark when collapsed and the wordmark when expanded", () => {
    expect(SIDEBAR_LOGO_SLOT_COLLAPSED_PX).toBe(40);
    expect(SIDEBAR_LOGO_SLOT_EXPANDED_PX).toBeGreaterThan(
      SIDEBAR_LOGO_SLOT_COLLAPSED_PX,
    );
    expect(sidebarLogoSlotWidthPx(false)).toBe(SIDEBAR_LOGO_SLOT_COLLAPSED_PX);
    expect(sidebarLogoSlotWidthPx(true)).toBe(SIDEBAR_LOGO_SLOT_EXPANDED_PX);
  });

  it("should size every module mark to the same pill when expanded", () => {
    expect(SIDEBAR_MODULE_MARK_COLLAPSED_PX).toBe(40);
    expect(SIDEBAR_MODULE_MARK_EXPANDED_PX).toBeGreaterThan(
      SIDEBAR_MODULE_MARK_COLLAPSED_PX,
    );
  });
});
