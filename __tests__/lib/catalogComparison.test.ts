import { describe, it, expect } from "vitest";
import { parseCatalog, type Catalog } from "@/lib/catalog";
import { comparePlans } from "@/lib/catalogComparison";
import { CatalogQueryError } from "@/lib/catalogQueries";
import { loadCatalogSources } from "@/lib/plans";
import type { Plan } from "@/lib/types";

const catalog = parseCatalog(loadCatalogSources());

describe("comparePlans", () => {
  it("should report the annual upfront price delta per user per month", () => {
    const result = comparePlans(catalog, "e3", "e5");
    expect(result.priceDeltaPerUserMonth).toBe(
      Math.round((result.to.pricing.annualUpfront - result.from.pricing.annualUpfront) * 100) / 100,
    );
  });

  it("should leave unchanged rows out by default", () => {
    const result = comparePlans(catalog, "e3", "business-premium");
    expect(result.changes.length).toBeGreaterThan(0);
    expect(result.changes.some((c) => c.status === "unchanged")).toBe(false);
    expect(result.statusCounts.unchanged).toBeGreaterThan(0);
  });

  it("should include unchanged rows when asked", () => {
    const result = comparePlans(catalog, "e3", "business-premium", { includeUnchanged: true });
    expect(result.changes.some((c) => c.status === "unchanged")).toBe(true);
  });

  it("should list losses first with the source side filled and the impact note attached", () => {
    const result = comparePlans(catalog, "e5", "f1");
    const first = result.changes[0];
    expect(first.status).toBe("lost");
    expect(first.from).not.toBeNull();
    const withImpact = result.changes.find((c) => c.status === "lost" && c.impact);
    expect(withImpact?.impact?.severity).toMatch(/critical|high|medium|low/);
  });

  it("should fill only the destination side for a gained feature that exists only there", () => {
    const result = comparePlans(catalog, "f1", "e5");
    const gainedOnlyInTarget = result.changes.find((c) => c.status === "gained" && c.from === null);
    expect(gainedOnlyInTarget?.to).not.toBeNull();
  });

  it("should attach the transition advisory for the pair", () => {
    const result = comparePlans(catalog, "business-basic", "business-standard");
    expect(result.advisory?.goodFor).toBeTruthy();
    expect(result.advisory?.callouts?.length).toBeGreaterThan(0);
  });

  it("should refuse to compare a plan with itself", () => {
    expect(() => comparePlans(catalog, "e3", "e3")).toThrow(CatalogQueryError);
  });

  it("should use the transition cue instead of the generic impact note", () => {
    const result = comparePlans(catalog, "business-premium", "business-standard");
    const defender = result.changes.find((c) => c.featureId === "defender-endpoint-plan");

    expect(defender?.status).toBe("lost");
    expect(defender?.impact?.severity).toBe("high");
    expect(defender?.impact?.adminFacingNote).toMatch(/Defender for Business provides/);
    expect(defender?.impact?.adminFacingNote).not.toMatch(
      /All endpoint protection from Microsoft Defender is removed/,
    );
  });

  it("should keep a transition-specific regression note on the impact", () => {
    const result = comparePlans(catalog, "business-standard", "e1");
    const encryption = result.changes.find(
      (c) => c.featureId === "purview-message-encryption-basic",
    );

    expect(encryption?.status).toBe("lost");
    expect(encryption?.impact?.isRegression).toBe(true);
    expect(encryption?.impact?.rowNote).toMatch(/Office 365 E1/);
  });

  it("should leave regression off when the pair has no cue for that feature", () => {
    const result = comparePlans(catalog, "business-basic", "e1");
    const encryption = result.changes.find(
      (c) => c.featureId === "purview-message-encryption-basic",
    );

    expect(encryption?.impact?.severity).toBe("high");
    expect(encryption?.impact?.isRegression).toBeUndefined();
    expect(encryption?.impact?.rowNote).toBeUndefined();
  });

  it("should attach the downgrade note when the destination limit is lower", () => {
    const result = comparePlans(
      storageCatalog({ _rank: "2" }, { _rank: "1" }),
      "from-plan",
      "to-plan",
    );
    const row = result.changes.find((c) => c.featureId === "sharepoint-storage");

    expect(row?.status).toBe("downgraded");
    expect(row?.impact?.userFacingNote).toBe("Storage was reduced.");
  });

  it("should not describe differing limits as a downgrade", () => {
    const result = comparePlans(
      storageCatalog({ pool: "Pool A" }, { pool: "Pool B" }),
      "from-plan",
      "to-plan",
    );
    const row = result.changes.find((c) => c.featureId === "sharepoint-storage");

    expect(row?.status).toBe("changed");
    expect(row?.impact).toBeUndefined();
  });
});

function storageCatalog(
  fromLimits: Record<string, string>,
  toLimits: Record<string, string>,
): Catalog {
  return {
    ...catalog,
    plans: [storagePlan("from-plan", fromLimits), storagePlan("to-plan", toLimits)],
    featureImpacts: {
      "sharepoint-storage": {
        "when-downgraded": {
          severity: "high",
          impactType: "user",
          userFacingNote: "Storage was reduced.",
        },
      },
    },
  };
}

function storagePlan(id: string, limits: Record<string, string>): Plan {
  return {
    id,
    name: id,
    family: "enterprise",
    maxUsers: null,
    pricePerUser: 10,
    pricePerUserAnnualBilledMonthly: null,
    pricePerUserMonthlyTerm: null,
    features: [
      {
        id: "sharepoint-storage",
        name: "SharePoint storage",
        category: "sharepoint",
        tier: "plan1",
        limits,
      },
    ],
  };
}
