import type { Metadata } from "next";
import { MigrationComparisonPage } from "@/components/migration/MigrationComparisonPage";
import { shortPlanName } from "@/lib/migrationPresentation";
import { formatPlanTransitionLabel } from "@/lib/planTransitionLabel";
import { loadAllPlans, loadPlan } from "@/lib/plans";

export async function generateStaticParams() {
  const plans = loadAllPlans();
  const params: { from: string; to: string }[] = [];
  for (const f of plans) {
    for (const t of plans) {
      params.push({ from: f.id, to: t.id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ from: string; to: string }>;
}): Promise<Metadata> {
  const { from, to } = await params;
  const fromPlan = loadPlan(from);
  const toPlan = loadPlan(to);
  if (!fromPlan || !toPlan) {
    return { title: "Migration comparison" };
  }
  return {
    title: `${formatPlanTransitionLabel(shortPlanName(fromPlan), shortPlanName(toPlan))} | Microsoft 365`,
    description: `Compare ${fromPlan.name} with ${toPlan.name} for Microsoft 365 migration.`,
  };
}

export default async function MigratePage({
  params,
}: {
  params: Promise<{ from: string; to: string }>;
}) {
  const { from, to } = await params;
  return <MigrationComparisonPage fromId={from} toId={to} />;
}
