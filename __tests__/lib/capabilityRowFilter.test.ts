import { describe, it, expect } from "vitest";
import {
  filterVisibleCapabilityDiffs,
  isMutuallyNotIncludedCapabilityDiff,
} from "@/lib/capabilityRowFilter";
import { OFFICE_ACCESS_PUBLISHER_MERGED_ID } from "@/lib/officeAccessPublisherMerge";
import type { FeatureDiff, Plan, Tier } from "@/lib/types";

const tiers: Tier[] = [
  { id: "basic", rank: 1 },
  { id: "plan1", rank: 2 },
  { id: "standard", rank: 3 },
];

function plan(features: Plan["features"], id = "p"): Plan {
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

describe("isMutuallyNotIncludedCapabilityDiff", () => {
  it("should hide when both plans have not-included tier for the same feature", () => {
    const diff: FeatureDiff = {
      feature: { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
      status: "unchanged",
      targetFeature: {
        id: "litigation-hold",
        name: "LH",
        category: "email",
        tier: "not-included",
      },
    };
    const from = plan([diff.feature]);
    const to = plan([diff.targetFeature!], "q");
    expect(isMutuallyNotIncludedCapabilityDiff(diff, from, to, tiers)).toBe(true);
  });

  it("should show when source is not-included and target is included", () => {
    const diff: FeatureDiff = {
      feature: { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
      status: "changed",
      targetFeature: {
        id: "litigation-hold",
        name: "LH",
        category: "email",
        tier: "standard",
      },
    };
    const from = plan([diff.feature]);
    const to = plan([diff.targetFeature!], "q");
    expect(isMutuallyNotIncludedCapabilityDiff(diff, from, to, tiers)).toBe(false);
  });

  it("should show gained rows (undefined source)", () => {
    const diff: FeatureDiff = {
      feature: { id: "x", name: "X", category: "email", tier: "standard" },
      status: "gained",
    };
    const from = plan([]);
    const to = plan([diff.feature], "q");
    expect(isMutuallyNotIncludedCapabilityDiff(diff, from, to, tiers)).toBe(false);
  });

  it("should hide merged Access & Publisher when both plans lack both apps", () => {
    const access: FeatureDiff = {
      feature: { id: "office-access", name: "Access", category: "productivity", tier: "standard" },
      status: "unchanged",
      targetFeature: {
        id: "office-access",
        name: "Access",
        category: "productivity",
        tier: "standard",
      },
    };
    const publisher: FeatureDiff = {
      feature: {
        id: "office-publisher",
        name: "Publisher",
        category: "productivity",
        tier: "standard",
      },
      status: "unchanged",
      targetFeature: {
        id: "office-publisher",
        name: "Publisher",
        category: "productivity",
        tier: "standard",
      },
    };
    const diff: FeatureDiff = {
      feature: {
        id: OFFICE_ACCESS_PUBLISHER_MERGED_ID,
        name: "Access & Publisher (PC only)",
        category: "productivity",
        tier: "standard",
      },
      status: "unchanged",
      mergedFrom: [access, publisher],
    };
    const from = plan([{ id: "office-web", name: "Web", category: "productivity", tier: "basic" }]);
    const to = plan(
      [{ id: "office-web", name: "Web", category: "productivity", tier: "standard" }],
      "q",
    );
    expect(isMutuallyNotIncludedCapabilityDiff(diff, from, to, tiers)).toBe(true);
  });
});

describe("filterVisibleCapabilityDiffs", () => {
  it("should return ALL diffs including mutually-not-included rows (no filtering)", () => {
    /**
     * filterVisibleCapabilityDiffs is now a pass-through — mutually-not-included
     * rows must remain visible so users see the full feature set for a category
     * (e.g. litigation-hold shows as — | — instead of being hidden entirely).
     */
    const mutual: FeatureDiff = {
      feature: { id: "a", name: "A", category: "email", tier: "not-included" },
      status: "unchanged",
      targetFeature: { id: "a", name: "A", category: "email", tier: "not-included" },
    };
    const diff: FeatureDiff = {
      feature: { id: "b", name: "B", category: "email", tier: "plan1" },
      status: "unchanged",
      targetFeature: { id: "b", name: "B", category: "email", tier: "plan1" },
    };
    const from = plan([mutual.feature, diff.feature]);
    const to = plan([mutual.targetFeature!, diff.targetFeature!], "q");
    const out = filterVisibleCapabilityDiffs([mutual, diff], from, to, tiers);
    // Both rows are returned — the not-included row is no longer suppressed
    expect(out.map((d) => d.feature.id)).toEqual(["a", "b"]);
  });
});
