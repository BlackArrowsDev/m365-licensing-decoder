"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AddOnInfoTrigger } from "@/components/migration/AddOnInfoTrigger";
import { useComparisonAddOns } from "@/components/migration/ComparisonAddOnContext";
import { PlanTransitionLabel } from "@/components/PlanTransitionLabel";
import {
  getFrontlineBuyBackPricing,
  type FrontlineBuyBackTransition,
} from "@/lib/frontlineBuyBack";
import type { Plan } from "@/lib/types";
import {
  formatPriceDelta,
  formatUsd,
  shortPlanName,
} from "@/lib/migrationPresentation";
import {
  annualUpfrontSavingsPromoLabel,
  comparisonSupportsMonthToMonth,
  monthToMonthUnavailableHint,
  pricePerUserForPurchaseOption,
  PURCHASE_OPTION_PRICE_LABELS,
  PURCHASE_OPTION_SEGMENT_LABELS,
  PURCHASE_OPTIONS,
  type PurchaseOption,
} from "@/lib/pricingDisplay";
import { ReportIssueComparisonPublisher } from "@/components/report-issue/ReportIssuePageContext";
import { SOLID_PILL } from "@/lib/solidFill";
import {
  resolvePlanComparisonSelection,
  swapPlanComparison,
} from "@/lib/planComparisonSelection";

const selectClass =
  "mt-1 w-full appearance-none rounded-lg border border-border bg-surface px-3 py-2.5 pr-9 text-sm font-medium text-foreground shadow-card focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

const savingsChipClass =
  `max-w-full rounded-md px-2 py-0.5 text-xs font-semibold ${SOLID_PILL.success}`;

