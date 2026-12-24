import { describe, it, expect } from "vitest";
import { loadAllPlans, loadCategories, loadFamilies, loadTiers } from "@/lib/plans";

describe("data integrity", () => {
  const plans = loadAllPlans();
  const categories = loadCategories();
  const families = loadFamilies();
  const tiers = loadTiers();
  const categoryIds = new Set(categories.map((c) => c.id));
  const familyIds = new Set(families.map((f) => f.id));
  const tierIds = new Set(tiers.map((t) => t.id));

  it("all plans have unique IDs", () => {
    const ids = plans.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("all plans reference valid families", () => {
    for (const plan of plans) {
      expect(
        familyIds.has(plan.family),
        `${plan.id} has invalid family: ${plan.family}`
      ).toBe(true);
    }
  });

  it("all features reference valid categories", () => {
    for (const plan of plans) {
      for (const feature of plan.features) {
        expect(
          categoryIds.has(feature.category),
          `${plan.id}/${feature.id} has invalid category: ${feature.category}`
        ).toBe(true);
      }
    }
  });

  it("all features reference valid tiers", () => {
    for (const plan of plans) {
      for (const feature of plan.features) {
        expect(
          tierIds.has(feature.tier),
          `${plan.id}/${feature.id} has invalid tier: ${feature.tier}`
        ).toBe(true);
      }
    }
  });

  it("no duplicate feature IDs within a plan", () => {
    for (const plan of plans) {
      const ids = plan.features.map((f) => f.id);
      expect(new Set(ids).size, `${plan.id} has duplicate feature IDs`).toBe(
        ids.length
      );
    }
  });

  it("all plans have required fields", () => {
    for (const plan of plans) {
      expect(plan.id, "plan missing id").toBeTruthy();
      expect(plan.name, `${plan.id} missing name`).toBeTruthy();
      expect(plan.family, `${plan.id} missing family`).toBeTruthy();
      expect(typeof plan.pricePerUser, `${plan.id} pricePerUser not a number`).toBe(
        "number"
      );
      expect(
        plan.pricePerUserAnnualBilledMonthly === null ||
          typeof plan.pricePerUserAnnualBilledMonthly === "number",
        `${plan.id} pricePerUserAnnualBilledMonthly must be a number or null`,
      ).toBe(true);
      expect(
        plan.pricePerUserMonthlyTerm === null ||
          typeof plan.pricePerUserMonthlyTerm === "number",
        `${plan.id} pricePerUserMonthlyTerm must be a number or null`,
      ).toBe(true);
      expect(plan.features.length, `${plan.id} has no features`).toBeGreaterThan(0);
    }
  });

  it("should include Office for the web when Office desktop is listed", () => {
    for (const plan of plans) {
      const hasDesktop = plan.features.some((f) => f.id === "office-desktop");
      const hasWeb = plan.features.some((f) => f.id === "office-web");
      expect(
        !hasDesktop || hasWeb,
        `${plan.id}: Microsoft 365 Apps (desktop) SKUs include Office for the web — add office-web or remove office-desktop`,
      ).toBe(true);
    }
  });
});
