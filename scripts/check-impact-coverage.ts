/**
 * Impact Coverage Report
 * ──────────────────────────────────────────────────────────────────────────
 * For every plan pair and every feature that is lost or downgraded in that
 * pair, reports whether impact text exists in data/feature-impacts.yaml.
 *
 * Run: npx tsx scripts/check-impact-coverage.ts
 * Or via Makefile: make check-impact
 *
 * Exit codes:
 *   0 — all features have impact documentation
 *   1 — one or more features are missing documentation
 * ──────────────────────────────────────────────────────────────────────────
 */

import fs from "fs";
import path from "path";
import { parse } from "yaml";

// ── Types ─────────────────────────────────────────────────────────────────

interface Feature {
  id: string;
  name: string;
  tier: string;
}

interface Plan {
  id: string;
  name: string;
  features: Feature[];
}

interface FeatureImpactEntry {
  severity?: string;
  impactType?: string;
  userFacingNote?: string;
  adminFacingNote?: string;
  complianceFacingNote?: string;
}

interface FeatureImpact {
  "when-lost"?: FeatureImpactEntry;
  "when-downgraded"?: FeatureImpactEntry;
}

interface FeatureImpactsYaml {
  version: number;
  features: Record<string, FeatureImpact>;
}

// ── Tier ordering — higher index = more capable ───────────────────────────

const TIER_RANK: Record<string, number> = {
  "not-included": 0,
  "read-only": 0.5,
  "kiosk": 1,
  "plan1": 2,
  "plan2": 3,
  "e5": 4,
  // Aliases used in plan YAML files
  "included": 2,
  "included-limited": 1,
  "addon": 1,
  "partial": 1,
  "entra-plan1": 2,
};

function tierRank(tier: string): number {
  return TIER_RANK[tier] ?? 2; // default mid-rank if unknown
}

type DiffStatus = "lost" | "downgraded" | "gained" | "upgraded" | "unchanged";

function computeStatus(fromTier: string, toTier: string): DiffStatus {
  if (toTier === "not-included" && fromTier !== "not-included") return "lost";
  if (fromTier === "not-included" && toTier !== "not-included") return "gained";
  const from = tierRank(fromTier);
  const to = tierRank(toTier);
  if (to < from) return "downgraded";
  if (to > from) return "upgraded";
  return "unchanged";
}

// ── Helpers ───────────────────────────────────────────────────────────────

function loadYaml<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf8");
  return parse(raw) as T;
}

function planFiles(plansDir: string): string[] {
  return fs
    .readdirSync(plansDir)
    .filter((f) => f.endsWith(".yaml"))
    .map((f) => path.join(plansDir, f));
}

// ── Main ──────────────────────────────────────────────────────────────────

