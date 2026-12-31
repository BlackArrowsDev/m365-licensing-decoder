import { describe, it, expect } from "vitest";
import { parseCatalog } from "@/lib/catalog";
import {
  CatalogQueryError,
  MAX_IDENTIFIER_LENGTH,
  MAX_SEARCH_QUERY_LENGTH,
  catalogInfo,
  getPlan,
  listPlans,
  searchFeatures,
  toPublicFeature,
} from "@/lib/catalogQueries";
import { loadCatalogSources } from "@/lib/plans";

const catalog = parseCatalog(loadCatalogSources());

describe("listPlans", () => {
  it("should list every plan with its three purchase-option prices", () => {
    const plans = listPlans(catalog);
    expect(plans).toHaveLength(catalog.plans.length);
    const e3 = plans.find((p) => p.id === "e3");
    expect(e3?.pricing.annualUpfront).toBe(39);
    expect(e3?.pricing.annualBilledMonthly).toBe(40.95);
    expect(e3?.featureCount).toBeGreaterThan(0);
  });

  it("should order plans by family and then price", () => {
    const ids = listPlans(catalog).map((p) => p.id);
    expect(ids.indexOf("business-basic")).toBeLessThan(ids.indexOf("business-premium"));
    expect(ids.indexOf("e3")).toBeLessThan(ids.indexOf("e5"));
  });
});

describe("toPublicFeature", () => {
  it("should hide internal underscore-prefixed limit keys", () => {
    const feature = toPublicFeature({
      id: "exchange-plan",
      name: "Exchange Online Plan",
      category: "email",
      tier: "plan2",
      limits: { plan: "Plan 2", _rank: "2" },
    });
    expect(feature.limits).toEqual({ plan: "Plan 2" });
  });

  it("should omit limits entirely when only internal keys remain", () => {
    const feature = toPublicFeature({
      id: "x",
      name: "X",
      category: "email",
      tier: "standard",
      limits: { _rank: "1" },
    });
    expect(feature).not.toHaveProperty("limits");
  });
});

describe("getPlan", () => {
  it("should accept plan ids in any case", () => {
    expect(getPlan(catalog, "E3").id).toBe("e3");
  });

  it("should filter features to one category", () => {
    const plan = getPlan(catalog, "e3", "email");
    expect(plan.features.length).toBeGreaterThan(0);
    expect(plan.features.every((f) => f.category === "email")).toBe(true);
  });

  it("should name the known plan ids when the plan is unknown", () => {
    const message = catalogQueryError(() => getPlan(catalog, "e7")).message;
    expect(message).toMatch(/business-basic/);
    expect(message).not.toContain("e7");
  });

  it("should reject an unknown category", () => {
    const message = catalogQueryError(() => getPlan(catalog, "e3", "not-a-category")).message;
    expect(message).toMatch(/Known categories/);
    expect(message).not.toContain("not-a-category");
  });

  it("should reject an overlong plan id without echoing it", () => {
    const planId = "e".repeat(MAX_IDENTIFIER_LENGTH + 1);
    const message = catalogQueryError(() => getPlan(catalog, planId)).message;
    expect(message).toMatch(/at most 64 characters/);
    expect(message).not.toContain(planId);
  });

  it("should reject an overlong category", () => {
    const category = "c".repeat(MAX_IDENTIFIER_LENGTH + 1);
    expect(() => getPlan(catalog, "e3", category)).toThrow(/at most 64 characters/);
  });
});

describe("searchFeatures", () => {
  it("should find a feature by a partial name", () => {
    const results = searchFeatures(catalog, "autopilot");
    const autopilot = results.find((r) => r.featureId === "intune-autopilot");
    expect(autopilot).toBeDefined();
    expect(autopilot?.plans.map((p) => p.planId)).toContain("e3");
  });

  it("should omit plans that only offer the feature as an add-on", () => {
    const audio = searchFeatures(catalog, "teams-audio-conferencing").find(
      (r) => r.featureId === "teams-audio-conferencing",
    );
    expect(audio?.plans.map((p) => p.planId)).toEqual(["e5", "f3"]);
    expect(audio?.plans.every((p) => p.tier !== "addon")).toBe(true);
  });

  it("should omit plans that mark the feature not included", () => {
    const exchange = searchFeatures(catalog, "exchange-plan").find(
      (r) => r.featureId === "exchange-plan",
    );
    expect(exchange?.plans.map((p) => p.planId)).toContain("e3");
    expect(exchange?.plans.map((p) => p.planId)).not.toContain("f1");
  });

  it("should omit a matched feature when no plan includes it", () => {
    const results = searchFeatures(catalog, "windows-365");
    expect(results.some((r) => r.featureId === "windows-365")).toBe(false);
  });

  it("should reject an empty query", () => {
    expect(() => searchFeatures(catalog, "  ")).toThrow(CatalogQueryError);
  });

  it("should reject an overlong query", () => {
    const query = "a".repeat(MAX_SEARCH_QUERY_LENGTH + 1);
    expect(() => searchFeatures(catalog, query)).toThrow(/at most 256 characters/);
  });
});

describe("catalogInfo", () => {
  it("should expose the data revision date and category list", () => {
    const info = catalogInfo(catalog);
    expect(info.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(info.categories.map((c) => c.id)).toContain("email");
    expect(info.plans).toHaveLength(catalog.plans.length);
  });
});

function catalogQueryError(run: () => unknown): CatalogQueryError {
  try {
    run();
  } catch (error) {
    if (error instanceof CatalogQueryError) return error;
    throw error;
  }
  throw new Error("Expected a CatalogQueryError.");
}
