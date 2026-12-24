export interface Feature {
  id: string;
  name: string;
  category: string;
  tier: string;
  limits?: Record<string, string>;
  /**
   * The capability works in one direction only and its value must not be
   * reduced to a single included / not-included or bare-tier answer. The
   * qualification lives in `limits.note`.
   */
  asymmetric?: boolean;
}

export interface Plan {
  id: string;
  name: string;
  family: string;
  maxUsers: number | null;
  /** Annual term, paid upfront. The catalog baseline. USD per user per month. */
  pricePerUser: number;
  /** Annual term, billed monthly (NCE monthly billing plan, +5%). Null if the SKU has no annual term. */
  pricePerUserAnnualBilledMonthly: number | null;
  /** Monthly term, no commitment (NCE P1M, +20%). Null if the SKU has no monthly term. */
  pricePerUserMonthlyTerm: number | null;
  features: Feature[];
}

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
  /** Shown under the service title on /migrate comparison rows */
  subtitle?: string;
}

export interface Family {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface Tier {
  id: string;
  rank: number;
}

export type DiffStatus =
  | "gained"
  | "lost"
  | "upgraded"
  | "downgraded"
  | "changed"
  | "unchanged";

export interface FeatureDiff {
  feature: Feature;
  targetFeature?: Feature;
  status: DiffStatus;
  /** When set, this row replaces two `office-access` + `office-publisher` diffs for display/cues only */
  mergedFrom?: readonly [FeatureDiff, FeatureDiff];
}

export interface MigrationDiff {
  from: Plan;
  to: Plan;
  features: FeatureDiff[];
  priceDelta: number;
}

/** Which audience is directly affected by a feature change. */
export type ImpactType = "user" | "admin" | "compliance" | "mixed";

/**
 * How severe the impact of a feature change is.
 * - critical — immediate, unavoidable capability loss (e.g. Conditional Access stops enforcing)
 * - high     — significant operational or security impact requiring remediation
 * - medium   — noticeable reduction but workarounds exist
 * - low      — minor or cosmetic change
 */
export type ImpactSeverity = "critical" | "high" | "medium" | "low";

export interface CatalogPricingMeta {
  /** Authoritative Microsoft licensing news / pricelist URL. */
  sourceUrl: string;
  /** ISO date when the list prices take effect. */
  effectiveDate: string;
  /** ISO date this repo last verified prices against the source. */
  verifiedDate: string;
  /** Microsoft announcement for the NCE monthly-billing-plan premium. */
  billingPlanPremiumSourceUrl: string;
  /** ISO date the NCE monthly-billing-plan premium took effect. */
  billingPlanPremiumEffectiveDate: string;
}

export interface CatalogManifest {
  version: number;
  /** ISO date `YYYY-MM-DD` — cohort / data revision for footer “Last updated”. */
  lastUpdated: string;
  /** Commercial list pricing provenance (with-Teams annual-commit baseline). */
  pricing?: CatalogPricingMeta;
  /** Frontline add-on suggested-retail pricing provenance. */
  addOnPricing?: {
    source: string;
    verifiedDate: string;
    corroboratingSourceUrl: string;
  };
}
