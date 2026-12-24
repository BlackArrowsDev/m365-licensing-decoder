"use client";

import { useCallback, useId, useMemo, useState, type ReactNode } from "react";
import {
  categoryHeaderInclusionPresentation,
  categoryInclusionHoverCopy,
  inclusionBadgePresentation,
  mergeSubRowInclusionKinds,
  rollupCategoryDiffStatus,
  subRowKindForComparisonColumn,
  summarizeCategoryInclusionForMigrationColumn,
  summarizeFeatureInclusionForSubRow,
  type InclusionBadgeKind,
} from "@/lib/categoryRowSummary";
import {
  identityEntraTierLabel,
  identityEntraTierRank,
} from "@/lib/identityEntraTier";
import type { FrontlineAddOn } from "@/lib/frontlineAddOns";
import {
  enabledBuyBackRow,
  type FeatureBuyBack,
} from "@/lib/frontlineBuyBack";
import { ADD_ON_LINES, ADD_ON_ORDER, CATEGORY_LINES, LINE_CLASSES } from "@/lib/lineIdentity";
import type { Category, DiffStatus, Feature, FeatureDiff, Plan, Tier } from "@/lib/types";
import { getRowImpactPresentation } from "@/lib/migrationRowImpact";
import type { RowCue } from "@/lib/transitionAdvisoryConfig";
import { AddOnSwitches } from "@/components/migration/AddOnSwitches";
import { RouteBullet } from "@/components/subway/RouteBullet";
import { ImpactTooltip } from "./ImpactTooltip";
import { InclusionHoverTooltip } from "./InclusionHoverTooltip";
import { ImpactDrawer, type DrawerState } from "./ImpactDrawer";
import { useComparisonAddOns } from "./ComparisonAddOnContext";
import { ComparisonTableStickyFrame } from "./ComparisonTableStickyFrame";
import { PlanTransitionLabel } from "@/components/PlanTransitionLabel";
import { ReportIssueFeaturePublisher } from "@/components/report-issue/ReportIssuePageContext";
import {
  formatLimitValues,
  getDifferencePresentation,
  groupDiffsByCategory,
  resolveFeatureEnds,
  shortPlanName,
} from "@/lib/migrationPresentation";
import { filterVisibleCapabilityDiffs } from "@/lib/capabilityRowFilter";
import {
  mergeProductivityDisplayDiffs,
  OFFICE_ACCESS_PUBLISHER_MERGED_ID,
} from "@/lib/officeAccessPublisherMerge";
import {
  IMPACT_SEVERITY_LABELS,
  IMPACT_TYPE_LABELS,
  countActiveComparisonTableFilters,
  createEmptyComparisonTableFilterState,
  filterDiffsByRiskProfiles,
  matchesRiskProfile,
  resolveRowCueForDiff,
  riskProfileTextClass,
  type ComparisonTableFilterState,
  type RiskProfile,
} from "@/lib/riskProfileFilter";

function cn(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

const STATUS_GLYPH: Record<RiskProfile, string> = {
  breaking: "!",
  downgrade: "~",
  addition: "+",
  limitsDiffer: "≠",
  noChange: "=",
};

const TEXT_TILE_CLASS =
  "inline-flex max-w-full items-center justify-center rounded-[4px] px-2 py-0.5 text-xs font-medium leading-none";

function StatusGlyph({ profile }: { profile: RiskProfile }) {
  return (
    <span className={cn("font-display font-bold", riskProfileTextClass(profile))} aria-hidden>
      {STATUS_GLYPH[profile]}
    </span>
  );
}

function DifferenceLabel({ status, label }: { status: DiffStatus; label: string }) {
  const profile = matchesRiskProfile(status);
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", riskProfileTextClass(profile))}>
      <StatusGlyph profile={profile} />
      {label}
    </span>
  );
}

function categoryIdentity(categoryId: string) {
  if (!Object.hasOwn(CATEGORY_LINES, categoryId)) return undefined;
  return CATEGORY_LINES[categoryId as keyof typeof CATEGORY_LINES];
}

function subRowInclusionAriaLabel(kind: InclusionBadgeKind): string {
  switch (kind) {
    case "not-included":
      return "Not included";
    case "partial":
    case "included-limited":
      return "Partially included";
    case "read-only":
      return "Read-only";
    case "reduced":
      return "Reduced";
    case "addon":
      return "Add-on";
    default:
       return "Fully included";
  }
}