export function PlanComparisonControls({
  plans,
  fromPlan,
  toPlan,
  buyBack,
}: {
  plans: Plan[];
  fromPlan: Plan;
  toPlan: Plan;
  buyBack?: FrontlineBuyBackTransition | null;
}) {
  const router = useRouter();
  const comparisonAddOns = useComparisonAddOns();
  const [localOption, setLocalOption] =
    useState<PurchaseOption>("annual-upfront");
  const option = comparisonAddOns?.option ?? localOption;
  const setOption = comparisonAddOns?.setOption ?? setLocalOption;

  const supports = (candidate: PurchaseOption) =>
    comparisonSupportsMonthToMonth(fromPlan, toPlan, candidate);
  const effectiveOption: PurchaseOption = supports(option)
    ? option
    : "annual-upfront";

  const navigate = (fromId: string, toId: string) => {
    router.push(`/migrate/${fromId}/${toId}`);
  };

  const selectPlan = (side: "from" | "to", selectedId: string) => {
    const next = resolvePlanComparisonSelection({
      side,
      selectedId,
      fromId: fromPlan.id,
      toId: toPlan.id,
    });
    navigate(next.fromId, next.toId);
  };

  const swapPlans = () => {
    const next = swapPlanComparison(fromPlan.id, toPlan.id);
    navigate(next.fromId, next.toId);
  };

  const priceLabel = PURCHASE_OPTION_PRICE_LABELS[effectiveOption];
  const fromDisplay = pricePerUserForPurchaseOption(fromPlan, effectiveOption);
  const baseToDisplay = pricePerUserForPurchaseOption(toPlan, effectiveOption);
  const enabledAddOnIds = comparisonAddOns?.enabledAddOnIds ?? [];
  const pricing =
    buyBack && comparisonAddOns
      ? getFrontlineBuyBackPricing(buyBack, effectiveOption, enabledAddOnIds)
      : null;
  const confirmedAddOnTotal =
    pricing?.addOnPrices.reduce((sum, { price }) => sum + (price ?? 0), 0) ?? 0;
  const toDisplay =
    baseToDisplay == null ? null : baseToDisplay + confirmedAddOnTotal;
  const delta =
    fromDisplay != null && toDisplay != null ? toDisplay - fromDisplay : null;
  const savingsVersus =
    effectiveOption === "annual-upfront" ? null : effectiveOption;
  const savingsLabel =
    savingsVersus && supports("annual-upfront")
      ? annualUpfrontSavingsPromoLabel(savingsVersus)
      : null;

  return (
    <div className="mb-8 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
      <ReportIssueComparisonPublisher
        fromPlanName={fromPlan.name}
        toPlanName={toPlan.name}
        purchaseOptionLabel={PURCHASE_OPTION_SEGMENT_LABELS[effectiveOption]}
      />
      <div className="mb-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 lg:mb-8 lg:justify-start">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Billing
        </span>
        <PurchaseOptionToggle
          value={effectiveOption}
          onChange={setOption}
          fromPlan={fromPlan}
          toPlan={toPlan}
        />
        {savingsLabel ? (
          <span className={savingsChipClass}>{savingsLabel}</span>
        ) : null}
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-start lg:gap-6">
        <PlanPriceColumn
          legend="Current plan"
          selectId="plan-from"
          value={fromPlan.id}
          plans={plans}
          displayPrice={fromDisplay}
          priceLabel={priceLabel}
          onSelect={(id) => selectPlan("from", id)}
        />

        <div className="flex flex-col items-center">
          <p
            className="invisible text-xs font-medium uppercase tracking-wide"
            aria-hidden
          >
            Swap
          </p>
          <button
            type="button"
            onClick={swapPlans}
            className="mt-1 inline-flex h-[42px] min-w-[42px] items-center justify-center rounded-[6px] border border-border bg-page px-3 text-xs font-medium text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            aria-label="Swap plans"
          >
            Swap
          </button>
        </div>

        <PlanPriceColumn
          legend="Compare to"
          selectId="plan-to"
          labelId="plan-to"
          value={toPlan.id}
          plans={plans}
          displayPrice={toDisplay}
          priceLabel={priceLabel}
          delta={delta}
          priceDetail={
            enabledAddOnIds.length > 0 && baseToDisplay != null ? (
              <AddOnPriceBreakdown
                basePrice={baseToDisplay}
                addOnTotal={confirmedAddOnTotal}
                buyBack={buyBack!}
                option={effectiveOption}
                enabledAddOnIds={enabledAddOnIds}
              />
            ) : null
          }
          priceQualifier={
            pricing?.hasUnconfirmedAddOnPrice
              ? "Before add-on cost, which is not yet confirmed."
              : null
          }
          onSelect={(id) => selectPlan("to", id)}
        />
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground lg:hidden">
        <PlanTransitionLabel
          from={shortPlanName(fromPlan)}
          to={shortPlanName(toPlan)}
        />
      </p>
    </div>
  );
}

function AddOnPriceBreakdown({
  basePrice,
  addOnTotal,
  buyBack,
  option,
  enabledAddOnIds,
}: {
  basePrice: number;
  addOnTotal: number;
  buyBack: FrontlineBuyBackTransition;
  option: PurchaseOption;
  enabledAddOnIds: string[];
}) {
  const hasCombinedSuite =
    enabledAddOnIds.includes("f5-security") &&
    enabledAddOnIds.includes("f5-compliance");
  const combinedPrice = pricePerUserForPurchaseOption(
    buyBack.combinedSuiteOption,
    option,
  );
  return (
    <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
      <span>
        {formatUsd(basePrice)} plan + {formatUsd(addOnTotal)} add-ons
      </span>
      {hasCombinedSuite ? (
        <AddOnInfoTrigger label="About the combined Security and Compliance suite">
          <p>
            Microsoft also sells both together as{" "}
            <span className="font-medium text-foreground">
              {buyBack.combinedSuiteOption.name}
            </span>{" "}
            {combinedPrice == null
              ? "at a price not yet confirmed"
              : `for ${formatUsd(combinedPrice)}`}
            . It is cheaper and adds{" "}
            {buyBack.combinedSuiteOption.includes.join(", ")}, but its content is
            not identical, so this total uses the two separate prices.
          </p>
        </AddOnInfoTrigger>
      ) : null}
    </div>
  );
}

