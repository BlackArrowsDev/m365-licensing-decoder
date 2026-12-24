import { describe, it, expect } from "vitest";
import {
  APP_DISPLAY_NAME,
  BRAND_ASSETS_VERSION,
  APP_LOGO_LABEL,
  MODULE_CARD_ADVISE_SRC,
  MODULE_CARD_COMPARE_SRC,
  MODULE_CARD_VISUALIZE_LIVE_SRC,
  MODULE_CARD_VISUALIZE_SRC,
} from "@/lib/appBrand";

describe("appBrand", () => {
  it("should expose the Microsoft Licensing Decoder display name", () => {
    expect(APP_DISPLAY_NAME).toBe("Microsoft Licensing Decoder");
  });

  it("should expose the short wordmark for the top nav", () => {
    expect(APP_LOGO_LABEL).toBe("Licensing Decoder");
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