function IdentityEntraTierRow({ fromPlan, toPlan }: { fromPlan: Plan; toPlan: Plan }) {
  const fromTier = identityEntraTierLabel(fromPlan);
  const toTier = identityEntraTierLabel(toPlan);
  const fromRank = identityEntraTierRank(fromTier);
  const toRank = identityEntraTierRank(toTier);
  let tierDiff: "upgraded" | "downgraded" | "unchanged" = "unchanged";
  if (toRank > fromRank) tierDiff = "upgraded";
  else if (toRank < fromRank) tierDiff = "downgraded";
  const tierDiffPres = getDifferencePresentation(tierDiff);
  const cell = (t: string | null) => (
    <span className="text-center text-xs font-medium text-foreground">{t ?? "—"}</span>
  );

  return (
    <div className="grid grid-cols-12 gap-4 border-b border-border bg-surface px-4 py-3 sm:px-5 sm:py-3.5">
      <div className="col-span-5 min-w-0 pl-7 sm:pl-8">
        <span className="text-sm font-bold text-foreground">Entra ID Tier</span>
      </div>
      <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">{cell(fromTier)}</div>
      <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">{cell(toTier)}</div>
      <div className="col-span-3 flex min-w-0 flex-col items-end justify-start text-right">
        <DifferenceLabel status={tierDiff} label={tierDiffPres.label} />
      </div>
    </div>
  );
}

/** Feature IDs that act as plan-tier labels (e.g. Exchange Online Plan 1/2). */
const PLAN_TIER_FEATURE_IDS = new Set([
  "exchange-plan",
  "sharepoint-service-plan",
  "defender-endpoint-plan",
  "defender-office-plan",
]);

function PlanTierRow({
  diff,
  fromPlan,
  toPlan,
  rowCueByFeatureAndStatus,
  buyBack,
  onOpenDrawer,
}: {
  diff: FeatureDiff;
  fromPlan: Plan;
  toPlan: Plan;
  rowCueByFeatureAndStatus?: Record<string, RowCue>;
  buyBack?: FeatureBuyBack;
  onOpenDrawer: (state: DrawerState) => void;
}) {
  const { fromFeature, toFeature } = resolveFeatureEnds(diff);
  const fromLabel = fromFeature?.limits?.plan ?? null;
  const toLabel = toFeature?.limits?.plan ?? null;
  const pres = getDifferencePresentation(diff.status);
  const impact = getRowImpactPresentation(
    diff.status,
    resolveRowCueForDiff(diff, rowCueByFeatureAndStatus),
  );
  const cell = (label: string | null) => (
    <span className="text-center text-xs font-medium text-foreground">{label ?? "—"}</span>
  );

  return (
    <div className="grid grid-cols-12 gap-4 border-b border-border bg-surface px-4 py-3 sm:px-5 sm:py-3.5">
      <div className="col-span-5 min-w-0 pl-7 sm:pl-8">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-bold text-foreground">{diff.feature.name}</span>
          {buyBack ? (
            <>
              <RestoredWithAddOnMarker buyBack={buyBack} />
              <RowImpactCallout
                  impact={impact}
                  onOpenDrawer={
                    impact.kind
                      ? () => onOpenDrawer({
                          featureName: diff.feature.name,
                          fromPlanName: fromPlan.name,
                          toPlanName: toPlan.name,
                          impact,
                          buyBack,
                        })
                      : null
                  }
                />
            </>
          ) : null}
        </div>
      </div>
      <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">{cell(fromLabel)}</div>
      <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">{cell(toLabel)}</div>
      <div className="col-span-3 flex min-w-0 flex-col items-end justify-start text-right">
        <DifferenceLabel status={diff.status} label={pres.label} />
      </div>
    </div>
  );
}

function SubRowInclusionIcon({ kind }: { kind: InclusionBadgeKind }) {
  if (kind === "included" || kind === "entra-plan1" || kind === "included-limited") {
    return (
      <svg
        className="h-4 w-4 shrink-0 text-green-400"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M3 8l3 3 7-7" />
      </svg>
    );
  }
  if (kind === "not-included") {
    return (
      <span className="text-base font-medium leading-none text-muted-foreground" aria-hidden>
        —
      </span>
    );
  }
  if (kind === "partial" || kind === "reduced") {
    return (
      <span
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-warning"
        aria-hidden
      >
        <svg
          className="h-2.5 w-2.5 text-ink-on-warning"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 6l3 3 5-6" />
        </svg>
      </span>
    );
  }
  return (
    <span className="text-sm font-bold leading-none text-accent-text" aria-hidden>
      +
    </span>
  );
}

