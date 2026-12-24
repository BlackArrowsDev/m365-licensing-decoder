import { describe, expect, it } from "vitest";
import {
  ENTRA_TIER_LABEL_FREE,
  ENTRA_TIER_LABEL_PLAN1,
  identityEntraTierLabel,
  identityEntraTierRank,
} from "@/lib/identityEntraTier";
import type { Plan } from "@/lib/types";

function planWith(features: Plan["features"], id = "p"): Plan {
  return {
    id,
    name: "Test",
    family: "business",
    maxUsers: 300,
    pricePerUser: 10,
    pricePerUserAnnualBilledMonthly: null,
    pricePerUserMonthlyTerm: null,
    features,
  };
}

describe("identityEntraTierLabel", () => {
  it("should return Plan 1 when any identity row uses entra-plan1", () => {
    const p = planWith([
      { id: "identity-mfa", name: "MFA", category: "identity", tier: "entra-free" },
      { id: "identity-ca", name: "CA", category: "identity", tier: "entra-plan1" },
    ]);
    expect(identityEntraTierLabel(p)).toBe(ENTRA_TIER_LABEL_PLAN1);
  });

  it("should return Entra ID Free when identity has entra-free only", () => {
    const p = planWith([
      { id: "identity-mfa", name: "MFA", category: "identity", tier: "entra-free" },
    ]);
    expect(identityEntraTierLabel(p)).toBe(ENTRA_TIER_LABEL_FREE);
  });

  it("should return null when there are no identity features", () => {
    expect(identityEntraTierLabel(planWith([]))).toBeNull();
  });
});

describe("identityEntraTierRank", () => {
  it("should order Plan 1 above Free", () => {
    expect(identityEntraTierRank(ENTRA_TIER_LABEL_PLAN1)).toBeGreaterThan(
      identityEntraTierRank(ENTRA_TIER_LABEL_FREE),
    );
  });
});
