import { getRowImpactPresentation } from "./migrationRowImpact";
import type { RowCue } from "./transitionAdvisoryConfig";
import type { DiffStatus, FeatureDiff, ImpactSeverity, ImpactType } from "./types";

/** Risk legend profiles that can be toggled in the comparison table. */
export type RiskProfile =
  | "breaking"
  | "downgrade"
  | "addition"
  | "limitsDiffer"
  | "noChange";

export type RiskProfileVisibility = Record<RiskProfile, boolean>;
export type ComparisonTableFilterState = {
  riskProfiles: RiskProfileVisibility;
  categories: Record<string, boolean>;
  impactTypes: Record<ImpactType, boolean>;
  severities: Record<ImpactSeverity, boolean>;
};

export const NO_RISK_PROFILES_SELECTED: RiskProfileVisibility = {
  breaking: false,
  downgrade: false,
  addition: false,
  limitsDiffer: false,
  noChange: false,
};

/** Tailwind fill classes for risk-legend dots — single source of truth. */
export const RISK_PROFILE_DOT_CLASS: Record<RiskProfile, string> = {
  breaking: "bg-danger",
  downgrade: "bg-warning",
  addition: "bg-success",
  limitsDiffer: "bg-neutral",
  noChange: "bg-neutral",
};

/** Tailwind text classes matching the legend dots for Difference / callout copy. */
export const RISK_PROFILE_TEXT_CLASS: Record<RiskProfile, string> = {
  breaking: "text-status-danger-text",
  downgrade: "text-status-warning-text",
  addition: "text-status-success-text",
  limitsDiffer: "text-status-neutral-text",
  noChange: "text-status-neutral-text",
};

export const IMPACT_TYPE_LABELS: Record<ImpactType, string> = {
  user: "End users",
  admin: "IT admins",
  compliance: "Compliance / legal",
  mixed: "Both users and admins",
};

export const IMPACT_SEVERITY_LABELS: Record<ImpactSeverity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

function rowCueKey(featureId: string, status: DiffStatus): string {
  return `${featureId}|${status}`;
}

export function createEmptyComparisonTableFilterState(): ComparisonTableFilterState {
  return {
    riskProfiles: { ...NO_RISK_PROFILES_SELECTED },
    categories: {},
    impactTypes: {
      user: false,
      admin: false,
      compliance: false,
      mixed: false,
    },
    severities: {
      critical: false,
      high: false,
      medium: false,
      low: false,
    },
  };
}

export function riskProfileDotClass(profile: RiskProfile): string {
  return RISK_PROFILE_DOT_CLASS[profile];
}

export function riskProfileTextClass(profile: RiskProfile): string {
  return RISK_PROFILE_TEXT_CLASS[profile];
}

/**
 * Maps a diff status to its risk-legend profile.
 * `unchanged` and `changed` (limits differ) share the grey "No change" filter.
 */
export function matchesRiskProfile(status: DiffStatus): RiskProfile {
  switch (status) {
    case "lost":
      return "breaking";
    case "downgraded":
      return "downgrade";
    case "gained":
    case "upgraded":
      return "addition";
    case "changed":
      return "limitsDiffer";
    case "unchanged":
      return "noChange";
  }
}

function hasActiveValues(selection: Record<string, boolean>): boolean {
  return Object.values(selection).some(Boolean);
}

function matchesSelection(
  selection: Record<string, boolean>,
  value: string | null | undefined,
): boolean {
  if (!hasActiveValues(selection)) return true;
  if (!value) return false;
  return selection[value] === true;
}

export function resolveRowCueForDiff(
  diff: FeatureDiff,
  rowCueByFeatureAndStatus?: Record<string, RowCue>,
): RowCue | undefined {
  if (diff.mergedFrom) {
    for (const mergedDiff of diff.mergedFrom) {
      const cue = rowCueByFeatureAndStatus?.[
        rowCueKey(mergedDiff.feature.id, mergedDiff.status)
      ];
      if (cue) return cue;
    }
    return undefined;
  }

  return rowCueByFeatureAndStatus?.[rowCueKey(diff.feature.id, diff.status)];
}

export function countActiveComparisonTableFilters(filters: ComparisonTableFilterState): number {
  return [
    ...Object.values(filters.riskProfiles),
    ...Object.values(filters.categories),
    ...Object.values(filters.impactTypes),
    ...Object.values(filters.severities),
  ].filter(Boolean).length;
}

function isRiskOnlyState(
  filters: RiskProfileVisibility | ComparisonTableFilterState,
): filters is RiskProfileVisibility {
  return !("riskProfiles" in filters);
}

/** Keeps rows whose selected filters still match. */
export function filterDiffsByRiskProfiles(
  diffs: FeatureDiff[],
  filters: RiskProfileVisibility | ComparisonTableFilterState,
  rowCueByFeatureAndStatus?: Record<string, RowCue>,
): FeatureDiff[] {
  const state = isRiskOnlyState(filters)
    ? {
        riskProfiles: filters,
        categories: {},
        impactTypes: {},
        severities: {},
      }
    : filters;

  return diffs.filter((diff) => {
    const impact = getRowImpactPresentation(
      diff.status,
      resolveRowCueForDiff(diff, rowCueByFeatureAndStatus),
    );

    return (
      matchesSelection(state.riskProfiles, matchesRiskProfile(diff.status)) &&
      matchesSelection(state.categories, diff.feature.category) &&
      matchesSelection(state.impactTypes, impact.impactType) &&
      matchesSelection(state.severities, impact.severity)
    );
  });
}