function InclusionIconCell({ kind }: { kind: InclusionBadgeKind }) {
  const label = subRowInclusionAriaLabel(kind);
  return (
    <div
      className="flex min-h-5 items-center justify-center"
      role="img"
      aria-label={label}
    >
      <SubRowInclusionIcon kind={kind} />
    </div>
  );
}

function CategoryInclusionPill({ kind }: { kind: InclusionBadgeKind }) {
  const badge = categoryHeaderInclusionPresentation(kind);
  const hover = categoryInclusionHoverCopy(kind);
  const pill = (
    <span
      className={cn(TEXT_TILE_CLASS, badge.className)}
    >
      {badge.label}
    </span>
  );
  if (!hover) return pill;
  return <InclusionHoverTooltip label={hover}>{pill}</InclusionHoverTooltip>;
}

function SubRowPlanCell({
  feature,
  status,
  column,
}: {
  feature: Feature | undefined;
  status: DiffStatus;
  column: "from" | "to";
}) {
  const limits = formatLimitValues(feature);
  const kind = subRowKindForComparisonColumn(feature, { status, column });
  if (kind === "read-only") {
    return (
      <span className="text-center text-xs font-medium text-muted-foreground">
        Read-only
      </span>
    );
  }
  if (limits.length > 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 text-center text-xs leading-snug text-muted-foreground">
        {limits.map((v) => (
          <span key={v}>{v}</span>
        ))}
      </div>
    );
  }
  if (kind === "reduced") {
    const badge = inclusionBadgePresentation(kind);
    return (
      <span
        className={cn(
          TEXT_TILE_CLASS,
          badge.className,
        )}
      >
        {badge.label}
      </span>
    );
  }
  if (kind === "addon") {
    const addon = inclusionBadgePresentation("addon");
    return (
      <span
        className={cn(
          TEXT_TILE_CLASS,
          addon.className,
        )}
      >
        {addon.label}
      </span>
    );
  }
  return <InclusionIconCell kind={kind} />;
}

function SubRowMergedAccessPublisherCell({ plan }: { plan: Plan }) {
  const fa = plan.features.find((f) => f.id === "office-access");
  const fp = plan.features.find((f) => f.id === "office-publisher");
  const limits = [...formatLimitValues(fa), ...formatLimitValues(fp)];
  if (limits.length > 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 text-center text-xs leading-snug text-muted-foreground">
        {limits.map((v) => (
          <span key={v}>{v}</span>
        ))}
      </div>
    );
  }
  const kind = mergeSubRowInclusionKinds(summarizeFeatureInclusionForSubRow(fa), summarizeFeatureInclusionForSubRow(fp));
  return <InclusionIconCell kind={kind} />;
}

function FilterGroup({
  label,
  children,
  emptyMessage,
  isDisabled = false,
}: {
  label: string;
  children: ReactNode;
  emptyMessage?: string;
  isDisabled?: boolean;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </h3>
      {isDisabled ? (
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
          {children}
        </div>
      )}
    </section>
  );
}

