import {
  pricePerUserForPurchaseOption,
  type PurchaseOption,
} from "@/lib/pricingDisplay";
import type {
  CombinedFrontlineSuite,
  FrontlineAddOn,
  FrontlineAddOnCatalog,
} from "@/lib/frontlineAddOns";
import type { Feature, FeatureDiff, Plan } from "@/lib/types";

export type { FrontlineAddOnCatalog } from "@/lib/frontlineAddOns";

export type FrontlineBuyBackState =
  | "restored-exact"
  | "restored-above"
  | "not-confirmed"
  | "not-restored";

export interface FeatureBuyBack {
  state: FrontlineBuyBackState;
  addOn?: FrontlineAddOn;
  restoredValue?: string;
  startingValue?: string;
}

export interface FrontlineBuyBackTransition {
  rows: Record<string, FeatureBuyBack>;
  countedAddOnIds: string[];
  countedAddOns: FrontlineAddOn[];
  combinedSuiteOption: CombinedFrontlineSuite;
  unadjustedSavings: Record<PurchaseOption, number | null>;
}

interface BuildOptions {
  fromPlan: Plan;
  toPlan: Plan;
  e5Plan: Plan;
  diffs: FeatureDiff[];
  catalog: FrontlineAddOnCatalog;
}

export interface FrontlineBuyBackPricing {
  adjustedSaving: number | null;
  savingBeforeAddOnCost: number | null;
  hasUnconfirmedAddOnPrice: boolean;
  addOnPrices: { addOn: FrontlineAddOn; price: number | null }[];
}

const ELIGIBLE_FROM_PLAN_IDS = new Set(["e3", "e5"]);
const LOSS_STATUSES = new Set(["lost", "downgraded"]);

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function featureValue(feature: Feature): string {
  const plan = feature.limits?.plan;
  if (plan) return plan;
  const planTier = feature.tier.match(/^plan(\d+)$/i);
  if (planTier) return `Plan ${planTier[1]}`;
  return feature.tier.charAt(0).toUpperCase() + feature.tier.slice(1);
}

function requiredRank(feature: Feature, planId: string): number {
  const rank = Number(feature.limits?._rank);
  if (!Number.isFinite(rank)) {
    throw new Error(`${feature.id} is missing a numeric _rank in ${planId}`);
  }
  return rank;
}

function savingsForOption(
  fromPlan: Plan,
  toPlan: Plan,
  option: PurchaseOption,
): number | null {
  const fromPrice = pricePerUserForPurchaseOption(fromPlan, option);
  const toPrice = pricePerUserForPurchaseOption(toPlan, option);
  if (fromPrice == null || toPrice == null) return null;
  return roundCurrency(fromPrice - toPrice);
}

function buildUnadjustedSavings(
  fromPlan: Plan,
  toPlan: Plan,
): Record<PurchaseOption, number | null> {
  return {
    "annual-upfront": savingsForOption(fromPlan, toPlan, "annual-upfront"),
    "annual-monthly": savingsForOption(fromPlan, toPlan, "annual-monthly"),
    "monthly-term": savingsForOption(fromPlan, toPlan, "monthly-term"),
  };
}

function findRestoringAddOn(
  featureId: string,
  catalog: FrontlineAddOnCatalog,
): FrontlineAddOn | undefined {
  return catalog.addOns.find(({ restores }) => restores.includes(featureId));
}

function restoredRow(
  feature: Feature,
  e5Feature: Feature,
  addOn: FrontlineAddOn,
  fromPlanId: string,
): FeatureBuyBack {
  const startingRank = requiredRank(feature, fromPlanId);
  const restoredRank = requiredRank(e5Feature, "e5");
  if (restoredRank < startingRank) {
    throw new Error(`${feature.id} has a lower _rank in E5 than in ${fromPlanId}`);
  }
  if (restoredRank === startingRank) {
    return { state: "restored-exact", addOn };
  }
  return {
    state: "restored-above",
    addOn,
    restoredValue: featureValue(e5Feature),
    startingValue: featureValue(feature),
  };
}

function buildRow(
  diff: FeatureDiff,
  e5ById: Map<string, Feature>,
  catalog: FrontlineAddOnCatalog,
  fromPlanId: string,
): FeatureBuyBack {
  if (catalog.unknownCoverage.includes(diff.feature.id)) {
    return { state: "not-confirmed" };
  }
  const addOn = findRestoringAddOn(diff.feature.id, catalog);
  if (!addOn) return { state: "not-restored" };
  const e5Feature = e5ById.get(diff.feature.id);
  if (!e5Feature) {
    throw new Error(`${diff.feature.id} is mapped to an add-on but missing from E5`);
  }
  return restoredRow(diff.feature, e5Feature, addOn, fromPlanId);
}

/** Builds row remediation and pricing only for E3/E5 transitions into F3. */
export function buildFrontlineBuyBackTransition({
  fromPlan,
  toPlan,
  e5Plan,
  diffs,
  catalog,
}: BuildOptions): FrontlineBuyBackTransition | null {
  if (!ELIGIBLE_FROM_PLAN_IDS.has(fromPlan.id) || toPlan.id !== "f3") return null;

  const e5ById = new Map(e5Plan.features.map((feature) => [feature.id, feature]));
  const rows = Object.fromEntries(
    diffs
      .filter(({ status }) => LOSS_STATUSES.has(status))
      .map((diff) => [
        diff.feature.id,
        buildRow(diff, e5ById, catalog, fromPlan.id),
      ]),
  );
  const countedAddOns = catalog.addOns.filter((addOn) =>
    Object.values(rows).some((row) => row.addOn?.id === addOn.id),
  );

  return {
    rows,
    countedAddOnIds: countedAddOns.map(({ id }) => id),
    countedAddOns,
    combinedSuiteOption: catalog.combinedSuiteOption,
    unadjustedSavings: buildUnadjustedSavings(fromPlan, toPlan),
  };
}

/** Resolves selected-option add-on prices and adjusted savings. */
export function getFrontlineBuyBackPricing(
  transition: FrontlineBuyBackTransition,
  option: PurchaseOption,
  selectedAddOnIds: readonly string[] = transition.countedAddOnIds,
): FrontlineBuyBackPricing {
  const selectedIds = new Set(selectedAddOnIds);
  const addOnPrices = transition.countedAddOns
    .filter(({ id }) => selectedIds.has(id))
    .map((addOn) => ({
      addOn,
      price: pricePerUserForPurchaseOption(addOn, option),
    }));
  const hasUnconfirmedAddOnPrice = addOnPrices.some(({ price }) => price == null);
  const savingBeforeAddOnCost = transition.unadjustedSavings[option];
  const addOnTotal = addOnPrices.reduce((sum, { price }) => sum + (price ?? 0), 0);
  const adjustedSaving =
    savingBeforeAddOnCost == null || hasUnconfirmedAddOnPrice
      ? null
      : roundCurrency(savingBeforeAddOnCost - addOnTotal);

  return {
    adjustedSaving,
    savingBeforeAddOnCost,
    hasUnconfirmedAddOnPrice,
    addOnPrices,
  };
}

/** Overlay marker for a switched-on restoration. Does not change the F3 diff. */
export function enabledBuyBackRow(
  row: FeatureBuyBack | undefined,
  enabledAddOnIds: readonly string[],
): FeatureBuyBack | undefined {
  if (!row?.addOn || !enabledAddOnIds.includes(row.addOn.id)) return undefined;
  if (row.state !== "restored-exact" && row.state !== "restored-above") return undefined;
  return row;
}

