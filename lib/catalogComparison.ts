import type {
  BreakingRowCue,
  Catalog,
  FeatureImpactEntry,
  TransitionAdvisory,
} from "./catalog";
import {
  CatalogQueryError,
  requirePlan,
  summarizePlan,
  toPublicFeature,
  type PlanSummary,
  type PublicFeature,
} from "./catalogQueries";
import { computeDiff } from "./diff";
import type { DiffStatus, FeatureDiff } from "./types";

/** Generic feature-impact note, with a transition cue merged on top when one applies. */
export type FeatureImpact = FeatureImpactEntry & {
  rowNote?: string;
  isRegression?: boolean;
};

export interface FeatureChange {
  featureId: string;
  name: string;
  category: string;
  status: DiffStatus;
  from: Omit<PublicFeature, "id" | "name" | "category"> | null;
  to: Omit<PublicFeature, "id" | "name" | "category"> | null;
  impact?: FeatureImpact;
}

export interface PlanComparison {
  from: PlanSummary;
  to: PlanSummary;
  /** Destination minus source, annual upfront list price, USD per user per month. */
  priceDeltaPerUserMonth: number;
  statusCounts: Record<DiffStatus, number>;
  changes: FeatureChange[];
  advisory: Omit<TransitionAdvisory, "from" | "to"> | null;
}

const STATUS_ORDER: DiffStatus[] = ["lost", "downgraded", "changed", "gained", "upgraded", "unchanged"];

/**
 * Feature-level comparison of moving users from one plan to another, with the
 * impact notes and transition guidance the app shows on /migrate.
 */
export function comparePlans(
  catalog: Catalog,
  fromId: string,
  toId: string,
  options: { includeUnchanged?: boolean } = {},
): PlanComparison {
  const from = requirePlan(catalog, fromId);
  const to = requirePlan(catalog, toId);
  if (from.id === to.id) {
    throw new CatalogQueryError("Pick two different plans to compare.");
  }

  const diff = computeDiff(from, to, catalog.tiers);
  const statusCounts = countStatuses(diff.features);
  const changes = diff.features
    .filter((d) => options.includeUnchanged || d.status !== "unchanged")
    .map((d) => toFeatureChange(catalog, d, { fromPlanId: from.id, toPlanId: to.id }))
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
  const advisory = catalog.transitions.find((t) => t.from === from.id && t.to === to.id);

  return {
    from: summarizePlan(from),
    to: summarizePlan(to),
    priceDeltaPerUserMonth: round2(diff.priceDelta),
    statusCounts,
    changes,
    advisory: advisory ? { goodFor: advisory.goodFor, callouts: advisory.callouts } : null,
  };
}

function toFeatureChange(
  catalog: Catalog,
  diff: FeatureDiff,
  plans: { fromPlanId: string; toPlanId: string },
): FeatureChange {
  // computeDiff: rows in both plans carry targetFeature; one-sided rows carry
  // only `feature`, which belongs to whichever plan lists it.
  const { feature, targetFeature, status } = diff;
  const isOnlyInSource = !targetFeature && planHasFeature(catalog, plans.fromPlanId, feature.id);
  const fromFeature = targetFeature || isOnlyInSource ? feature : undefined;
  const toFeature = targetFeature ?? (isOnlyInSource ? undefined : feature);
  const impact = impactFor(catalog, { featureId: feature.id, status, ...plans });

  return {
    featureId: feature.id,
    name: feature.name,
    category: feature.category,
    status,
    from: fromFeature ? stripIdentity(toPublicFeature(fromFeature)) : null,
    to: toFeature ? stripIdentity(toPublicFeature(toFeature)) : null,
    ...(impact ? { impact } : {}),
  };
}

function planHasFeature(catalog: Catalog, planId: string, featureId: string): boolean {
  return catalog.plans.some((p) => p.id === planId && p.features.some((f) => f.id === featureId));
}

function impactFor(
  catalog: Catalog,
  query: { featureId: string; status: DiffStatus; fromPlanId: string; toPlanId: string },
): FeatureImpact | undefined {
  const base = baseImpact(catalog, query.featureId, query.status);
  const cue = catalog.breakingRowCues.find(
    (entry) =>
      entry.from === query.fromPlanId &&
      entry.to === query.toPlanId &&
      entry.featureId === query.featureId &&
      entry.status === query.status,
  );
  if (!cue) return base;
  return applyCue(base, cue);
}

/** Generic notes. `changed` means the limits differ, so it is not a downgrade. */
function baseImpact(
  catalog: Catalog,
  featureId: string,
  status: DiffStatus,
): FeatureImpactEntry | undefined {
  const impacts = catalog.featureImpacts[featureId];
  if (!impacts) return undefined;
  if (status === "lost") return impacts["when-lost"];
  if (status === "downgraded") return impacts["when-downgraded"];
  return undefined;
}

function applyCue(
  base: FeatureImpactEntry | undefined,
  cue: BreakingRowCue,
): FeatureImpact | undefined {
  const severity = cue.severity || base?.severity;
  const impactType = cue.impactType || base?.impactType;
  if (!severity || !impactType) return undefined;

  const userFacingNote = preferNote(cue.userFacingNote, base?.userFacingNote);
  const adminFacingNote = preferNote(cue.adminFacingNote, base?.adminFacingNote);
  const complianceFacingNote = preferNote(cue.complianceFacingNote, base?.complianceFacingNote);
  const rowNote = cue.rowNote?.trim();

  return {
    severity,
    impactType,
    ...(userFacingNote ? { userFacingNote } : {}),
    ...(adminFacingNote ? { adminFacingNote } : {}),
    ...(complianceFacingNote ? { complianceFacingNote } : {}),
    ...(rowNote ? { rowNote } : {}),
    ...(cue.regression ? { isRegression: true } : {}),
  };
}

function preferNote(override: string | undefined, fallback: string | undefined): string | undefined {
  const text = override?.trim();
  return text || fallback || undefined;
}

function stripIdentity(feature: PublicFeature) {
  const { tier, limits, asymmetric } = feature;
  return { tier, ...(limits ? { limits } : {}), ...(asymmetric ? { asymmetric } : {}) };
}

function countStatuses(diffs: FeatureDiff[]): Record<DiffStatus, number> {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0])) as Record<DiffStatus, number>;
  for (const d of diffs) counts[d.status] += 1;
  return counts;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