function FilterToggle({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-[6px] border px-3 py-1.5 text-sm transition",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page",
        pressed
          ? "border-accent bg-accent/10 text-foreground"
          : "border-border bg-page text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

const riskDots: readonly { profile: RiskProfile; label: string }[] = [
  { profile: "breaking", label: "Breaking" },
  { profile: "downgrade", label: "Downgrade" },
  { profile: "addition", label: "Addition" },
  { profile: "limitsDiffer", label: "Limits differ" },
  { profile: "noChange", label: "No change" },
];

const impactTypeOrder = ["user", "admin", "compliance", "mixed"] as const;
const severityOrder = ["critical", "high", "medium", "low"] as const;

function diffsVisibleUnderRiskFilter(
  categoryId: string,
  diffs: FeatureDiff[],
  fromPlan: Plan,
  toPlan: Plan,
  tiers: Tier[],
  filters: ComparisonTableFilterState,
  rowCueByFeatureAndStatus?: Record<string, RowCue>,
): FeatureDiff[] {
  const displayDiffs = mergeProductivityDisplayDiffs(categoryId, diffs);
  const capabilityDiffs = filterVisibleCapabilityDiffs(
    displayDiffs,
    fromPlan,
    toPlan,
    tiers,
  );
  return filterDiffsByRiskProfiles(capabilityDiffs, filters, rowCueByFeatureAndStatus);
}

export function FeatureComparisonTable({
  fromPlan,
  toPlan,
  tiers,
  diffs,
  categories,
  rowCueByFeatureAndStatus,
  buyBackRows,
  addOns,
}: {
  fromPlan: Plan;
  toPlan: Plan;
  tiers: Tier[];
  diffs: FeatureDiff[];
  categories: Category[];
  /** From `buildRowCueLookup` on the server — keys are `featureId|diffStatus` */
  rowCueByFeatureAndStatus?: Record<string, RowCue>;
  buyBackRows?: Record<string, FeatureBuyBack>;
  addOns?: FrontlineAddOn[];
}) {
  const groups = useMemo(
    () => groupDiffsByCategory(diffs, categories),
    [diffs, categories],
  );

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [drawerState, setDrawerState] = useState<DrawerState | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<ComparisonTableFilterState>(
    createEmptyComparisonTableFilterState,
  );
  const filterPanelId = useId();

  const toggleRiskProfile = useCallback((profile: RiskProfile) => {
    setFilters((prev) => ({
      ...prev,
      riskProfiles: {
        ...prev.riskProfiles,
        [profile]: !prev.riskProfiles[profile],
      },
    }));
  }, []);

  const toggleCategory = useCallback((categoryId: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [categoryId]: !prev.categories[categoryId],
      },
    }));
  }, []);

  const toggleImpactType = useCallback((impactType: keyof typeof IMPACT_TYPE_LABELS) => {
    setFilters((prev) => ({
      ...prev,
      impactTypes: {
        ...prev.impactTypes,
        [impactType]: !prev.impactTypes[impactType],
      },
    }));
  }, []);

  const toggleSeverity = useCallback((severity: keyof typeof IMPACT_SEVERITY_LABELS) => {
    setFilters((prev) => ({
      ...prev,
      severities: {
        ...prev.severities,
        [severity]: !prev.severities[severity],
      },
    }));
  }, []);

  const expandAll = useCallback(() => {
    const next: Record<string, boolean> = {};
    for (const g of groups) {
      if (g.diffs.length > 0) next[g.category.id] = true;
    }
    setExpanded(next);
  }, [groups]);

  const collapseAll = useCallback(() => {
    const next: Record<string, boolean> = {};
    for (const g of groups) {
      if (g.diffs.length > 0) next[g.category.id] = false;
    }
    setExpanded(next);
  }, [groups]);

  const fromShort = shortPlanName(fromPlan);
  const toShort = shortPlanName(toPlan);

  const transitionDiffs = useMemo(
    () =>
      groups.flatMap((group) =>
        diffsVisibleUnderRiskFilter(
          group.category.id,
          group.diffs,
          fromPlan,
          toPlan,
          tiers,
          createEmptyComparisonTableFilterState(),
          rowCueByFeatureAndStatus,
        ),
      ),
    [groups, fromPlan, toPlan, tiers, rowCueByFeatureAndStatus],
  );

  const availableCategories = useMemo(
    () =>
      categories.filter((category) =>
        transitionDiffs.some((diff) => diff.feature.category === category.id),
      ),
    [categories, transitionDiffs],
  );

  const availableImpactTypes = useMemo(
    () =>
      impactTypeOrder.filter((impactType) =>
        transitionDiffs.some((diff) => {
          const impact = getRowImpactPresentation(
            diff.status,
            resolveRowCueForDiff(diff, rowCueByFeatureAndStatus),
          );
          return impact.impactType === impactType;
        }),
      ),
    [transitionDiffs, rowCueByFeatureAndStatus],
  );

  const availableSeverities = useMemo(
    () =>
      severityOrder.filter((severity) =>
        transitionDiffs.some((diff) => {
          const impact = getRowImpactPresentation(
            diff.status,
            resolveRowCueForDiff(diff, rowCueByFeatureAndStatus),
          );
          return impact.severity === severity;
        }),
      ),
    [transitionDiffs, rowCueByFeatureAndStatus],
  );

  const effectiveFilters = useMemo(() => {
    const next = createEmptyComparisonTableFilterState();
    next.riskProfiles = { ...filters.riskProfiles };
    next.categories = Object.fromEntries(
      availableCategories
        .filter((category) => filters.categories[category.id] === true)
        .map((category) => [category.id, true]),
    );
    next.impactTypes = Object.fromEntries(
      availableImpactTypes
        .filter((impactType) => filters.impactTypes[impactType] === true)
        .map((impactType) => [impactType, true]),
    ) as ComparisonTableFilterState["impactTypes"];
    next.severities = Object.fromEntries(
      availableSeverities
        .filter((severity) => filters.severities[severity] === true)
        .map((severity) => [severity, true]),
    ) as ComparisonTableFilterState["severities"];
    return next;
  }, [filters, availableCategories, availableImpactTypes, availableSeverities]);

  const activeFilterCount = countActiveComparisonTableFilters(effectiveFilters);

  const visibleGroups = useMemo(() => {
    return groups.filter((g) =>
      diffsVisibleUnderRiskFilter(
        g.category.id,
        g.diffs,
        fromPlan,
        toPlan,
        tiers,
        effectiveFilters,
        rowCueByFeatureAndStatus,
      ).length > 0,
    );
  }, [groups, fromPlan, toPlan, tiers, effectiveFilters, rowCueByFeatureAndStatus]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls={filterPanelId}
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition hover:bg-page",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page",
              )}
            >
              <span>Filter rows</span>
              <span className="rounded-[4px] bg-page px-2 py-0.5 text-xs text-muted-foreground">
                {activeFilterCount === 0 ? "All rows" : `${activeFilterCount} active`}
              </span>
            </button>
            {addOns && addOns.length > 0 ? <AddOnSwitches addOns={addOns} /> : null}
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={() => setFilters(createEmptyComparisonTableFilterState())}
                className={cn(
                  "text-sm font-medium text-accent-text hover:underline",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page",
                )}
              >
                Clear filters
              </button>
            ) : null}
          </div>
          {filtersOpen ? (
            <div
              id={filterPanelId}
              className="rounded-xl border border-border bg-surface p-4"
            >
              <div className="grid gap-4 xl:grid-cols-2">
                <FilterGroup label="Difference">
                  {riskDots.map((risk) => (
                    <FilterToggle
                      key={risk.profile}
                      pressed={effectiveFilters.riskProfiles[risk.profile]}
                      onClick={() => toggleRiskProfile(risk.profile)}
                    >
                      <StatusGlyph profile={risk.profile} />
                      {risk.label}
                    </FilterToggle>
                  ))}
                </FilterGroup>
                <FilterGroup label="Technology family">
                  {availableCategories.map((category) => (
                    <FilterToggle
                      key={category.id}
                      pressed={effectiveFilters.categories[category.id] === true}
                      onClick={() => toggleCategory(category.id)}
                    >
                      {category.name}
                    </FilterToggle>
                  ))}
                </FilterGroup>
                <FilterGroup
                  label="Impact"
                  emptyMessage="No impact data for this transition"
                  isDisabled={availableImpactTypes.length === 0}
                >
                  {availableImpactTypes.map((impactType) => (
                    <FilterToggle
                      key={impactType}
                      pressed={effectiveFilters.impactTypes[impactType] === true}
                      onClick={() => toggleImpactType(impactType)}
                    >
                      {IMPACT_TYPE_LABELS[impactType]}
                    </FilterToggle>
                  ))}
                </FilterGroup>
                <FilterGroup
                  label="Severity"
                  emptyMessage="No impact data for this transition"
                  isDisabled={availableSeverities.length === 0}
                >
                  {availableSeverities.map((severity) => (
                    <FilterToggle
                      key={severity}
                      pressed={effectiveFilters.severities[severity] === true}
                      onClick={() => toggleSeverity(severity)}
                    >
                      {IMPACT_SEVERITY_LABELS[severity]}
                    </FilterToggle>
                  ))}
                </FilterGroup>
              </div>
            </div>
          ) : null}
        </div>
        <div className="flex gap-2 text-sm font-medium text-accent-text">
          <button type="button" className="hover:underline" onClick={expandAll}>
            Expand all
          </button>
          <span className="text-border">|</span>
          <button type="button" className="hover:underline" onClick={collapseAll}>
            Collapse all
          </button>
        </div>
      </div>

      <ComparisonTableStickyFrame
        header={
          <div className="grid grid-cols-12 gap-4 border-b border-border bg-surface px-4 py-3 text-xs font-medium text-muted-foreground sm:px-5 sm:py-3.5">
            <div className="col-span-5 min-w-0 text-[13px] font-semibold text-foreground">
              Service
            </div>
            <div className="col-span-2 min-w-0 text-center text-[13px] font-semibold text-foreground">
              {fromShort}
            </div>
            <div className="col-span-2 min-w-0 text-center text-[13px] font-semibold text-foreground">
              {toShort}
            </div>
            <div className="col-span-3 min-w-0 text-right text-[13px] font-semibold text-foreground">
              Difference
            </div>
          </div>
        }
      >
        {visibleGroups.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">
            No features match the selected filters.
          </p>
        ) : (
          visibleGroups.map((g) => (
            <CategoryBlock
              key={g.category.id}
              category={g.category}
              fromPlan={fromPlan}
              toPlan={toPlan}
              tiers={tiers}
              diffs={g.diffs}
              expanded={expanded[g.category.id] === true}
              onToggle={() => {
                if (g.diffs.length === 0) return;
                setExpanded((prev) => {
                  const isOpen = prev[g.category.id] === true;
                  return { ...prev, [g.category.id]: !isOpen };
                });
              }}
              filters={effectiveFilters}
              rowCueByFeatureAndStatus={rowCueByFeatureAndStatus}
              buyBackRows={buyBackRows}
              onOpenDrawer={setDrawerState}
            />
          ))
        )}
      </ComparisonTableStickyFrame>

      <ReportIssueFeaturePublisher
        featureName={drawerState?.featureName ?? null}
      />
      <ImpactDrawer state={drawerState} onClose={() => setDrawerState(null)} />
    </div>
  );
}