function PlanPriceColumn({
  legend,
  selectId,
  labelId,
  value,
  plans,
  displayPrice,
  priceLabel,
  delta,
  priceDetail,
  priceQualifier,
  onSelect,
}: {
  legend: string;
  selectId: string;
  labelId?: string;
  value: string;
  plans: Plan[];
  displayPrice: number | null;
  priceLabel: string;
  delta?: number | null;
  priceDetail?: ReactNode;
  priceQualifier?: string | null;
  onSelect: (id: string) => void;
}) {
  const selectLabel = selectId === "plan-from" ? "Current plan" : "Compare to plan";
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {legend}
      </p>
      <label className="sr-only" htmlFor={labelId ?? selectId}>
        {selectLabel}
      </label>
      <select
        id={selectId}
        className={selectClass}
        value={value}
        onChange={(e) => onSelect(e.target.value)}
      >
        {plans.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <div className="mt-4 flex flex-wrap items-baseline gap-2">
        <span className="text-3xl font-semibold text-foreground">
          {displayPrice != null ? formatUsd(displayPrice) : "n/a"}
        </span>
        {delta != null ? (
          <span className="text-sm font-semibold text-warning">
            {formatPriceDelta(delta)}
          </span>
        ) : null}
        <span className="text-sm text-muted-foreground">
          {displayPrice != null
            ? priceLabel
            : "this purchase option is not offered"}
        </span>
      </div>
      {priceDetail}
      {priceQualifier ? (
        <p className="mt-1 text-xs text-warning">{priceQualifier}</p>
      ) : null}
    </div>
  );
}

function PurchaseOptionToggle({
  value,
  onChange,
  fromPlan,
  toPlan,
}: {
  value: PurchaseOption;
  onChange: (v: PurchaseOption) => void;
  fromPlan: Plan;
  toPlan: Plan;
}) {
  return (
    <div
      className="inline-flex max-w-full flex-wrap rounded-lg border border-border bg-page p-0.5 text-xs font-medium"
      role="group"
      aria-label="Billing period"
    >
      {PURCHASE_OPTIONS.map((option) => (
        <PurchaseOptionSegment
          key={option}
          option={option}
          selected={value === option}
          disabled={!comparisonSupportsMonthToMonth(fromPlan, toPlan, option)}
          hint={monthToMonthUnavailableHint(fromPlan, toPlan, option)}
          onSelect={onChange}
        />
      ))}
    </div>
  );
}

function PurchaseOptionSegment({
  option,
  selected,
  disabled,
  hint,
  onSelect,
}: {
  option: PurchaseOption;
  selected: boolean;
  disabled: boolean;
  hint: string;
  onSelect: (option: PurchaseOption) => void;
}) {
  const hintId = `billing-${option}-unavailable-hint`;
  return (
    <span className="group/option relative">
      <button
        type="button"
        aria-disabled={disabled}
        aria-describedby={disabled ? hintId : undefined}
        className={`rounded-md px-2.5 py-1 transition sm:px-3 ${
          disabled
            ? "cursor-not-allowed text-muted-foreground/40"
            : selected
              ? "bg-surface text-foreground shadow-sm"
              : "text-muted-foreground"
        }`}
        onClick={() => {
          if (disabled) return;
          onSelect(option);
        }}
      >
        {PURCHASE_OPTION_SEGMENT_LABELS[option]}
      </button>
      {disabled ? (
        <span
          id={hintId}
          role="tooltip"
          className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 w-max max-w-[16rem] -translate-x-1/2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-left text-[11px] font-medium leading-snug text-foreground opacity-0 shadow-card transition-opacity delay-0 duration-[160ms] ease-out group-hover/option:opacity-100 group-hover/option:delay-300 group-focus-within/option:opacity-100 group-focus-within/option:delay-0"
        >
          {hint}
        </span>
      ) : null}
    </span>
  );
}
