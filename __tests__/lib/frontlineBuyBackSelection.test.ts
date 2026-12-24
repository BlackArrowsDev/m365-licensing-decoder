import { describe, expect, it } from "vitest";
import {
  buildFrontlineBuyBackTransition,
  getFrontlineBuyBackPricing,
  type FrontlineAddOnCatalog,
  type FrontlineBuyBackTransition,
} from "@/lib/frontlineBuyBack";
import { loadFrontlineAddOnCatalog } from "@/lib/plans";
import type { Plan } from "@/lib/types";

const catalog: FrontlineAddOnCatalog = {
  addOns: [
    {
      id: "f5-security",
      label: "Security",
      name: "Microsoft Defender Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Security Add-on",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: [],
      restores: ["feature-a"],
    },
  ],
  unknownCoverage: [],
  combinedSuiteOption: {
    name: "Microsoft Defender + Purview Suite FLW",
    alsoKnownAs: "Microsoft 365 F5 Security + Compliance Add-on",
    pricePerUser: 13,
    pricePerUserAnnualBilledMonthly: 13.65,
    pricePerUserMonthlyTerm: 15.6,
    includes: ["Office 365 Safe Documents"],
  },
};

const plan = (id: string, tier: string, rank: string): Plan => ({
  id,
  name: id,
  family: "enterprise",
  maxUsers: null,
  pricePerUser: 10,
  pricePerUserAnnualBilledMonthly: 10.5,
  pricePerUserMonthlyTerm: 12,
  features: [
    {
      id: "feature-a",
      name: "Feature A",
      category: "test",
      tier,
      limits: { _rank: rank },
    },
  ],
});

describe("Frontline buy-back selections", () => {
  it("should load plain labels and display names without SKU codes", () => {
    const loadedCatalog = loadFrontlineAddOnCatalog();

    expect(loadedCatalog.addOns.map(({ label }) => label)).toEqual([
      "Security",
      "Compliance",
      "Teams Phone",
    ]);
    expect(
      [
        ...loadedCatalog.addOns.map(({ alsoKnownAs }) => alsoKnownAs),
        loadedCatalog.combinedSuiteOption.alsoKnownAs,
      ].join(" "),
    ).not.toMatch(/SPE_F5_/);
  });

  it("should price only switched-on counted add-ons", () => {
    const transition = {
      countedAddOns: [
        catalog.addOns[0],
        { ...catalog.addOns[0], id: "f5-compliance", label: "Compliance" },
      ],
      unadjustedSavings: {
        "annual-upfront": 29,
        "annual-monthly": 30.45,
        "monthly-term": 34.8,
      },
    } as FrontlineBuyBackTransition;

    const pricing = getFrontlineBuyBackPricing(
      transition,
      "annual-upfront",
      ["f5-security"],
    );

    expect(pricing.addOnPrices.map(({ addOn }) => addOn.id)).toEqual(["f5-security"]);
    expect(pricing.adjustedSaving).toBe(21);
  });

  it("should display tier-derived restoration values with spaces", () => {
    const fromPlan = plan("e3", "plan1", "1");
    const result = buildFrontlineBuyBackTransition({
      fromPlan,
      toPlan: plan("f3", "not-included", "0"),
      e5Plan: plan("e5", "plan2", "2"),
      diffs: [{ feature: fromPlan.features[0], status: "lost" }],
      catalog,
    });

    expect(result?.rows["feature-a"]).toMatchObject({
      restoredValue: "Plan 2",
      startingValue: "Plan 1",
    });
  });
});
