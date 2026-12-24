import { describe, it, expect } from "vitest";
import {
  formatCatalogLastUpdated,
  loadAllPlans,
  loadCatalogManifest,
  loadFrontlineAddOnCatalog,
  loadPlan,
  loadCategories,
  loadFamilies,
  loadTiers,
} from "@/lib/plans";

describe("loadAllPlans", () => {
  it("loads all plan YAML files from data/plans/", () => {
    const plans = loadAllPlans();
    expect(plans.length).toBeGreaterThanOrEqual(8);
    for (const plan of plans) {
      expect(plan.id).toBeTruthy();
      expect(plan.name).toBeTruthy();
      expect(plan.family).toBeTruthy();
      expect(typeof plan.pricePerUser).toBe("number");
      expect(plan.features.length).toBeGreaterThan(0);
    }
  });
});

describe("loadPlan", () => {
  it("loads a specific plan by ID", () => {
    const plan = loadPlan("business-basic");
    expect(plan).toBeDefined();
    expect(plan!.id).toBe("business-basic");
    expect(plan!.name).toBe("Microsoft 365 Business Basic");
  });

  it("returns undefined for unknown plan ID", () => {
    const plan = loadPlan("nonexistent-plan");
    expect(plan).toBeUndefined();
  });
});

describe("loadCategories", () => {
  it("loads category metadata", () => {
    const categories = loadCategories();
    expect(categories.length).toBeGreaterThan(0);
    const email = categories.find((c) => c.id === "email");
    expect(email).toBeDefined();
    expect(email!.name).toBe("Email & Calendar");
  });
});

describe("loadFamilies", () => {
  it("loads family metadata", () => {
    const families = loadFamilies();
    expect(families.length).toBeGreaterThan(0);
    const biz = families.find((f) => f.id === "business");
    expect(biz).toBeDefined();
    expect(biz!.color).toBe("#4fc3f7");
  });
});

describe("loadCatalogManifest", () => {
  it("should load version, lastUpdated, and pricing provenance from data/catalog-manifest.yaml", () => {
    const m = loadCatalogManifest();
    expect(m.version).toBeGreaterThanOrEqual(1);
    expect(m.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(m.pricing?.sourceUrl).toMatch(/^https:\/\//);
    expect(m.pricing?.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(m.pricing?.verifiedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("should load Frontline add-on pricing provenance", () => {
    const manifest = loadCatalogManifest();

    expect(manifest.addOnPricing).toEqual({
      source: "Pax8 CSP catalog, suggested retail price",
      verifiedDate: "2026-09-22",
      corroboratingSourceUrl:
        "https://www.microsoft.com/en-us/licensing/news/new_f5_security_and_compliance_offer_for_frontline_workers",
    });
  });
});

describe("loadFrontlineAddOnCatalog", () => {
  it("should load the three exact suggested-retail price sets", () => {
    const catalog = loadFrontlineAddOnCatalog();

    expect(
      catalog.addOns.map(
        ({
          id,
          pricePerUser,
          pricePerUserAnnualBilledMonthly,
          pricePerUserMonthlyTerm,
        }) => [
          id,
          pricePerUser,
          pricePerUserAnnualBilledMonthly,
          pricePerUserMonthlyTerm,
        ],
      ),
    ).toEqual([
      ["f5-security", 8, 8.4, 9.6],
      ["f5-compliance", 8, 8.4, 9.6],
      ["teams-phone-flw", 5, 5.25, 6],
    ]);
  });
});

describe("formatCatalogLastUpdated", () => {
  it("should format ISO date as a long locale string in UTC", () => {
    expect(formatCatalogLastUpdated("2026-04-07", "en-US")).toMatch(/April/);
    expect(formatCatalogLastUpdated("2026-04-07", "en-US")).toMatch(/2026/);
  });
});

describe("loadTiers", () => {
  it("loads tier ranking data", () => {
    const tiers = loadTiers();
    expect(tiers.length).toBeGreaterThan(0);
    const plan1 = tiers.find((t) => t.id === "plan1");
    const plan2 = tiers.find((t) => t.id === "plan2");
    expect(plan1).toBeDefined();
    expect(plan2).toBeDefined();
    expect(plan2!.rank).toBeGreaterThan(plan1!.rank);
  });

  it("should rank read-only above not-included and addon, below kiosk and basic", () => {
    const tiers = loadTiers();
    const byId = new Map(tiers.map((t) => [t.id, t.rank]));
    expect(byId.get("read-only")).toBe(0.5);
    expect(byId.get("read-only")).toBeGreaterThan(byId.get("not-included")!);
    expect(byId.get("read-only")).toBeGreaterThan(byId.get("addon")!);
    expect(byId.get("read-only")).toBeLessThan(byId.get("kiosk")!);
    expect(byId.get("read-only")).toBeLessThan(byId.get("basic")!);
  });
});
