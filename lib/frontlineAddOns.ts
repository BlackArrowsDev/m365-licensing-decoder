import type { PricedPlan } from "@/lib/pricingDisplay";

export interface FrontlineAddOn extends PricedPlan {
  id: string;
  label: string;
  name: string;
  alsoKnownAs: string | null;
  includes: string[];
  caution?: string;
  restores: string[];
}

export interface CombinedFrontlineSuite extends PricedPlan {
  name: string;
  alsoKnownAs: string;
  includes: string[];
}

export interface FrontlineAddOnCatalog {
  addOns: FrontlineAddOn[];
  unknownCoverage: string[];
  combinedSuiteOption: CombinedFrontlineSuite;
}

/** Lists add-on inclusions once when multiple counted suites overlap. */
export function uniqueIncludedCapabilities(addOns: FrontlineAddOn[]): string[] {
  return [...new Set(addOns.flatMap(({ includes }) => includes))];
}
