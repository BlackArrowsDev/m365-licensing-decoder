import type { Catalog } from "./catalog";
import { sortPlansForComparison } from "./planOrdering";
import type { Feature, Plan } from "./types";

/** Thrown when a caller asks for something the catalog does not contain. */
export class CatalogQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogQueryError";
  }
}

export interface PlanSummary {
  id: string;
  name: string;
  family: string;
  maxUsers: number | null;
  /** USD per user per month for each purchase option; null when not sold that way. */
  pricing: {
    annualUpfront: number;
    annualBilledMonthly: number | null;
    monthlyTerm: number | null;
  };
  featureCount: number;
}

export interface PublicFeature {
  id: string;
  name: string;
  category: string;
  tier: string;
  limits?: Record<string, string>;
  asymmetric?: boolean;
}

const MAX_SEARCH_RESULTS = 25;

/** Caps caller input so hostile requests cannot inflate matching work. Real ids are far shorter. */
export const MAX_IDENTIFIER_LENGTH = 64;
export const MAX_SEARCH_QUERY_LENGTH = 256;

/** Rejects overlong input without echoing it back in the error. */
function requireMaxLength(value: string, maxLength: number, label: string): void {
  if (value.length > maxLength) {
    throw new CatalogQueryError(`${label} must be at most ${maxLength} characters.`);
  }
}

export function summarizePlan(plan: Plan): PlanSummary {
  return {
    id: plan.id,
    name: plan.name,
    family: plan.family,
    maxUsers: plan.maxUsers,
    pricing: {
      annualUpfront: plan.pricePerUser,
      annualBilledMonthly: plan.pricePerUserAnnualBilledMonthly,
      monthlyTerm: plan.pricePerUserMonthlyTerm,
    },
    featureCount: plan.features.length,
  };
}

/** Drops internal `_`-prefixed limit keys (e.g. `_rank`) that only drive diff ordering. */
export function toPublicFeature(feature: Feature): PublicFeature {
  const limits = Object.fromEntries(
    Object.entries(feature.limits ?? {}).filter(([key]) => !key.startsWith("_")),
  );
  return {
    id: feature.id,
    name: feature.name,
    category: feature.category,
    tier: feature.tier,
    ...(Object.keys(limits).length ? { limits } : {}),
    ...(feature.asymmetric ? { asymmetric: true } : {}),
  };
}

export function listPlans(catalog: Catalog): PlanSummary[] {
  return sortPlansForComparison(catalog.plans, catalog.families).map(summarizePlan);
}

export function requirePlan(catalog: Catalog, planId: string): Plan {
  requireMaxLength(planId, MAX_IDENTIFIER_LENGTH, "Plan id");
  const plan = catalog.plans.find((p) => p.id === planId.trim().toLowerCase());
  if (plan) return plan;
  const known = catalog.plans.map((p) => p.id).join(", ");
  throw new CatalogQueryError(`Unknown plan. Known plan ids: ${known}.`);
}

export function getPlan(
  catalog: Catalog,
  planId: string,
  category?: string,
): PlanSummary & { features: PublicFeature[] } {
  const plan = requirePlan(catalog, planId);
  if (category) requireMaxLength(category, MAX_IDENTIFIER_LENGTH, "Category id");
  if (category && !catalog.categories.some((c) => c.id === category)) {
    const known = catalog.categories.map((c) => c.id).join(", ");
    throw new CatalogQueryError(`Unknown category. Known categories: ${known}.`);
  }
  const features = plan.features
    .filter((f) => !category || f.category === category)
    .map(toPublicFeature);
  return { ...summarizePlan(plan), features };
}

export interface FeatureAvailability {
  featureId: string;
  name: string;
  category: string;
  plans: { planId: string; planName: string; tier: string; limits?: Record<string, string> }[];
}

/**
 * Case-insensitive match on feature id or name. A plan is listed only when it
 * includes the capability. `not-included` and `addon` rows are absent
 * entitlements, same as in the comparison engine.
 */
export function searchFeatures(catalog: Catalog, query: string): FeatureAvailability[] {
  requireMaxLength(query, MAX_SEARCH_QUERY_LENGTH, "Search query");
  const needle = query.trim().toLowerCase();
  if (!needle) throw new CatalogQueryError("Search query must not be empty.");

  const results = new Map<string, FeatureAvailability>();
  for (const plan of sortPlansForComparison(catalog.plans, catalog.families)) {
    for (const feature of plan.features) {
      const isMatch =
        feature.id.toLowerCase().includes(needle) ||
        feature.name.toLowerCase().includes(needle);
      if (!isMatch || !planIncludesFeature(feature.tier)) continue;
      const entry: FeatureAvailability = results.get(feature.id) ?? {
        featureId: feature.id,
        name: feature.name,
        category: feature.category,
        plans: [],
      };
      const { tier, limits } = toPublicFeature(feature);
      entry.plans.push({ planId: plan.id, planName: plan.name, tier, ...(limits ? { limits } : {}) });
      results.set(feature.id, entry);
    }
  }
  return [...results.values()].slice(0, MAX_SEARCH_RESULTS);
}

/** Included means the plan bundles the capability. Add-on and not-included rows do not. */
function planIncludesFeature(tier: string): boolean {
  return tier !== "not-included" && tier !== "addon";
}

export function catalogInfo(catalog: Catalog) {
  return {
    lastUpdated: catalog.manifest.lastUpdated,
    pricing: catalog.manifest.pricing,
    addOnPricing: catalog.manifest.addOnPricing,
    currency: "USD per user per month, commercial list price",
    families: catalog.families.map(({ id, name, description }) => ({ id, name, description })),
    categories: [...catalog.categories]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(({ id, name, subtitle }) => ({ id, name, subtitle })),
    tiers: catalog.tiers,
    plans: listPlans(catalog).map(({ id, name }) => ({ id, name })),
  };
}