function main() {
  const root = path.resolve(__dirname, "..");
  const plansDir = path.join(root, "data", "plans");
  const impactsPath = path.join(root, "data", "feature-impacts.yaml");

  // Load feature-impacts.yaml
  const impactsYaml = loadYaml<FeatureImpactsYaml>(impactsPath);
  const impacts = impactsYaml.features ?? {};

  // Load all plans
  const plans: Plan[] = planFiles(plansDir).map((f) => loadYaml<Plan>(f));
  const planById = new Map<string, Plan>(plans.map((p) => [p.id, p]));

  // Collect all feature IDs across all plans
  const allFeatureIds = new Set<string>();
  for (const plan of plans) {
    for (const f of plan.features ?? []) {
      allFeatureIds.add(f.id);
    }
  }

  // Build feature-level impact coverage summary (independent of plan pairs)
  const featureCoverage = new Map<
    string,
    { hasLost: boolean; hasDowngraded: boolean }
  >();
  for (const featureId of allFeatureIds) {
    const entry = impacts[featureId];
    featureCoverage.set(featureId, {
      hasLost: !!entry?.["when-lost"],
      hasDowngraded: !!entry?.["when-downgraded"],
    });
  }

  // ── Plan-pair gap analysis ───────────────────────────────────────────────

  interface Gap {
    from: string;
    to: string;
    featureId: string;
    status: "lost" | "downgraded";
  }

  const gaps: Gap[] = [];
  const covered: Gap[] = [];

  for (const fromPlan of plans) {
    for (const toPlan of plans) {
      if (fromPlan.id === toPlan.id) continue;

      const toFeatureMap = new Map<string, Feature>(
        (toPlan.features ?? []).map((f) => [f.id, f]),
      );

      for (const fromFeature of fromPlan.features ?? []) {
        const toFeature = toFeatureMap.get(fromFeature.id);
        const toTier = toFeature?.tier ?? "not-included";
        const status = computeStatus(fromFeature.tier, toTier);

        if (status !== "lost" && status !== "downgraded") continue;

        const entry = impacts[fromFeature.id];
        const hasImpact =
          status === "lost" ? !!entry?.["when-lost"] : !!entry?.["when-downgraded"];

        const record: Gap = {
          from: fromPlan.id,
          to: toPlan.id,
          featureId: fromFeature.id,
          status,
        };

        if (hasImpact) {
          covered.push(record);
        } else {
          gaps.push(record);
        }
      }
    }
  }

  // ── Feature library coverage summary ────────────────────────────────────

  const missingLost: string[] = [];
  const missingDowngraded: string[] = [];

  // Only flag features that actually appear as lost/downgraded in some plan pair
  const featuresWithLostInSomePair = new Set(
    [...covered, ...gaps].filter((g) => g.status === "lost").map((g) => g.featureId),
  );
  const featuresWithDowngradedInSomePair = new Set(
    [...covered, ...gaps].filter((g) => g.status === "downgraded").map((g) => g.featureId),
  );

  for (const featureId of featuresWithLostInSomePair) {
    if (!impacts[featureId]?.["when-lost"]) missingLost.push(featureId);
  }
  for (const featureId of featuresWithDowngradedInSomePair) {
    if (!impacts[featureId]?.["when-downgraded"]) missingDowngraded.push(featureId);
  }

  // ── Output ───────────────────────────────────────────────────────────────

  const totalPairs = plans.length * (plans.length - 1);
  const pairsWithGaps = new Set(gaps.map((g) => `${g.from}|${g.to}`));
  const pairsCovered = new Set(covered.map((g) => `${g.from}|${g.to}`));
  const totalPairsWithImpacts = new Set([...pairsWithGaps, ...pairsCovered]).size;

  console.log("\n╔══════════════════════════════════════════════════════════════╗");
  console.log("║          IMPACT COVERAGE REPORT                              ║");
  console.log("╚══════════════════════════════════════════════════════════════╝\n");

  console.log("PLAN PAIRS");
  console.log(`  Total possible pairs:          ${totalPairs}`);
  console.log(`  Pairs with impact differences: ${totalPairsWithImpacts}`);
  console.log(`  Pairs fully documented:        ${pairsCovered.size - pairsWithGaps.size < 0 ? 0 : pairsCovered.size} (may overlap)`);
  console.log(`  Pairs with gaps:               ${pairsWithGaps.size}\n`);

  console.log("FEATURE LIBRARY");
  console.log(`  Features that appear as lost in some pair:       ${featuresWithLostInSomePair.size}`);
  console.log(`  Features with 'when-lost' impact text:           ${featuresWithLostInSomePair.size - missingLost.length}`);
  console.log(`  Features that appear as downgraded in some pair: ${featuresWithDowngradedInSomePair.size}`);
  console.log(`  Features with 'when-downgraded' impact text:     ${featuresWithDowngradedInSomePair.size - missingDowngraded.length}\n`);

  if (missingLost.length > 0) {
    console.log("MISSING 'when-lost' ENTRIES (feature appears as lost in at least one plan pair):");
    for (const id of missingLost.sort()) {
      console.log(`  ✗  ${id}`);
    }
    console.log();
  }

  if (missingDowngraded.length > 0) {
    console.log("MISSING 'when-downgraded' ENTRIES (feature appears as downgraded in at least one plan pair):");
    for (const id of missingDowngraded.sort()) {
      console.log(`  ✗  ${id}`);
    }
    console.log();
  }

  if (gaps.length > 0) {
    console.log("PLAN-PAIR GAPS (feature lost/downgraded with no impact text):");

    // Group by from→to pair for readability
    const grouped = new Map<string, Gap[]>();
    for (const gap of gaps) {
      const key = `${gap.from} → ${gap.to}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(gap);
    }

    for (const [pair, pairGaps] of [...grouped.entries()].sort()) {
      console.log(`\n  ${pair}`);
      for (const g of pairGaps.sort((a, b) => a.featureId.localeCompare(b.featureId))) {
        const label = g.status === "lost" ? "LOST      " : "DOWNGRADED";
        console.log(`    ${label}  ${g.featureId}`);
      }
    }
    console.log();
  }

  const hasGaps = gaps.length > 0 || missingLost.length > 0 || missingDowngraded.length > 0;

  if (!hasGaps) {
    console.log("✓  All features with lost/downgraded status have impact documentation.\n");
  } else {
    console.log(`⚠  ${gaps.length} plan-pair gaps and ${missingLost.length + missingDowngraded.length} feature library gaps found.\n`);
    console.log("   Add entries to data/feature-impacts.yaml to resolve.\n");
  }

  process.exit(hasGaps ? 1 : 0);
}

main();
