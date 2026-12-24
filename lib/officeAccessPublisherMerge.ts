import type { DiffStatus, Feature, FeatureDiff } from "./types";

export const OFFICE_ACCESS_FEATURE_ID = "office-access";
export const OFFICE_PUBLISHER_FEATURE_ID = "office-publisher";
export const OFFICE_ACCESS_PUBLISHER_MERGED_ID = "office-access-publisher";

/** Display order for Office Applications / productivity sub-rows only (see product requirements). */
const PRODUCTIVITY_SUBITEM_ORDER: string[] = [
  "office-desktop",
  "office-web",
  "bookings",
  OFFICE_ACCESS_FEATURE_ID,
  OFFICE_PUBLISHER_FEATURE_ID,
  OFFICE_ACCESS_PUBLISHER_MERGED_ID,
];

function productivityDisplayRank(featureId: string): number {
  const i = PRODUCTIVITY_SUBITEM_ORDER.indexOf(featureId);
  return i === -1 ? 1_000 : i;
}

/** Stable sort for productivity category diffs (before or after access/publisher merge). */
export function sortProductivityFeatureDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  return [...diffs].sort((a, b) => {
    const ra = productivityDisplayRank(a.feature.id);
    const rb = productivityDisplayRank(b.feature.id);
    if (ra !== rb) return ra - rb;
    return a.feature.name.localeCompare(b.feature.name);
  });
}

const MERGED_FEATURE: Feature = {
  id: OFFICE_ACCESS_PUBLISHER_MERGED_ID,
  name: "Access & Publisher (PC only)",
  category: "productivity",
  tier: "standard",
};

function mergePairDiffStatus(a: DiffStatus, b: DiffStatus): DiffStatus {
  const set = new Set([a, b]);
  if (set.has("lost")) return "lost";
  if (set.has("downgraded")) return "downgraded";
  if (set.has("gained")) return "gained";
  if (set.has("upgraded")) return "upgraded";
  if (set.has("changed")) return "changed";
  return "unchanged";
}

/**
 * Collapses `office-access` and `office-publisher` into one accordion row when both appear in the same category diff list.
 */
export function mergeOfficeAccessPublisherDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  const access = diffs.find((d) => d.feature.id === OFFICE_ACCESS_FEATURE_ID);
  const publisher = diffs.find((d) => d.feature.id === OFFICE_PUBLISHER_FEATURE_ID);
  if (!access || !publisher) return diffs;

  const rest = diffs.filter(
    (d) =>
      d.feature.id !== OFFICE_ACCESS_FEATURE_ID &&
      d.feature.id !== OFFICE_PUBLISHER_FEATURE_ID,
  );

  const merged: FeatureDiff = {
    feature: MERGED_FEATURE,
    status: mergePairDiffStatus(access.status, publisher.status),
    mergedFrom: [access, publisher],
  };

  return [...rest, merged];
}

export function mergeProductivityDisplayDiffs(
  categoryId: string,
  diffs: FeatureDiff[],
): FeatureDiff[] {
  if (categoryId !== "productivity") return diffs;
  return sortProductivityFeatureDiffs(mergeOfficeAccessPublisherDiffs(diffs));
}