function CategoryBlock({
  category,
  fromPlan,
  toPlan,
  tiers,
  diffs,
  expanded,
  onToggle,
  filters,
  rowCueByFeatureAndStatus,
  buyBackRows,
  onOpenDrawer,
}: {
  category: Category;
  fromPlan: Plan;
  toPlan: Plan;
  tiers: Tier[];
  diffs: FeatureDiff[];
  expanded: boolean;
  onToggle: () => void;
  filters: ComparisonTableFilterState;
  rowCueByFeatureAndStatus?: Record<string, RowCue>;
  buyBackRows?: Record<string, FeatureBuyBack>;
  onOpenDrawer: (state: DrawerState) => void;
}) {
  const comparisonAddOns = useComparisonAddOns();
  const enabledAddOnIds = comparisonAddOns?.enabledAddOnIds ?? [];
  const visibleDiffs = useMemo(
    () =>
      diffsVisibleUnderRiskFilter(
        category.id,
        diffs,
        fromPlan,
        toPlan,
        tiers,
        filters,
        rowCueByFeatureAndStatus,
      ),
    [category.id, diffs, fromPlan, toPlan, tiers, filters, rowCueByFeatureAndStatus],
  );
  const hasDetails = visibleDiffs.length > 0;
  const categoryDiffStatus = rollupCategoryDiffStatus(visibleDiffs);
  const diffPres = getDifferencePresentation(categoryDiffStatus);
  const identity = categoryIdentity(category.id);
  const fromKind = summarizeCategoryInclusionForMigrationColumn(
    fromPlan, toPlan, category.id, fromPlan, toPlan, visibleDiffs, tiers,
  );
  const toKind = summarizeCategoryInclusionForMigrationColumn(
    toPlan, fromPlan, category.id, fromPlan, toPlan, visibleDiffs, tiers,
  );
  const restorationMarks = ADD_ON_ORDER.flatMap((addOnId) => {
    const restored = visibleDiffs.flatMap((diff) => {
      const row = enabledBuyBackRow(buyBackRows?.[diff.feature.id], enabledAddOnIds);
      return row?.addOn?.id === addOnId ? [diff.feature.name] : [];
    });
    if (restored.length === 0) return [];
    const identity = ADD_ON_LINES[addOnId];
    const addOnName =
      visibleDiffs
        .map((diff) => enabledBuyBackRow(buyBackRows?.[diff.feature.id], enabledAddOnIds)?.addOn)
        .find((addOn) => addOn?.id === addOnId)?.label ?? addOnId;
    return [{ ...identity, addOnName, restored }];
  });

  return (
    <div className="border-b border-border">
      <div
        role={hasDetails ? "button" : undefined}
        tabIndex={hasDetails ? 0 : undefined}
        onClick={hasDetails ? onToggle : undefined}
        onKeyDown={
          hasDetails
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle();
                }
              }
            : undefined
        }
        aria-expanded={hasDetails ? expanded : undefined}
        className={cn(
          "relative grid w-full grid-cols-12 gap-4 px-4 py-3 text-left sm:px-5 sm:py-3.5",
          hasDetails && "cursor-pointer hover:bg-page",
        )}
      >
        {identity ? (
          <span
            className={cn("absolute inset-y-0 left-0 w-1", LINE_CLASSES[identity.line].fill)}
            aria-hidden
          />
        ) : null}
        <div className="col-span-5 flex min-w-0 items-start gap-2">
          {hasDetails ? (
            <span
              className={cn(
                "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center text-sm font-semibold text-muted-foreground transition",
                expanded ? "rotate-90" : "rotate-0",
              )}
              aria-hidden
            >
              ›
            </span>
          ) : (
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0" aria-hidden />
          )}
          {identity ? (
            <span aria-hidden>
              <RouteBullet
                line={identity.line}
                letter={identity.letter}
                size="sm"
                label={category.name}
              />
            </span>
          ) : null}
          <span className="min-w-0">
            <span className="text-sm font-bold text-foreground">{category.name}</span>
            {category.subtitle ? (
              <div className="mt-0.5 text-xs leading-snug text-muted-foreground">{category.subtitle}</div>
            ) : null}
            {restorationMarks.length > 0 ? (
              <div className="mt-1 flex items-center gap-1">
                {restorationMarks.map((mark) => (
                  <InclusionHoverTooltip
                    key={mark.letter}
                    label={`${mark.addOnName}: ${mark.restored.join(", ")}`}
                  >
                    <RouteBullet
                      line={mark.line}
                      letter={mark.letter}
                      size="xs"
                      label={mark.addOnName}
                    />
                  </InclusionHoverTooltip>
                ))}
              </div>
            ) : null}
          </span>
        </div>
        <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">
          <CategoryInclusionPill kind={fromKind} />
        </div>
        <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">
          <CategoryInclusionPill kind={toKind} />
        </div>
        <div className="col-span-3 flex min-w-0 items-center justify-end text-right">
          <DifferenceLabel status={categoryDiffStatus} label={diffPres.label} />
        </div>
      </div>
      {expanded && hasDetails ? (
        <div className="border-t border-border">
          {category.id === "identity" ? (
            <IdentityEntraTierRow fromPlan={fromPlan} toPlan={toPlan} />
          ) : null}
          {category.id === "identity" &&
          (fromPlan.id === "business-premium" || toPlan.id === "business-premium") ? (
            <div
              className="mx-4 mt-3 rounded-lg border border-emerald-500/40 bg-emerald-950/25 px-4 py-3 text-xs leading-snug text-foreground sm:mx-5"
              role="note"
            >
              <p className="font-semibold text-emerald-200">
                <PlanTransitionLabel
                  from="Entra ID Free"
                  to="Microsoft Entra ID Plan 1"
                  chevronClassName="mx-1.5 inline-block h-[0.85em] w-[0.85em] shrink-0 align-[-0.1em] text-emerald-200/80"
                />
              </p>
              <p className="mt-2 text-muted-foreground">
                Business Premium is the minimum Business plan for Conditional Access. Without it (Basic /
                Standard), MFA is all-or-nothing at the tenant level or per-user — there is no policy-based
                access control. Organizations with hybrid AD environments that need SSPR with writeback
                require Premium or above.
              </p>
              <p className="mt-2 text-muted-foreground">
                <span className="font-medium text-foreground">Conditional Access</span> is the main unlock
                for zero-trust posture and device compliance enforcement with Intune.
              </p>
            </div>
          ) : null}
          {visibleDiffs
            .filter((d) => PLAN_TIER_FEATURE_IDS.has(d.feature.id))
            .map((d) => (
              <PlanTierRow
                key={`${d.feature.id}-${d.status}`}
                diff={d}
                fromPlan={fromPlan}
                toPlan={toPlan}
                rowCueByFeatureAndStatus={rowCueByFeatureAndStatus}
                buyBack={buyBackRows?.[d.feature.id]}
                onOpenDrawer={onOpenDrawer}
              />
            ))}
          {visibleDiffs
            .filter((d) => !PLAN_TIER_FEATURE_IDS.has(d.feature.id))
            .map((d) => (
              <FeatureRow
                key={`${d.feature.id}-${d.status}`}
                diff={d}
                fromPlan={fromPlan}
                toPlan={toPlan}
                rowCueByFeatureAndStatus={rowCueByFeatureAndStatus}
                buyBack={buyBackRows?.[d.feature.id]}
                onOpenDrawer={onOpenDrawer}
              />
            ))}
        </div>
      ) : null}
    </div>
  );
}

