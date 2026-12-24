import {
  mergeInclusionKinds,
  summarizeFeatureInclusion,
} from "./categoryRowSummary";
import { resolveFeatureEnds } from "./migrationPresentation";
import {
  OFFICE_ACCESS_FEATURE_ID,
  OFFICE_PUBLISHER_FEATURE_ID,
  OFFICE_ACCESS_PUBLISHER_MERGED_ID,
} from "./officeAccessPublisherMerge";
import type { FeatureDiff, Plan, Tier } from "./types";

function inclusionKindForMergedAccessPublisher(plan: Plan, tiers: Tier[]) {
  const access = plan.features.find((f) => f.id === OFFICE_ACCESS_FEATURE_ID);
  const publisher = plan.features.find((f) => f.id === OFFICE_PUBLISHER_FEATURE_ID);
  return mergeInclusionKinds(
    summarizeFeatureInclusion(access, tiers),
    summarizeFeatureInclusion(publisher, tiers),
  );
}

/**
 * True when both source and target plans treat the capability as not included
 * (same bar as sub-row “Not Included” badges). Rows matching this are omitted * from the comparison accordion — they add no differentiating signal.
 */
export function isMutuallyNotIncludedCapabilityDiff(
  diff: FeatureDiff,
  fromPlan: Plan,
  toPlan: Plan,
  tiers: Tier[],
): boolean {
  if (diff.feature.id === OFFICE_ACCESS_PUBLISHER_MERGED_ID) {
    const fromKind = inclusionKindForMergedAccessPublisher(fromPlan, tiers);
    const toKind = inclusionKindForMergedAccessPublisher(toPlan, tiers);
    return fromKind === "not-included" && toKind === "not-included";
  }

  const { fromFeature, toFeature } = resolveFeatureEnds(diff);
  const fromKind = summarizeFeatureInclusion(fromFeature, tiers);
  const toKind = summarizeFeatureInclusion(toFeature, tiers);
  return fromKind === "not-included" && toKind === "not-included";
}

/**
 * Returns all diffs for rendering.
 *
 * Previously this filtered out rows where both plans treated the feature as
 * not-included, but that caused the comparison table to hide features entirely
 * (e.g. litigation-hold, office-desktop) even when users expect to see every
 * capability listed with a dash for plans that lack it.  With phantom diffs now
 * supplemented by computeDiff, every category shows its full feature set and
 * the category header badge is derived from those visible rows.
 */
export function filterVisibleCapabilityDiffs(
  diffs: FeatureDiff[],
  _fromPlan: Plan,
  _toPlan: Plan,
  _tiers: Tier[],
): FeatureDiff[] {
  return diffs;
}
