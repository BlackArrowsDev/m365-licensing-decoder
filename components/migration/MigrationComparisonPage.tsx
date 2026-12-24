import { notFound } from "next/navigation";
import { LicensingAppShell } from "@/components/LicensingAppShell";
import { SkipToContentLink } from "@/components/SkipToContentLink";
import { FeatureComparisonTable } from "@/components/migration/FeatureComparisonTable";
import { ComparisonAddOnProvider } from "@/components/migration/ComparisonAddOnContext";
import { LicensingResearchEditorial } from "@/components/migration/LicensingResearchEditorial";
import { MigrationFooter } from "@/components/migration/MigrationFooter";
import { MigrationRouteAnnouncer } from "@/components/migration/MigrationRouteAnnouncer";
import { PlanComparisonControls } from "@/components/migration/PlanComparisonControls";
import { AddOnAwareRiskCard } from "@/components/migration/AddOnAwareRiskCard";
import { SamePlanComparisonPrompt } from "@/components/migration/SamePlanComparisonPrompt";
import { computeDiff } from "@/lib/diff";
import { buildFrontlineBuyBackTransition } from "@/lib/frontlineBuyBack";
import { shortPlanName } from "@/lib/migrationPresentation";
import { sortPlansForComparison } from "@/lib/planOrdering";
import {
  formatCatalogLastUpdated,
  loadAllPlans,
  loadCatalogManifest,
  loadCategories,
  loadFamilies,
  loadFrontlineAddOnCatalog,
  loadPlan,
  loadTiers,
} from "@/lib/plans";
import {
  applyLicensingDiffAdjustments,
  buildRowCueLookup,
} from "@/lib/transitionAdvisoryConfig";
import {
  getResearchCallouts,
  getTransitionGoodFor,
  riskOverlayForTransition,
} from "@/lib/transitionResearch";

export async function MigrationComparisonPage({
  fromId,
  toId,
}: {
  fromId: string;
  toId: string;
}) {
  const fromPlan = loadPlan(fromId);
  const toPlan = loadPlan(toId);
  if (!fromPlan || !toPlan) {
    notFound();
  }

  const isSamePlan = fromPlan.id === toPlan.id;
  const tiers = loadTiers();
  const categories = loadCategories();
  const plans = sortPlansForComparison(loadAllPlans(), loadFamilies());
  const lastUpdated = formatCatalogLastUpdated(
    loadCatalogManifest().lastUpdated,
  );
  const routeAnnouncerMessage = isSamePlan
    ? `Same plan selected for ${shortPlanName(fromPlan)}. Choose a different compare-to plan.`
    : `Comparing ${shortPlanName(fromPlan)} to ${shortPlanName(toPlan)}.`;

  if (isSamePlan) {
    return (
      <LicensingAppShell activeNav="compare">
        <SkipToContentLink href="#comparison-start">
          Skip to plan comparison
        </SkipToContentLink>
        <MigrationRouteAnnouncer message={routeAnnouncerMessage} />
        <SamePlanComparisonPrompt />
        <div id="comparison-start" tabIndex={-1} className="outline-none">
          <PlanComparisonControls plans={plans} fromPlan={fromPlan} toPlan={toPlan} />
        </div>
        <MigrationFooter lastUpdated={lastUpdated} />
      </LicensingAppShell>
    );
  }

  // Build a universal feature map (first definition wins) so computeDiff can
  // add phantom "not-included" rows for features absent from both compared plans.
  const universalFeatures = new Map<string, import("@/lib/types").Feature>();
  for (const plan of plans) {
    for (const feature of plan.features) {
      if (!universalFeatures.has(feature.id)) {
        universalFeatures.set(feature.id, feature);
      }
    }
  }

  const rawDiff = computeDiff(fromPlan, toPlan, tiers, universalFeatures);
  // Licensing overrides (e.g. teams-audio-conferencing Basic→Standard) run here so
  // FeatureComparisonTable receives the final statuses for Difference column + category rollup.
  const diff = {
    ...rawDiff,
    features: applyLicensingDiffAdjustments(
      fromPlan.id,
      toPlan.id,
      rawDiff.features,
    ),
  };
  const buyBack = buildFrontlineBuyBackTransition({
    fromPlan,
    toPlan,
    e5Plan: loadPlan("e5")!,
    diffs: diff.features,
    catalog: loadFrontlineAddOnCatalog(),
  });
  const researchCallouts = getResearchCallouts(fromPlan.id, toPlan.id);
  const goodFor = getTransitionGoodFor(fromPlan.id, toPlan.id);
  const hasCriticalResearch = researchCallouts.some((c) => c.severity === "critical");
  const rowCueByFeatureAndStatus = buildRowCueLookup(fromPlan.id, toPlan.id);

  return (
    <LicensingAppShell activeNav="compare">
        <SkipToContentLink href="#comparison-start">
          Skip to plan comparison
        </SkipToContentLink>
        <MigrationRouteAnnouncer message={routeAnnouncerMessage} />

        <ComparisonAddOnProvider key={`${fromId}-${toId}`}>
          <div id="comparison-start" tabIndex={-1} className="outline-none">
            <PlanComparisonControls
              plans={plans}
              fromPlan={fromPlan}
              toPlan={toPlan}
              buyBack={buyBack}
            />
          </div>

          {/* Page order: research editorial → risk tongue → comparison table */}
          <LicensingResearchEditorial callouts={researchCallouts} goodFor={goodFor} />

          <AddOnAwareRiskCard
            diff={diff}
            hasCriticalResearch={hasCriticalResearch}
            riskOverlay={riskOverlayForTransition(fromPlan.id, toPlan.id)}
          />

          <FeatureComparisonTable
            fromPlan={fromPlan}
            toPlan={toPlan}
            tiers={tiers}
            diffs={diff.features}
            categories={categories}
            rowCueByFeatureAndStatus={rowCueByFeatureAndStatus}
            buyBackRows={buyBack?.rows}
            addOns={buyBack?.countedAddOns}
          />
        </ComparisonAddOnProvider>

        <MigrationFooter lastUpdated={lastUpdated} />
    </LicensingAppShell>
  );
}
