import { describe, it, expect } from "vitest";
import {
  ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER,
  MONTHLY_TERM_PREMIUM_MULTIPLIER,
  annualUpfrontSavingsPromoLabel,
  comparisonSupportsMonthToMonth,
  monthToMonthUnavailableHint,
  planSupportsPurchaseOption,
  pricePerUserForPurchaseOption,
} from "@/lib/pricingDisplay";
import type { Plan } from "@/lib/types";

function mkPlan(
  overrides: Partial<Plan> & Pick<Plan, "pricePerUser">,
): Pick<
  Plan,
  | "name"
  | "family"
  | "pricePerUser"
  | "pricePerUserAnnualBilledMonthly"
  | "pricePerUserMonthlyTerm"
> {
  return {
    name: overrides.name ?? "Microsoft 365 E3",
    family: overrides.family ?? "enterprise",
    pricePerUser: overrides.pricePerUser,
    pricePerUserAnnualBilledMonthly:
      overrides.pricePerUserAnnualBilledMonthly ?? null,
    pricePerUserMonthlyTerm: overrides.pricePerUserMonthlyTerm ?? null,
  };
}

const e3 = mkPlan({
  name: "Microsoft 365 E3",
  pricePerUser: 39,
  pricePerUserAnnualBilledMonthly: 40.95,
  pricePerUserMonthlyTerm: 46.8,
});

describe("pricingDisplay", () => {
  it("should resolve all three purchase options for a fully priced SKU", () => {
    expect(pricePerUserForPurchaseOption(e3, "annual-upfront")).toBe(39);
    expect(pricePerUserForPurchaseOption(e3, "annual-monthly")).toBe(40.95);
    expect(pricePerUserForPurchaseOption(e3, "monthly-term")).toBe(46.8);
  });

  it("should return null when a hypothetical SKU has no monthly term", () => {
    const intune = mkPlan({
      name: "Microsoft Intune",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: null,
    });
    expect(pricePerUserForPurchaseOption(intune, "annual-upfront")).toBe(8);
    expect(pricePerUserForPurchaseOption(intune, "annual-monthly")).toBe(8.4);
    expect(pricePerUserForPurchaseOption(intune, "monthly-term")).toBeNull();
  });

  it("should return null when a hypothetical SKU has no annual billed-monthly plan", () => {
    const sku = mkPlan({
      name: "Standalone Exchange",
      pricePerUser: 4,
      pricePerUserAnnualBilledMonthly: null,
      pricePerUserMonthlyTerm: 4.8,
    });
    expect(pricePerUserForPurchaseOption(sku, "annual-monthly")).toBeNull();
    expect(planSupportsPurchaseOption(sku, "annual-monthly")).toBe(false);
    expect(planSupportsPurchaseOption(sku, "monthly-term")).toBe(true);
  });

  it("should derive both NCE premiums from the documented multipliers", () => {
    expect(39 * ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER).toBeCloseTo(40.95, 10);
    expect(39 * MONTHLY_TERM_PREMIUM_MULTIPLIER).toBeCloseTo(46.8, 10);
  });

  it("should derive both savings labels from their multipliers rather than literals", () => {
    const vsMonthlyTerm = 1 - 1 / MONTHLY_TERM_PREMIUM_MULTIPLIER;
    const vsAnnualMonthly = 1 - 1 / ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER;
    expect(annualUpfrontSavingsPromoLabel("monthly-term")).toBe(
      `Save ${Math.round(vsMonthlyTerm * 100)}% with an annual term, paid upfront`,
    );
    expect(annualUpfrontSavingsPromoLabel("annual-monthly")).toBe(
      `Save ${Math.round(vsAnnualMonthly * 100)}% by paying upfront`,
    );
  });

  it("should name annual upfront as the destination, not the option already selected", () => {
    expect(annualUpfrontSavingsPromoLabel("monthly-term")).toMatch(
      /annual term, paid upfront/,
    );
    expect(annualUpfrontSavingsPromoLabel("annual-monthly")).toMatch(
      /paying upfront/,
    );
    expect(annualUpfrontSavingsPromoLabel("monthly-term")).not.toMatch(/vs /);
    expect(annualUpfrontSavingsPromoLabel("annual-monthly")).not.toMatch(/vs /);
    expect(annualUpfrontSavingsPromoLabel("monthly-term")).not.toMatch(
      /billed monthly/,
    );
  });

  it("should treat a purchase option as available only when that price exists", () => {
    expect(planSupportsPurchaseOption(e3, "monthly-term")).toBe(true);
    expect(
      planSupportsPurchaseOption(mkPlan({ pricePerUser: 39 }), "monthly-term"),
    ).toBe(false);
  });

  it("should treat annual upfront as unavailable when the baseline price is null", () => {
    const noUpfront = { ...e3, pricePerUser: null };
    expect(planSupportsPurchaseOption(noUpfront, "annual-upfront")).toBe(false);
    expect(comparisonSupportsMonthToMonth(e3, noUpfront, "annual-upfront")).toBe(
      false,
    );
  });

  it("should allow an option for a comparison only when both plans support it", () => {
    const noMonthly = mkPlan({
      name: "Microsoft Intune",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: null,
    });
    expect(comparisonSupportsMonthToMonth(e3, e3, "monthly-term")).toBe(true);
    expect(comparisonSupportsMonthToMonth(e3, noMonthly, "monthly-term")).toBe(
      false,
    );
    expect(comparisonSupportsMonthToMonth(e3, noMonthly, "annual-monthly")).toBe(
      true,
    );
    expect(
      comparisonSupportsMonthToMonth(noMonthly, noMonthly, "monthly-term"),
    ).toBe(false);
  });

  it("should name the blocking plan, not the family, when a monthly term is missing", () => {
    const noMonthly = mkPlan({
      name: "Microsoft Intune",
      family: "enterprise",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: null,
    });
    expect(monthToMonthUnavailableHint(e3, noMonthly, "monthly-term")).toBe(
      "A monthly term is not offered for Microsoft Intune. Annual term only.",
    );
    expect(monthToMonthUnavailableHint(e3, noMonthly, "monthly-term")).not.toMatch(
      /Enterprise|Frontline|Business/,
    );
  });

  it("should name both plans when two SKUs lack the selected option", () => {
    const intune = mkPlan({
      name: "Microsoft Intune",
      pricePerUser: 8,
      pricePerUserMonthlyTerm: null,
    });
    const defender = mkPlan({
      name: "Defender for Cloud Apps",
      pricePerUser: 3,
      pricePerUserMonthlyTerm: null,
    });
    expect(
      monthToMonthUnavailableHint(intune, defender, "monthly-term"),
    ).toBe(
      "A monthly term is not offered for Microsoft Intune or Defender for Cloud Apps. Annual term only.",
    );
  });

  it("should explain a missing annual billed-monthly option by plan name", () => {
    const sku = mkPlan({
      name: "Standalone Exchange",
      pricePerUser: 4,
      pricePerUserAnnualBilledMonthly: null,
      pricePerUserMonthlyTerm: 4.8,
    });
    expect(monthToMonthUnavailableHint(e3, sku, "annual-monthly")).toBe(
      "An annual term billed monthly is not offered for Standalone Exchange.",
    );
  });
});
