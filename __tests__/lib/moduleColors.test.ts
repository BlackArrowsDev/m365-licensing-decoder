import { describe, it, expect } from "vitest";
import { modulePrimaryFillClass } from "@/lib/moduleColors";

describe("modulePrimaryFillClass", () => {
  it("should map Compare to green, Advise to magenta, Visualize to orange", () => {
    expect(modulePrimaryFillClass("compare")).toMatch(/--module-compare/);
    expect(modulePrimaryFillClass("advise")).toMatch(/--module-advise/);
    expect(modulePrimaryFillClass("visualize")).toMatch(/--module-visualize/);
  });

  it("should use group-hover when requested for landing cards", () => {
    expect(modulePrimaryFillClass("compare", { groupHover: true })).toMatch(
      /group-hover:bg-\[var\(--module-compare-hover\)\]/,
    );
  });
});
