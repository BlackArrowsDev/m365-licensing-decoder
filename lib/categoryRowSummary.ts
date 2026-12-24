import { SOLID_PILL } from "./solidFill";
import { resolveFeatureEnds, formatLimitValues } from "./migrationPresentation";
import {
  OFFICE_ACCESS_FEATURE_ID,
  OFFICE_ACCESS_PUBLISHER_MERGED_ID,
  OFFICE_PUBLISHER_FEATURE_ID,
} from "./officeAccessPublisherMerge";
import type { DiffStatus, Feature, FeatureDiff, Plan, Tier } from "./types";

/**
 * Legend alignment for category-level rollup cells (mockups 04 / 05).
 * - **Partial** — category includes at least one `basic`-tier capability (e.g. web-only apps).
 * - **Included** — all capabilities in the category are above basic tier.
 * - **Not Included** — no rows in this category for the plan.
 */
export type InclusionBadgeKind =
  | "included"
  | "partial"
  | "read-only"
  | "reduced"
  | "addon"
  | "not-included"
  | "included-limited"
  | "entra-plan1";

/** Labels for legend / pills (exported for migrate table legend). */
export const INCLUSION_LABEL: Record<InclusionBadgeKind, string> = {
  included: "Included",
  partial: "Partial",
  "read-only": "Read-only",
  reduced: "Reduced",
  addon: "Add-on",
  "not-included": "Not Included",
  "included-limited": "Entra ID Free",
  "entra-plan1": "Entra ID Plan 1",
};

/** Solid pills: coloured fill, dark foreground. Shared with CalloutCard tongue labels. */
export const INCLUSION_BADGE_CLASSES: Record<InclusionBadgeKind, string> = {
  included: SOLID_PILL.success,
  partial: SOLID_PILL.warning,
  "read-only": SOLID_PILL.warning,
  reduced: SOLID_PILL.warning,
  addon: SOLID_PILL.info,
  "not-included": SOLID_PILL.muted,
  "included-limited": SOLID_PILL.warning,
  "entra-plan1": SOLID_PILL.success,
};

const INCLUSION_STYLE = INCLUSION_BADGE_CLASSES;

export function inclusionBadgePresentation(kind: InclusionBadgeKind): {
  label: string;
  className: string;
} {
  return { label: INCLUSION_LABEL[kind], className: INCLUSION_STYLE[kind] };
}

export const CATEGORY_INCLUSION_HOVER_COPY = {
  included: "All features included",
  "not-included": "All features missing",
  partial: "Not all features included or limits differ.",
} as const;

/** Hover copy for category-header inclusion pills. Null for kinds that stay unlabelled. */
export function categoryInclusionHoverCopy(kind: InclusionBadgeKind): string | null {
  const label = categoryHeaderInclusionPresentation(kind).label;
  if (label === "Included") return CATEGORY_INCLUSION_HOVER_COPY.included;
  if (label === "Not Included") return CATEGORY_INCLUSION_HOVER_COPY["not-included"];
  if (label === "Partial") return CATEGORY_INCLUSION_HOVER_COPY.partial;
  return null;
}

/**
 * Category **parent row** badges: never show Entra marketing tiers ("Entra ID Free / Plan 1") —
 * those belong in expanded detail. Map them to **Included** (green).
 */
export function categoryHeaderInclusionPresentation(kind: InclusionBadgeKind): {
  label: string;
  className: string;
} {
  if (kind === "included-limited" || kind === "entra-plan1") {
    return inclusionBadgePresentation("included");
  }
  if (kind === "read-only") {
    return inclusionBadgePresentation("partial");
  }
  if (kind === "reduced") {
    return inclusionBadgePresentation("partial");
  }
  return inclusionBadgePresentation(kind);
}

const SUB_ROW_PARTIAL_LIMIT_KEY = "_subRowInclusion";

/**
 * Sub-row icons: green = fully included at this plan, orange = explicitly marked partial,
 * dash = not included. Entra ID Free / Plan 1 capabilities count as fully included (green).
 * Optional `limits._subRowInclusion: "partial"` marks a genuinely limited sub-capability.
 */
export function summarizeFeatureInclusionForSubRow(feature: Feature | undefined): InclusionBadgeKind {
  if (!feature) return "not-included";
  if (feature.tier === "not-included") return "not-included";
  if (feature.tier === "read-only") return "read-only";
  if (isAddonTierId(feature.tier)) return "addon";
  if (feature.limits?.[SUB_ROW_PARTIAL_LIMIT_KEY] === "partial") return "partial";
  return "included";
}

/**
 * Sub-row cell for one comparison column. When both plans include the
 * capability but `_rank` (or equivalent) makes the row an upgrade/downgrade,
 * the weaker side renders as **Reduced** so the grid is not two green checks
 * beside Upgrade/Downgrade.
 */
export function subRowKindForComparisonColumn(
  feature: Feature | undefined,
  options: { status: DiffStatus; column: "from" | "to" },
): InclusionBadgeKind {
  const base = summarizeFeatureInclusionForSubRow(feature);
  if (base !== "included") return base;
  if (formatLimitValues(feature).length > 0) return base;
  if (options.status === "downgraded" && options.column === "to") return "reduced";
  if (options.status === "upgraded" && options.column === "from") return "reduced";
  return base;
}

export function mergeSubRowInclusionKinds(
  a: InclusionBadgeKind,
  b: InclusionBadgeKind,
): InclusionBadgeKind {
  if (a === "read-only" || b === "read-only") return "read-only";
  if (a === "reduced" || b === "reduced") return "reduced";
  if (a === "partial" || b === "partial") return "partial";
  if (a === "addon" || b === "addon") return "addon";
  if (a === "not-included" && b === "not-included") return "not-included";
  return "included";
}

