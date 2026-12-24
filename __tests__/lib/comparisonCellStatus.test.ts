import { describe, it, expect } from "vitest";
import { subRowKindForComparisonColumn } from "@/lib/categoryRowSummary";
import { computeDiff } from "@/lib/diff";
import {
  formatLimitValues,
  resolveFeatureEnds,
} from "@/lib/migrationPresentation";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import { applyLicensingDiffAdjustments } from "@/lib/transitionAdvisoryConfig";
import type { DiffStatus, Feature, FeatureDiff } from "@/lib/types";

const PLAN_TIER_FEATURE_IDS = new Set([
  "exchange-plan",
  "sharepoint-service-plan",
  "defender-endpoint-plan",
  "defender-office-plan",
]);

function cellSignature(feature: Feature | undefined, status: DiffStatus, column: "from" | "to"): string {
  if (PLAN_TIER_FEATURE_IDS.has(feature?.id ?? "")) {
    return feature?.limits?.plan ?? "—";
  }
  const kind = subRowKindForComparisonColumn(feature, { status, column });
  if (kind === "read-only") return kind;
  const limits = formatLimitValues(feature);
  if (limits.length > 0) return limits.join("|");
  if (kind === "reduced") return kind;
  return kind;
}

function displayedPair(diff: FeatureDiff): { from: string; to: string } {
  const { fromFeature, toFeature } = resolveFeatureEnds(diff);
  return {
    from: cellSignature(fromFeature, diff.status, "from"),
    to: cellSignature(toFeature, diff.status, "to"),
  };
}

function isDash(cell: string): boolean {
  return cell === "not-included" || cell === "—";
}

describe("comparison cell status vs displayed values", () => {
  const plans = loadAllPlans();
  const tiers = loadTiers();
  const universalFeatures = new Map<string, Feature>();
  for (const plan of plans) {
    for (const feature of plan.features) {
      if (!universalFeatures.has(feature.id)) {
        universalFeatures.set(feature.id, feature);
      }
    }
  }

  it("should not label a change when both columns render as not included", () => {
    const mismatches: string[] = [];

    for (const from of plans) {
      for (const to of plans) {
        if (from.id === to.id) continue;
        const raw = computeDiff(from, to, tiers, universalFeatures);
        const diffs = applyLicensingDiffAdjustments(from.id, to.id, raw.features);

        for (const diff of diffs) {
          if (diff.status === "unchanged") continue;
          const { from: fromCell, to: toCell } = displayedPair(diff);
          if (isDash(fromCell) && isDash(toCell)) {
            mismatches.push(
              `${from.id}→${to.id} ${diff.feature.id}: cells "${fromCell}" / "${toCell}" but status ${diff.status}`,
            );
          }
        }
      }
    }

    expect(mismatches).toEqual([]);
  });

  it("should follow check/check no-change, dash/dash no-change, and reduced for rank depth", () => {
    const mismatches: string[] = [];

    for (const from of plans) {
      for (const to of plans) {
        if (from.id === to.id) continue;
        const raw = computeDiff(from, to, tiers, universalFeatures);
        const diffs = applyLicensingDiffAdjustments(from.id, to.id, raw.features);

        for (const diff of diffs) {
          const { from: fromCell, to: toCell } = displayedPair(diff);

          if (fromCell === "included" && toCell === "included" && diff.status !== "unchanged") {
            mismatches.push(
              `${from.id}→${to.id} ${diff.feature.id}: check/check labeled ${diff.status}`,
            );
          }
          if (fromCell === "included" && toCell === "reduced" && diff.status !== "downgraded") {
            mismatches.push(
              `${from.id}→${to.id} ${diff.feature.id}: check/reduced labeled ${diff.status}`,
            );
          }
          if (fromCell === "reduced" && toCell === "included" && diff.status !== "upgraded") {
            mismatches.push(
              `${from.id}→${to.id} ${diff.feature.id}: reduced/check labeled ${diff.status}`,
            );
          }
          if (fromCell === "included" && isDash(toCell) && diff.status !== "lost" && diff.status !== "downgraded") {
            mismatches.push(
              `${from.id}→${to.id} ${diff.feature.id}: check/dash labeled ${diff.status}`,
            );
          }
          if (isDash(fromCell) && toCell === "included" && diff.status !== "gained" && diff.status !== "upgraded") {
            mismatches.push(
              `${from.id}→${to.id} ${diff.feature.id}: dash/check labeled ${diff.status}`,
            );
          }
        }
      }
    }

    expect(mismatches).toEqual([]);
  });

  it("should render F3→E3 LTSC as absent then included, labeled gained", () => {
    const f3 = plans.find((p) => p.id === "f3")!;
    const e3 = plans.find((p) => p.id === "e3")!;
    const raw = computeDiff(f3, e3, tiers, universalFeatures);
    const ltsc = raw.features.find((f) => f.feature.id === "windows-ltsc");
    expect(ltsc?.status).toBe("gained");
    const { from, to } = displayedPair(ltsc!);
    expect(from).toBe("not-included");
    expect(to).toBe("included");
  });

  it("should render E5→Business Premium exposure management as check then Reduced", () => {
    const e5 = plans.find((p) => p.id === "e5")!;
    const bp = plans.find((p) => p.id === "business-premium")!;
    const raw = computeDiff(e5, bp, tiers, universalFeatures);
    const row = raw.features.find((f) => f.feature.id === "defender-security-exposure-mgmt");
    expect(row?.status).toBe("downgraded");
    const { from, to } = displayedPair(row!);
    expect(from).toBe("included");
    expect(to).toBe("reduced");
  });

  it("should show concrete mailbox quotas for E3→F3 instead of Reduced", () => {
    const e3 = plans.find((p) => p.id === "e3")!;
    const f3 = plans.find((p) => p.id === "f3")!;
    const raw = computeDiff(e3, f3, tiers, universalFeatures);
    const row = raw.features.find((f) => f.feature.id === "mailbox-size");
    expect(row?.status).toBe("downgraded");
    const { from, to } = displayedPair(row!);
    expect(from).toBe("100 GB");
    expect(to).toBe("2 GB");
  });
});
