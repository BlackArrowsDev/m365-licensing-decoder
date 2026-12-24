import { describe, expect, it } from "vitest";
import {
  formatPlanTransitionLabel,
  splitPlanTransitionHeading,
} from "@/lib/planTransitionLabel";

describe("formatPlanTransitionLabel", () => {
  it("should join plan names with a plain > separator, not a Unicode arrow", () => {
    expect(formatPlanTransitionLabel("Business Basic", "E3")).toBe(
      "Business Basic > E3",
    );
    expect(formatPlanTransitionLabel("Business Basic", "E3")).not.toMatch(/→/);
  });
});

describe("splitPlanTransitionHeading", () => {
  it("should split Unicode arrow headings into plan parts", () => {
    expect(splitPlanTransitionHeading("Business Basic → E3")).toEqual([
      "Business Basic",
      "E3",
    ]);
  });

  it("should split plain > headings into plan parts", () => {
    expect(splitPlanTransitionHeading("Business Basic > E3")).toEqual([
      "Business Basic",
      "E3",
    ]);
  });

  it("should keep non-transition headings as a single segment", () => {
    expect(splitPlanTransitionHeading("Land on E3: email threat protection")).toEqual([
      "Land on E3: email threat protection",
    ]);
  });
});
