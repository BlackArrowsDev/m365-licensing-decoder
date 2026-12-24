import { describe, it, expect } from "vitest";
import {
  ADVISE_TITLE,
  COMPARE_TITLE,
  SITE_NAV_ITEMS,
  VISUALIZE_TITLE,
} from "@/lib/pagePath";
import { ADVISE_HREF, COMPARE_HREF, VISUALIZE_HREF } from "@/lib/routes";

describe("pagePath", () => {
  it("should use short product labels", () => {
    expect(COMPARE_TITLE).toBe("Compare");
    expect(ADVISE_TITLE).toBe("Advise");
    expect(VISUALIZE_TITLE).toBe("Visualize");
  });

  it("should list the modules for the top nav in order", () => {
    expect(SITE_NAV_ITEMS).toEqual([
      { key: "compare", title: COMPARE_TITLE, href: COMPARE_HREF },
      { key: "advise", title: ADVISE_TITLE, href: ADVISE_HREF },
      { key: "visualize", title: VISUALIZE_TITLE, href: VISUALIZE_HREF, isComingSoon: true },
    ]);
  });
});
