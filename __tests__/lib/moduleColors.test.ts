import { describe, it, expect } from "vitest";
import { modulePrimaryFillClass } from "@/lib/moduleColors";

describe("modulePrimaryFillClass", () => {
  it("should map each module to its module token", () => {
    expect(modulePrimaryFillClass("compare")).toMatch(/--module-compare/);
    expect(modulePrimaryFillClass("advise")).toMatch(/--module-advise/);
    expect(modulePrimaryFillClass("visualize")).toMatch(/--module-visualize/);
  });

  it("should take the text color from the module ink token so themes can change it", () => {
    expect(modulePrimaryFillClass("advise")).toContain("text-[color:var(--module-advise-ink)]");
  });

  it("should use group-hover when requested for landing cards", () => {
    expect(modulePrimaryFillClass("compare", { groupHover: true })).toMatch(
      /group-hover:bg-\[var\(--module-compare-hover\)\]/,
    );
  });
});
