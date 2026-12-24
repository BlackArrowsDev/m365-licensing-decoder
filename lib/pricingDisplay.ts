/**
 * Display math for the three NCE purchase options in the migration UI.
 *
 * **Data contract:** `Plan.pricePerUser` is the USD per user per month price for
 * an **annual term paid upfront** (Microsoft commercial list). The other two
 * options are stored on the plan and derived from Microsoft's published
 * premiums: +5% for annual term billed monthly, +20% for monthly term (P1M).
 *
 * Not every Microsoft product offers every term. A null derived price means
 * that option is not sold for the SKU — the UI disables it. None of the eight
 * catalog SKUs is in that set today.
 *
 * @see docs/developer/pricing-display.md
 */

/** NCE monthly billing plan on an annual term: +5% over upfront. Microsoft, effective 2025-04-01. */
export const ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER = 1.05 as const;
/** NCE monthly term (P1M): +20% over the annual-term upfront price. */
export const MONTHLY_TERM_PREMIUM_MULTIPLIER = 1.2 as const;

export type PurchaseOption = "annual-upfront" | "annual-monthly" | "monthly-term";

export const PURCHASE_OPTIONS = [
  "annual-upfront",
  "annual-monthly",
  "monthly-term",
] as const satisfies readonly PurchaseOption[];

export const PURCHASE_OPTION_SEGMENT_LABELS: Record<PurchaseOption, string> = {
  "annual-upfront": "Annual, upfront",
  "annual-monthly": "Annual, monthly",
  "monthly-term": "Month-to-month",
};

export const PURCHASE_OPTION_PRICE_LABELS: Record<PurchaseOption, string> = {
  "annual-upfront": "/user/month, annual term paid upfront",
  "annual-monthly": "/user/month, annual term billed monthly",
  "monthly-term": "/user/month, month-to-month",
};

export type PricedPlan = {
  pricePerUser: number | null;
  pricePerUserAnnualBilledMonthly?: number | null;
  pricePerUserMonthlyTerm?: number | null;
};

export type PricedPlanWithName = PricedPlan & {
  name: string;
};

export function pricePerUserForPurchaseOption(
  plan: PricedPlan,
  option: PurchaseOption,
): number | null {
  if (option === "annual-upfront") return plan.pricePerUser;
  if (option === "annual-monthly") {
    return plan.pricePerUserAnnualBilledMonthly ?? null;
  }
  return plan.pricePerUserMonthlyTerm ?? null;
}

export function planSupportsPurchaseOption(
  plan: PricedPlan,
  option: PurchaseOption,
): boolean {
  return pricePerUserForPurchaseOption(plan, option) != null;
}

/** An option is valid for a comparison only when both SKUs publish that price. */
export function comparisonSupportsMonthToMonth(
  from: PricedPlan,
  to: PricedPlan,
  option: PurchaseOption,
): boolean {
  return (
    planSupportsPurchaseOption(from, option) &&
    planSupportsPurchaseOption(to, option)
  );
}

function purchaseOptionNoun(option: PurchaseOption): string {
  if (option === "annual-upfront") return "An annual term paid upfront";
  if (option === "annual-monthly") return "An annual term billed monthly";
  return "A monthly term";
}

function blockingPlanNames(
  from: PricedPlanWithName,
  to: PricedPlanWithName,
  option: PurchaseOption,
): string[] {
  return [...new Set(
    [from, to]
      .filter((plan) => !planSupportsPurchaseOption(plan, option))
      .map((plan) => plan.name),
  )];
}

function joinPlanNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "one of the selected plans";
  if (names.length === 2) return `${names[0]} or ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, or ${names[names.length - 1]}`;
}

/**
 * Hover / title copy when a purchase option is locked because a compared SKU
 * does not offer that term. Names the blocking plan, not the family.
 */
export function monthToMonthUnavailableHint(
  from: PricedPlanWithName,
  to: PricedPlanWithName,
  option: PurchaseOption,
): string {
  const names = joinPlanNames(blockingPlanNames(from, to, option));
  const noun = purchaseOptionNoun(option);
  const suffix = option === "monthly-term" ? " Annual term only." : "";
  return `${noun} is not offered for ${names}.${suffix}`;
}

export function annualUpfrontSavingsFraction(
  versus: "monthly-term" | "annual-monthly",
): number {
  const multiplier =
    versus === "monthly-term"
      ? MONTHLY_TERM_PREMIUM_MULTIPLIER
      : ANNUAL_MONTHLY_BILLING_PREMIUM_MULTIPLIER;
  return 1 - 1 / multiplier;
}

/**
 * Forward-looking chip on the selected non-upfront option. Names the saving
 * available by switching to annual upfront, not the option already selected.
 */
export function annualUpfrontSavingsPromoLabel(
  versus: "monthly-term" | "annual-monthly",
): string {
  const pct = Math.round(annualUpfrontSavingsFraction(versus) * 100);
  if (versus === "monthly-term") {
    return `Save ${pct}% with an annual term, paid upfront`;
  }
  return `Save ${pct}% by paying upfront`;
}