function FeatureRow({
  diff,
  fromPlan,
  toPlan,
  rowCueByFeatureAndStatus,
  buyBack,
  onOpenDrawer,
}: {
  diff: FeatureDiff;
  fromPlan: Plan;
  toPlan: Plan;
  rowCueByFeatureAndStatus?: Record<string, RowCue>;
  buyBack?: FeatureBuyBack;
  onOpenDrawer: (state: DrawerState) => void;
}) {
  const { fromFeature, toFeature } = resolveFeatureEnds(diff);
  const isMergedAccessPublisher = diff.feature.id === OFFICE_ACCESS_PUBLISHER_MERGED_ID;
  const pres = getDifferencePresentation(diff.status);

  const rowCue = resolveRowCueForDiff(diff, rowCueByFeatureAndStatus);
  const impact = getRowImpactPresentation(diff.status, rowCue);

  return (
    <div className="grid grid-cols-12 gap-4 border-b border-border bg-surface px-4 py-3 last:border-b-0 sm:px-5 sm:py-3.5">
      <div className="col-span-5 min-w-0 pl-7 sm:pl-8">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-bold text-foreground">{diff.feature.name}</span>
          {buyBack ? <RestoredWithAddOnMarker buyBack={buyBack} /> : null}
          <RowImpactCallout
              impact={impact}
              onOpenDrawer={
                impact.kind
                  ? () => onOpenDrawer({
                      featureName: diff.feature.name,
                      fromPlanName: fromPlan.name,
                      toPlanName: toPlan.name,
                      impact,
                      buyBack,
                    })
                  : null
              }
          />
        </div>
      </div>
      <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">
        {isMergedAccessPublisher ? (
          <SubRowMergedAccessPublisherCell plan={fromPlan} />
        ) : (
          <SubRowPlanCell feature={fromFeature} status={diff.status} column="from" />
        )}
      </div>
      <div className="col-span-2 flex min-w-0 items-start justify-center pt-0.5">
        {isMergedAccessPublisher ? (
          <SubRowMergedAccessPublisherCell plan={toPlan} />
        ) : (
          <SubRowPlanCell feature={toFeature} status={diff.status} column="to" />
        )}
      </div>
      <div className="col-span-3 flex min-w-0 flex-col items-end justify-start text-right">
        <DifferenceLabel status={diff.status} label={pres.label} />
      </div>
    </div>
  );
}

