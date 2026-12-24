import type {
  Feature,
  Plan,
  Tier,
  FeatureDiff,
  MigrationDiff,
  DiffStatus,
} from "./types";

export function parseNumericValue(value: string): number | null | undefined {
  if (value === "Unlimited") return null;
  const tbMatch = value.match(/^(\d+(?:\.\d+)?)\s*TB$/i);
  if (tbMatch) return parseFloat(tbMatch[1]) * 1024;
  const gbMatch = value.match(/^(\d+(?:\.\d+)?)\s*GB$/i);
  if (gbMatch) return parseFloat(gbMatch[1]);
  const numMatch = value.match(/^(\d+(?:\.\d+)?)$/);
  if (numMatch) return parseFloat(numMatch[1]);
  return undefined;
}

/** When both sides define `_rank`, compare numerically only (higher = better; drives archive / bundle depth). */
function compareLimitRanks(
  fromLimits: Record<string, string>,
  toLimits: Record<string, string>,
): "upgraded" | "downgraded" | "changed" | "unchanged" | null {
  const fr = fromLimits._rank;
  const tr = toLimits._rank;
  if (fr === undefined || tr === undefined) return null;
  const fromNum = parseFloat(fr);
  const toNum = parseFloat(tr);
  if (Number.isNaN(fromNum) || Number.isNaN(toNum)) return "unchanged";
  if (toNum > fromNum) return "upgraded";
  if (toNum < fromNum) return "downgraded";
  return "unchanged";
}

/** Catalog commentary — never a classifying limit. `_rank` is handled separately. */
const NON_CLASSIFYING_LIMIT_KEYS = new Set(["note"]);

function classifyingLimits(
  limits: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (!limits) return undefined;
  const filtered = Object.fromEntries(
    Object.entries(limits).filter(([key]) => !NON_CLASSIFYING_LIMIT_KEYS.has(key)),
  );
  return Object.keys(filtered).length > 0 ? filtered : undefined;
}

function compareLimits(
  fromLimits: Record<string, string> | undefined,
  toLimits: Record<string, string> | undefined
): "upgraded" | "downgraded" | "changed" | "unchanged" {
  const fromClassifying = classifyingLimits(fromLimits);
  const toClassifying = classifyingLimits(toLimits);

  if (!fromClassifying && !toClassifying) return "unchanged";
  if (!fromClassifying || !toClassifying) return "changed";

  const rankOnly = compareLimitRanks(fromClassifying, toClassifying);
  if (rankOnly !== null) return rankOnly;

  const allKeys = new Set([
    ...Object.keys(fromClassifying),
    ...Object.keys(toClassifying),
  ]);
  let hasUpgrade = false;
  let hasDowngrade = false;
  let hasUncomparable = false;

  for (const key of allKeys) {
    const fromVal = fromClassifying[key];
    const toVal = toClassifying[key];
    if (fromVal === toVal) continue;
    if (fromVal === undefined || toVal === undefined) {
      hasUncomparable = true;
      continue;
    }

    const fromNum = parseNumericValue(fromVal);
    const toNum = parseNumericValue(toVal);

    if (fromNum === undefined || toNum === undefined) {
      hasUncomparable = true;
      continue;
    }

    if (fromNum === null && toNum === null) continue;
    if (toNum === null) {
      hasUpgrade = true;
      continue;
    }
    if (fromNum === null) {
      hasDowngrade = true;
      continue;
    }

    if (toNum > fromNum) hasUpgrade = true;
    if (toNum < fromNum) hasDowngrade = true;
  }

  if (hasUpgrade && !hasDowngrade) return "upgraded";
  if (hasDowngrade && !hasUpgrade) return "downgraded";
  if (hasUpgrade || hasDowngrade || hasUncomparable) return "changed";
  return "unchanged";
}

/**
 * Tier = "not-included" means the plan lacks the feature; tier = "addon" means
 * the plan lacks it too — it is only separately purchasable. Both are absent
 * for entitlement-diff purposes (limits on such rows are placeholder _rank
 * markers, not meaningful data).
 */
function isAbsentTier(tier: string): boolean {
  return tier === "not-included" || tier === "addon";
}

export function computeDiff(
  from: Plan,
  to: Plan,
  tiers: Tier[],
  /**
   * When supplied, features that exist in other plans but not in either
   * compared plan are added as phantom "not-included / unchanged" diffs so the
   * full category feature set is always visible in the comparison table.
   */
  universalFeatures?: Map<string, Feature>,
): MigrationDiff {
  void tiers;
  const fromMap = new Map(from.features.map((f) => [f.id, f]));
  const toMap = new Map(to.features.map((f) => [f.id, f]));
  const features: FeatureDiff[] = [];

  for (const [, fromFeature] of fromMap) {
    const toFeature = toMap.get(fromFeature.id);
    if (!toFeature) {
      // A one-sided row that is itself absent (not-included / add-on) is not a
      // real loss — the other plan simply omits the row entirely.
      features.push({
        feature: fromFeature,
        status: isAbsentTier(fromFeature.tier) ? "unchanged" : "lost",
      });
      continue;
    }

    /**
     * Treat transitions to/from an absent tier as gained/lost so impact
     * callouts fire correctly, and skip limit comparison.
     */
    const fromAbsent = isAbsentTier(fromFeature.tier);
    const toAbsent = isAbsentTier(toFeature.tier);
    let status: DiffStatus;
    if (fromAbsent && toAbsent) {
      status = "unchanged";
    } else if (fromAbsent) {
      status = "gained";
    } else if (toAbsent) {
      status = "lost";
    } else {
      /**
       * Diff status for features present in both plans is driven only by
       * comparable limits. Tier rank is catalog metadata (e.g. web vs desktop
       * richness); when both plans include a feature and limits match, the UX
       * shows two checkmarks and must not read as "Upgrade" solely from tier.
       */
      status = compareLimits(fromFeature.limits, toFeature.limits);
    }

    features.push({
      feature: fromFeature,
      targetFeature: toFeature,
      status,
    });
  }

  for (const [, toFeature] of toMap) {
    if (!fromMap.has(toFeature.id)) {
      features.push({
        feature: toFeature,
        status: isAbsentTier(toFeature.tier) ? "unchanged" : "gained",
      });
    }
  }

  // Add phantom diffs for features that exist in other plans but not in either
  // compared plan, so every category shows its complete feature set.
  if (universalFeatures) {
    for (const [featureId, feature] of universalFeatures) {
      if (!fromMap.has(featureId) && !toMap.has(featureId)) {
        const phantom: Feature = {
          id: feature.id,
          name: feature.name,
          category: feature.category,
          tier: "not-included",
        };
        features.push({ feature: phantom, targetFeature: phantom, status: "unchanged" });
      }
    }
  }

  return {
    from,
    to,
    features,
    priceDelta: to.pricePerUser - from.pricePerUser,
  };
}