function isAddonTierId(tierId: string): boolean {
  const tid = tierId.toLowerCase();
  return tid === "addon" || tid.includes("add-on");
}

/** Stronger wins: not-included < partial < addon < included (either Access or Publisher "included" yields included). */
export function mergeInclusionKinds(
  a: InclusionBadgeKind,
  b: InclusionBadgeKind,
): InclusionBadgeKind {
  const rank: Record<InclusionBadgeKind, number> = {
    "not-included": 0,
    "read-only": 1,
    reduced: 1,
    partial: 1,
    "included-limited": 2,
    addon: 3,
    included: 4,
    "entra-plan1": 5,
  };
  return rank[a] >= rank[b] ? a : b;
}

export function summarizeFeatureInclusion(
  feature: Feature | undefined,
  tiers: Tier[],
): InclusionBadgeKind {
  if (!feature) return "not-included";
  if (feature.tier === "not-included") return "not-included";
  if (feature.tier === "read-only") return "partial";
  if (feature.tier === "entra-free") return "included-limited";
  if (feature.tier === "entra-plan1") return "entra-plan1";
  if (feature.tier === "entra-plan2") return "entra-plan1";
  if (isAddonTierId(feature.tier)) return "addon";

  const tierRank = new Map(tiers.map((t) => [t.id, t.rank]));
  const r = tierRank.get(feature.tier);
  if (r !== undefined && r <= 1) return "partial";

  return "included";
}

export function summarizeCategoryInclusionForPlan(
  plan: Plan,
  categoryId: string,
  tiers: Tier[],
): InclusionBadgeKind {
  const features = plan.features.filter((f) => f.category === categoryId);
  if (features.length === 0) return "not-included";

  const kinds = features.map((f) => summarizeFeatureInclusion(f, tiers));
  const hasIncluded = kinds.some((k) => k !== "not-included" && k !== "addon");
  const hasAddon = kinds.some((k) => k === "addon");
  const hasNotIncluded = kinds.some((k) => k === "not-included");

  if (!hasIncluded && !hasAddon) return "not-included";
  if (!hasIncluded) return "addon";
  if (hasNotIncluded || hasAddon) return "partial";
  return "included";
}

function inclusionKindMergedAccessPublisher(plan: Plan, tiers: Tier[]): InclusionBadgeKind {
  const access = plan.features.find((f) => f.id === OFFICE_ACCESS_FEATURE_ID);
  const publisher = plan.features.find((f) => f.id === OFFICE_PUBLISHER_FEATURE_ID);
  return mergeInclusionKinds(
    summarizeFeatureInclusion(access, tiers),
    summarizeFeatureInclusion(publisher, tiers),
  );
}

/**
 * Category header pill for one column on the migration table, derived from **visible**
 * sub-rows for this category and the paired plan (not hardcoded per SKU).
 *
 * Applies the same three-state rule as summarizeCategoryInclusionForPlan:
 * - Included — every visible sub-item for this plan is included (no not-included, no addon)
 * - Partial — some sub-items are included and some are not-included or addon
 * - Not Included — every visible sub-item for this plan is not-included
 * - Add-on — every visible sub-item for this plan is addon (none are standard-included)
 */
export function summarizeCategoryInclusionForMigrationColumn(
  subjectPlan: Plan,
  _counterpartPlan: Plan,
  categoryId: string,
  fromPlan: Plan,
  toPlan: Plan,
  visibleCategoryDiffs: FeatureDiff[],
  tiers: Tier[],
): InclusionBadgeKind {
  if (visibleCategoryDiffs.length === 0) {
    return summarizeCategoryInclusionForPlan(subjectPlan, categoryId, tiers);
  }

  const subjectIsFrom = subjectPlan.id === fromPlan.id;
  const subjects: InclusionBadgeKind[] = [];

  for (const diff of visibleCategoryDiffs) {
    let subject: InclusionBadgeKind;

    if (diff.feature.id === OFFICE_ACCESS_PUBLISHER_MERGED_ID) {
      subject = inclusionKindMergedAccessPublisher(subjectPlan, tiers);
    } else {
      const { fromFeature, toFeature } = resolveFeatureEnds(diff);
      const subjectFeature = subjectIsFrom ? fromFeature : toFeature;
      subject = summarizeFeatureInclusion(subjectFeature, tiers);
    }

    subjects.push(subject);
  }

  if (subjects.every((s) => s === "not-included")) return "not-included";

  const hasIncluded = subjects.some((s) => s !== "not-included" && s !== "addon");
  const hasAddon = subjects.some((s) => s === "addon");
  const hasNotIncluded = subjects.some((s) => s === "not-included");

  if (!hasIncluded) return hasAddon ? "addon" : "not-included";
  if (hasNotIncluded || hasAddon) return "partial";
  return "included";
}

/**
 * Single Difference-cell status for the category header row: worst relevant transition wins.
 */
export function rollupCategoryDiffStatus(diffs: FeatureDiff[]): DiffStatus {
  if (diffs.length === 0) return "unchanged";
  const set = new Set(diffs.map((d) => d.status));
  if (set.has("lost")) return "lost";
  if (set.has("downgraded")) return "downgraded";
  if (set.has("gained")) return "gained";
  if (set.has("upgraded")) return "upgraded";
  if (set.has("changed")) return "changed";
  return "unchanged";
}
