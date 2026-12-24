import { describe, it, expect, afterEach, vi } from "vitest";
import {
  COMPARISON_TABLE_HEADER_HEIGHT_VAR,
  SITE_HEADER_CONDENSE_SCROLL_Y,
  SITE_HEADER_HEIGHT_VAR,
  clearDocumentCssLength,
  publishElementHeightVar,
  stackedScrollPaddingTop,
  stackedStickyTop,
} from "@/lib/stickyLayout";

describe("stickyLayout", () => {
  afterEach(() => {
    document.documentElement.style.removeProperty(SITE_HEADER_HEIGHT_VAR);
    document.documentElement.style.removeProperty(
      COMPARISON_TABLE_HEADER_HEIGHT_VAR,
    );
  });

  it("should offset stacked sticky elements with a CSS variable, not a pixel literal", () => {
    expect(stackedStickyTop(SITE_HEADER_HEIGHT_VAR)).toBe(
      `var(${SITE_HEADER_HEIGHT_VAR}, 0px)`,
    );
    expect(stackedStickyTop(SITE_HEADER_HEIGHT_VAR)).not.toMatch(
      /var\(--site-header-height,\s*[1-9]\d*px\)/,
    );
  });

  it("should pad document scroll by both sticky header heights", () => {
    expect(stackedScrollPaddingTop()).toBe(
      `calc(var(${SITE_HEADER_HEIGHT_VAR}, 0px) + var(${COMPARISON_TABLE_HEADER_HEIGHT_VAR}, 0px))`,
    );
  });

  it("should condense the site header after a small scroll, before the table pins", () => {
    expect(SITE_HEADER_CONDENSE_SCROLL_Y).toBeGreaterThan(0);
    expect(SITE_HEADER_CONDENSE_SCROLL_Y).toBeLessThan(48);
  });

  it("should publish rounded element height onto the document element", () => {
    const el = document.createElement("div");
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
      height: 96.6,
      width: 0,
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const stop = publishElementHeightVar(el, SITE_HEADER_HEIGHT_VAR);

    expect(
      document.documentElement.style.getPropertyValue(SITE_HEADER_HEIGHT_VAR),
    ).toBe("97px");

    stop();
    expect(
      document.documentElement.style.getPropertyValue(SITE_HEADER_HEIGHT_VAR),
    ).toBe("");
  });

  it("should clear the CSS variable on teardown", () => {
    document.documentElement.style.setProperty(SITE_HEADER_HEIGHT_VAR, "80px");
    clearDocumentCssLength(SITE_HEADER_HEIGHT_VAR);
    expect(
      document.documentElement.style.getPropertyValue(SITE_HEADER_HEIGHT_VAR),
    ).toBe("");
  });
});
