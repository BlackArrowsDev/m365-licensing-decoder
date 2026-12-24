import { describe, it, expect } from "vitest";
import { loadAllPlans, loadCatalogManifest } from "@/lib/plans";
import {
  ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER,
  MONTHLY_TERM_PREMIUM_MULTIPLIER,
} from "@/lib/pricingDisplay";

/** July 1, 2026 commercial with-Teams annual-term upfront list ($/user/mo). */
const JULY_2026_ANNUAL_UPFRONT: Record<string, number> = {
  "business-basic": 7.0,
  "business-standard": 14.0,
  "business-premium": 22.0,
  e1: 10.0,
  e3: 39.0,
  e5: 60.0,
  f1: 3.0,
  f3: 10.0,
};

/** NCE annual term, monthly billing plan (+5%). Verified 2026-09-01. */
const JULY_2026_ANNUAL_BILLED_MONTHLY: Record<string, number> = {
  "business-basic": 7.35,
  "business-standard": 14.7,
  "business-premium": 23.1,
  e1: 10.5,
  e3: 40.95,
  e5: 63.0,
  f1: 3.15,
  f3: 10.5,
};

/** NCE monthly term / P1M (+20%). Verified 2026-09-01. */
const JULY_2026_MONTHLY_TERM: Record<string, number> = {
  "business-basic": 8.4,
  "business-standard": 16.8,
  "business-premium": 26.4,
  e1: 12.0,
  e3: 46.8,
  e5: 72.0,
  f1: 3.6,
  f3: 12.0,
};

describe("July 2026 commercial pricing", () => {
  const plans = loadAllPlans();
  const byId = Object.fromEntries(plans.map((p) => [p.id, p]));

  it("should price exactly the eight canonical with-Teams SKUs", () => {
    expect(plans.map((p) => p.id).sort()).toEqual(
      Object.keys(JULY_2026_ANNUAL_UPFRONT).sort(),
    );
  });

  it("should use July 2026 annual-term upfront list prices", () => {
    for (const [id, price] of Object.entries(JULY_2026_ANNUAL_UPFRONT)) {
      expect(byId[id]?.pricePerUser, id).toBe(price);
    }
  });

  it("should name E1 as Office 365 E1 (no commercial Microsoft 365 E1)", () => {
    expect(byId.e1?.name).toBe("Office 365 E1");
  });

  it("should store both derived NCE prices as non-null numbers on every SKU", () => {
    for (const plan of plans) {
      expect(typeof plan.pricePerUserAnnualBilledMonthly, plan.id).toBe("number");
      expect(typeof plan.pricePerUserMonthlyTerm, plan.id).toBe("number");
      expect(plan.pricePerUserAnnualBilledMonthly, plan.id).toBe(
        JULY_2026_ANNUAL_BILLED_MONTHLY[plan.id],
      );
      expect(plan.pricePerUserMonthlyTerm, plan.id).toBe(
        JULY_2026_MONTHLY_TERM[plan.id],
      );
    }
  });

  it("should derive billed-monthly and monthly-term from the NCE multipliers", () => {
    for (const plan of plans) {
      expect(plan.pricePerUserAnnualBilledMonthly, plan.id).toBeCloseTo(
        plan.pricePerUser * ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER,
        10,
      );
      expect(plan.pricePerUserMonthlyTerm, plan.id).toBeCloseTo(
        plan.pricePerUser * MONTHLY_TERM_PREMIUM_MULTIPLIER,
        10,
      );
    }
  });

  it("should attach pricing and billing-plan provenance on the catalog manifest", () => {
    const m = loadCatalogManifest();
    expect(m.pricing?.sourceUrl).toBe(
      "https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates",
    );
    expect(m.pricing?.effectiveDate).toBe("2026-07-01");
    expect(m.pricing?.verifiedDate).toBe("2026-09-01");
    expect(m.pricing?.billingPlanPremiumSourceUrl).toBe(
      "https://learn.microsoft.com/partner-center/announcements/2025-march#republished-march-2025-nce-license-based-price-list-preview-for-expected-price-changes-in-april-2025",
    );
    expect(m.pricing?.billingPlanPremiumEffectiveDate).toBe("2025-04-01");
  });
});
