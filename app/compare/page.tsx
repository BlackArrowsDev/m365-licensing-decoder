import type { Metadata } from "next";
import { MigrationComparisonPage } from "@/components/migration/MigrationComparisonPage";
import { APP_DISPLAY_NAME } from "@/lib/appBrand";
import { shortPlanName } from "@/lib/migrationPresentation";
import { formatPlanTransitionLabel } from "@/lib/planTransitionLabel";
import { loadPlan } from "@/lib/plans";
import { DEFAULT_MIGRATION_FROM_ID, DEFAULT_MIGRATION_TO_ID } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const fromPlan = loadPlan(DEFAULT_MIGRATION_FROM_ID);
  const toPlan = loadPlan(DEFAULT_MIGRATION_TO_ID);
  if (!fromPlan || !toPlan) {
    return { title: `Compare | ${APP_DISPLAY_NAME}` };
  }
  return {
    title: `${formatPlanTransitionLabel(shortPlanName(fromPlan), shortPlanName(toPlan))} | Compare`,
    description: `Compare ${fromPlan.name} with ${toPlan.name} for Microsoft 365 migration.`,
  };
}

export default async function ComparePage() {
  return (
    <MigrationComparisonPage
      fromId={DEFAULT_MIGRATION_FROM_ID}
      toId={DEFAULT_MIGRATION_TO_ID}
    />
  );
}
