import { describe, it, expect } from "vitest";
import { sortPlansForComparison } from "@/lib/planOrdering";
import type { Family, Plan } from "@/lib/types";

function mkPlan(
  id: string,
  name: string,
  family: string,
  pricePerUser: number,
): Plan {
  return {
    id,
    name,
    family,
    maxUsers: 300,
    pricePerUser,
    pricePerUserAnnualBilledMonthly: null,
    pricePerUserMonthlyTerm: null,
    features: [],
  };
}

const families: Family[] = [
  {
    id: "business",
    name: "Business",
    description: "Business",
    color: "#4fc3f7",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Enterprise",
    color: "#81c784",
  },
  {
    id: "frontline",
    name: "Frontline",
    description: "Frontline",
    color: "#ffb74d",
  },
];

describe("sortPlansForComparison", () => {
  it("should order plans by family (families.yaml order), then by price ascending within each family", () => {
    const plans = [
      mkPlan("e5", "Microsoft 365 E5", "enterprise", 60),
      mkPlan("business-premium", "Microsoft 365 Business Premium", "business", 22),
      mkPlan("f1", "Microsoft 365 F1", "frontline", 3),
      mkPlan("business-basic", "Microsoft 365 Business Basic", "business", 7),
      mkPlan("e1", "Office 365 E1", "enterprise", 10),
      mkPlan("business-standard", "Microsoft 365 Business Standard", "business", 14),
      mkPlan("f3", "Microsoft 365 F3", "frontline", 10),
      mkPlan("e3", "Microsoft 365 E3", "enterprise", 39),
    ];

    const sorted = sortPlansForComparison(plans, families);

    expect(sorted.map((p) => p.id)).toEqual([
      "business-basic",
      "business-standard",
      "business-premium",
      "e1",
      "e3",
      "e5",
      "f1",
      "f3",
    ]);
  });

  it("should not mutate the input array", () => {
    const plans = [
      mkPlan("e5", "Microsoft 365 E5", "enterprise", 60),
      mkPlan("business-basic", "Microsoft 365 Business Basic", "business", 7),
    ];
    const before = plans.map((p) => p.id);

    sortPlansForComparison(plans, families);

    expect(plans.map((p) => p.id)).toEqual(before);
  });

  it("should place unknown families after known families, then by price", () => {
    const plans = [
      mkPlan("mystery-b", "Mystery B", "unknown", 20),
      mkPlan("business-basic", "Microsoft 365 Business Basic", "business", 7),
      mkPlan("mystery-a", "Mystery A", "unknown", 5),
    ];

    const sorted = sortPlansForComparison(plans, families);

    expect(sorted.map((p) => p.id)).toEqual([
      "business-basic",
      "mystery-a",
      "mystery-b",
    ]);
  });

  it("should break price ties by plan name", () => {
    const plans = [
      mkPlan("z-plan", "Z Plan", "business", 10),
      mkPlan("a-plan", "A Plan", "business", 10),
    ];

    const sorted = sortPlansForComparison(plans, families);

    expect(sorted.map((p) => p.id)).toEqual(["a-plan", "z-plan"]);
  });
});
