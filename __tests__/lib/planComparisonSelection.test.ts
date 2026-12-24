import { describe, it, expect } from "vitest";
import {
  resolvePlanComparisonSelection,
  swapPlanComparison,
} from "@/lib/planComparisonSelection";

describe("resolvePlanComparisonSelection", () => {
  it("should update the from plan when a different plan is selected", () => {
    expect(
      resolvePlanComparisonSelection({
        side: "from",
        selectedId: "e5",
        fromId: "business-basic",
        toId: "e3",
      }),
    ).toEqual({ fromId: "e5", toId: "e3" });
  });

  it("should update the to plan when a different plan is selected", () => {
    expect(
      resolvePlanComparisonSelection({
        side: "to",
        selectedId: "e5",
        fromId: "business-basic",
        toId: "e3",
      }),
    ).toEqual({ fromId: "business-basic", toId: "e5" });
  });

  it("should swap plans when the from dropdown selects the current to plan", () => {
    expect(
      resolvePlanComparisonSelection({
        side: "from",
        selectedId: "business-premium",
        fromId: "e5",
        toId: "business-premium",
      }),
    ).toEqual({ fromId: "business-premium", toId: "e5" });
  });

  it("should swap plans when the to dropdown selects the current from plan", () => {
    expect(
      resolvePlanComparisonSelection({
        side: "to",
        selectedId: "e5",
        fromId: "e5",
        toId: "business-premium",
      }),
    ).toEqual({ fromId: "business-premium", toId: "e5" });
  });
});

describe("swapPlanComparison", () => {
  it("should reverse from and to plan ids", () => {
    expect(swapPlanComparison("e5", "business-premium")).toEqual({
      fromId: "business-premium",
      toId: "e5",
    });
  });
});
