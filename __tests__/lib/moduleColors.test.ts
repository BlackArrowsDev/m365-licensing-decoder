import { describe, it, expect } from "vitest";
import { moduleMarkClasses, modulePrimaryFillClass } from "@/lib/moduleColors";

describe("modulePrimaryFillClass", () => {
  it("should map Compare to green, Advise to magenta, Visualize to orange", () => {
    expect(modulePrimaryFillClass("compare")).toMatch(/--module-compare/);
    expect(modulePrimaryFillClass("advise")).toMatch(/--module-advise/);
    expect(modulePrimaryFillClass("visualize")).toMatch(/--module-visualize/);
  });

  it("should take the text color from the module ink token so themes can change it", () => {
    expect(modulePrimaryFillClass("advise")).toContain("text-[color:var(--module-advise-ink)]");
  });

  it("should give module marks the module fill and ink", () => {
    expect(moduleMarkClasses("compare")).toEqual({
      fill: "bg-[var(--module-compare)]",
      ink: "text-[color:var(--module-compare-ink)]",
    });
  });

  it("should use group-hover when requested for landing cards", () => {
    expect(modulePrimaryFillClass("compare", { groupHover: true })).toMatch(
      /group-hover:bg-\[var\(--module-compare-hover\)\]/,
    );
  });
});
