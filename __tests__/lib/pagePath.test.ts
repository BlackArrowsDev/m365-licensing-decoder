import { describe, it, expect } from "vitest";
import {
  ADVISE_TITLE,
  COMPARE_TITLE,
  HOME_TITLE,
  VISUALIZE_TITLE,
  pageTitleForNav,
} from "@/lib/pagePath";

describe("pagePath", () => {
  it("should return sidebar-aligned titles for each nav area", () => {
    expect(pageTitleForNav("home")).toBe(HOME_TITLE);
    expect(pageTitleForNav("compare")).toBe(COMPARE_TITLE);
    expect(pageTitleForNav("advise")).toBe(ADVISE_TITLE);
    expect(pageTitleForNav("visualize")).toBe(VISUALIZE_TITLE);
  });

  it("should use short product labels", () => {
    expect(COMPARE_TITLE).toBe("Compare");
    expect(ADVISE_TITLE).toBe("Advise");
    expect(VISUALIZE_TITLE).toBe("Visualize");
  });
});
