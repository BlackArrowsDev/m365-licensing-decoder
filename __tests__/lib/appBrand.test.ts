import { describe, it, expect } from "vitest";
import {
  APP_DISPLAY_NAME,
  BRAND_ASSETS_VERSION,
  APP_LOGO_LABEL,
  APP_LOGO_MARK,
  MODULE_CARD_ADVISE_SRC,
  MODULE_CARD_COMPARE_SRC,
  MODULE_CARD_VISUALIZE_LIVE_SRC,
  MODULE_CARD_VISUALIZE_SRC,
  SIDEBAR_ADVISE_ICON_SRC,
  SIDEBAR_COMPARE_ICON_SRC,
  SIDEBAR_VISUALIZE_ICON_SRC,
} from "@/lib/appBrand";

describe("appBrand", () => {
  it("should expose the Microsoft Licensing Decoder display name", () => {
    expect(APP_DISPLAY_NAME).toBe("Microsoft Licensing Decoder");
  });

  it("should expose the short mark and full label for the sidebar logo", () => {
    expect(APP_LOGO_MARK).toBe("LD");
    expect(APP_LOGO_LABEL).toBe("Licensing Decoder");
  });

  it("should expose versioned sidebar module icon paths", () => {
    const v = `?v=${BRAND_ASSETS_VERSION}`;
    expect(SIDEBAR_COMPARE_ICON_SRC).toBe(`/brand/sidebar-compare.png${v}`);
    expect(SIDEBAR_ADVISE_ICON_SRC).toBe(`/brand/sidebar-advise.png${v}`);
    expect(SIDEBAR_VISUALIZE_ICON_SRC).toBe(`/brand/sidebar-visualize.png${v}`);
  });

  it("should expose versioned landing card artwork paths", () => {
    const v = `?v=${BRAND_ASSETS_VERSION}`;
    expect(MODULE_CARD_COMPARE_SRC).toBe(`/brand/modules/card-compare.png${v}`);
    expect(MODULE_CARD_ADVISE_SRC).toBe(`/brand/modules/card-advise.png${v}`);
    expect(MODULE_CARD_VISUALIZE_SRC).toBe(
      `/brand/modules/card-visualize.png${v}`,
    );
    expect(MODULE_CARD_VISUALIZE_LIVE_SRC).toBe(
      `/brand/modules/card-visualize-orange.png${v}`,
    );
  });
});