function RestoredWithAddOnMarker({ buyBack }: { buyBack: FeatureBuyBack }) {
  const comparisonAddOns = useComparisonAddOns();
  const addOn = buyBack.addOn;
  if (!addOn || !comparisonAddOns?.enabledAddOnIds.includes(addOn.id)) {
    return null;
  }
  if (
    buyBack.state !== "restored-exact" &&
    buyBack.state !== "restored-above"
  ) {
    return null;
  }
  const identity = Object.hasOwn(ADD_ON_LINES, addOn.id)
    ? ADD_ON_LINES[addOn.id as keyof typeof ADD_ON_LINES]
    : undefined;

  return (
    <span className="inline-flex items-center gap-1">
      {identity ? (
        <RouteBullet
          line={identity.line}
          letter={identity.letter}
          size="xs"
          label={addOn.label}
        />
      ) : null}
      <span className="text-[11px] font-medium text-foreground">
        Restored with {addOn.label}
      </span>
    </span>
  );
}

function RowImpactCallout({
  impact,
  onOpenDrawer,
}: {
  impact: ReturnType<typeof getRowImpactPresentation>;
  onOpenDrawer: (() => void) | null;
}) {
  if (!impact.message) return null;

  const hasDetail = !!(
    impact.userFacingNote || impact.adminFacingNote || impact.complianceFacingNote
  );
  const textColor =
    impact.kind === "breaking"
      ? riskProfileTextClass("breaking")
      : riskProfileTextClass("downgrade");

  const calloutContent = (
    <div className={cn("text-xs font-medium leading-snug", textColor)} role="note">
      {hasDetail && onOpenDrawer ? (
        <button
          type="button"
          onClick={onOpenDrawer}
          className={cn("underline-offset-2 hover:underline", textColor)}
        >
          See impact
        </button>
      ) : impact.linkToDisclaimer ? (
        <a
          href="#licensing-disclaimer"
          className={cn("underline-offset-2 hover:underline", textColor)}
        >
          See impact
          <span className="sr-only">(jump to licensing disclaimer)</span>
        </a>
      ) : (
        <span>See impact</span>
      )}
    </div>
  );

  return (
    <ImpactTooltip impact={impact} onOpenDrawer={onOpenDrawer} placement="left">
      {calloutContent}
    </ImpactTooltip>
  );
}
