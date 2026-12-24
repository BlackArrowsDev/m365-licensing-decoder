import { describe, it, expect } from "vitest";
import { computeDiff } from "@/lib/diff";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import type { Feature, Plan } from "@/lib/types";

/**
 * `changed` is the app's unresolved comparison. Every occurrence must be a
 * reviewed allowlist entry, not a silent ship. Left empty by the rank-symmetry
 * ticket; add a feature id here only after a deliberate review.
 */
const CHANGED_STATUS_ALLOWLIST: readonly string[] = [];

function isAbsentTier(tier: string): boolean {
  return tier === "not-included" || tier === "addon";
}

function featureById(plan: Plan, id: string): Feature | undefined {
  return plan.features.find((f) => f.id === id);
}

function unorderedPlanPairs(plans: Plan[]): Array<[Plan, Plan]> {
  const pairs: Array<[Plan, Plan]> = [];
  for (let i = 0; i < plans.length; i++) {
    for (let j = i + 1; j < plans.length; j++) {
      pairs.push([plans[i], plans[j]]);
    }
  }
  return pairs;
}

describe("rank symmetry across plan YAML", () => {
  const plans = loadAllPlans();
  const tiers = loadTiers();
  const pairs = unorderedPlanPairs(plans);

  it("should define limits._rank on both sides when a present-in-both feature uses it", () => {
    const failures: string[] = [];

    for (const [a, b] of pairs) {
      const ids = new Set([
        ...a.features.map((f) => f.id),
        ...b.features.map((f) => f.id),
      ]);
      for (const id of ids) {
        const left = featureById(a, id);
        const right = featureById(b, id);
        if (!left || !right) continue;
        if (isAbsentTier(left.tier) || isAbsentTier(right.tier)) continue;
        const leftHasRank = left.limits?._rank !== undefined;
        const rightHasRank = right.limits?._rank !== undefined;
        if (leftHasRank === rightHasRank) continue;
        failures.push(
          `${id} on ${a.id} and ${b.id}: exactly one side defines limits._rank`,
        );
      }
    }

    expect(failures, failures.join("\n")).toEqual([]);
  });

  it("should not leave any comparison unresolved as changed unless allowlisted", () => {
    const failures: string[] = [];
    const allow = new Set(CHANGED_STATUS_ALLOWLIST);

    for (const [a, b] of pairs) {
      const diff = computeDiff(a, b, tiers);
      for (const row of diff.features) {
        if (row.status !== "changed") continue;
        if (allow.has(row.feature.id)) continue;
        failures.push(
          `${row.feature.id} on ${a.id} and ${b.id}: status is changed`,
        );
      }
    }

    expect(failures, failures.join("\n")).toEqual([]);
  });
});
