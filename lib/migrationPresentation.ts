import type {
  Category,
  DiffStatus,
  Feature,
  FeatureDiff,
  MigrationDiff,
  Plan,
} from "./types";
import { sortEmailFeatureDiffs } from "./emailFeatureOrder";
import { sortProductivityFeatureDiffs } from "./officeAccessPublisherMerge";
import { sortIdentityFeatureDiffs } from "./identityFeatureOrder";
import { sortIntuneFeatureDiffs } from "./intuneFeatureOrder";
import { sortTeamsFeatureDiffs } from "./teamsFeatureOrder";
import { sortWindowsFeatureDiffs } from "./windowsFeatureOrder";

export function shortPlanName(plan: Pick<Plan, "name">): string {
  return plan.name
    .replace(/^Microsoft\s+365\s+/i, "")
    .replace(/^Office\s+365\s+/i, "")
    .trim();
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/** Parenthetical delta for display next to target price, e.g. `(+$30.00)` or `($5.00)` when cheaper */
export function formatPriceDelta(delta: number): string {
  const formatted = formatUsd(Math.abs(delta));
  if (delta > 0) return `(+${formatted})`;
  if (delta < 0) return `(${formatted})`;
  return "($0.00)";
}

export type RiskLevel = "low" | "medium" | "high";

export interface RiskAssessment {
  level: RiskLevel;
  score: number;
  message: string;
  additions: number;
  breaking: number;
  downgrades: number;
}

/**
 * V1 diff-count weights and bands. Documented in:
 * - `docs/superpowers/specs/2026-03-28-migration-dashboard-design.md` (Migration risk score V1)
 * - `docs/architecture/adr-001-migration-risk-score.md`
 *
 * Not a Microsoft-official model; qualitative research overlays are separate (YAML).
 */
export const MIGRATION_RISK_SCORING_V1 = {
  weightLost: 25,
  weightDowngraded: 18,
  weightChanged: 5,
  scoreCap: 100,
  /** When there are gains but no losses or downgrades, keep score ≤ this before research overlay. */
  pureAdditionScoreCap: 15,
  bandHighScoreMin: 60,
  bandMediumScoreMin: 35,
  highIfBreakingAtLeast: 3,
  mediumIfDowngradesAtLeast: 2,
} as const;

export function computeMigrationRiskScoreV1(
  breaking: number,
  downgrades: number,
  changed: number,
  additions: number,
): number {
  const w = MIGRATION_RISK_SCORING_V1;
  let score =
    breaking * w.weightLost +
    downgrades * w.weightDowngraded +
    changed * w.weightChanged;
  score = Math.min(w.scoreCap, Math.round(score));
  if (breaking === 0 && downgrades === 0 && additions > 0) {
    score = Math.min(score, w.pureAdditionScoreCap);
  }
  return score;
}

export function migrationRiskLevelFromScoreV1(
  score: number,
  breaking: number,
  downgrades: number,
): RiskLevel {
  const b = MIGRATION_RISK_SCORING_V1;
  if (score >= b.bandHighScoreMin || breaking >= b.highIfBreakingAtLeast) return "high";
  if (
    score >= b.bandMediumScoreMin ||
    breaking >= 1 ||
    downgrades >= b.mediumIfDowngradesAtLeast
  ) {
    return "medium";
  }
  return "low";
}

export interface RiskOverlayAdjustment {
  minScore?: number;
  forceLevel?: RiskLevel;
  elevateLowToLevel?: RiskLevel;
  message?: string;
}

/** Applies one curated overlay without reading advisory files. */
export function applyRiskOverlayAdjustment(
  assessment: RiskAssessment,
  overlay: RiskOverlayAdjustment | null,
): RiskAssessment {
  if (!overlay) return assessment;
  let { level, score, message } = assessment;
  if (overlay.minScore !== undefined) score = Math.max(score, overlay.minScore);
  if (overlay.forceLevel) level = overlay.forceLevel;
  if (overlay.elevateLowToLevel && level === "low") level = overlay.elevateLowToLevel;
  if (overlay.message?.trim()) message = overlay.message.trim();
  return { ...assessment, level, score: Math.min(100, score), message };
}

export function assessMigrationRisk(diff: MigrationDiff): RiskAssessment {
  const additions = diff.features.filter((f) => f.status === "gained").length;
  const breaking = diff.features.filter((f) => f.status === "lost").length;
  const downgrades = diff.features.filter((f) => f.status === "downgraded").length;
  const changed = diff.features.filter((f) => f.status === "changed").length;

  const score = computeMigrationRiskScoreV1(breaking, downgrades, changed, additions);
  const level = migrationRiskLevelFromScoreV1(score, breaking, downgrades);

  let message: string;
  if (level === "high") {
    message =
      breaking > 0
        ? "Breaking changes detected. Existing security or compliance configurations may stop working."
        : "Significant downgrades. Review impacted services before you migrate.";
  } else if (level === "medium") {
    message = "Trade-offs in this move. Review the downgrades and removals.";
  } else {
    message = "Gains outweigh losses. This transition is low risk.";
  }

  return { level, score, message, additions, breaking, downgrades };
}

export function groupDiffsByCategory(
  diffs: FeatureDiff[],
  categories: Category[],
): { category: Category; diffs: FeatureDiff[] }[] {
  const nameMap = new Map(categories.map((c) => [c.id, c.name]));
  const byCat = new Map<string, FeatureDiff[]>();
  for (const d of diffs) {
    const id = d.feature.category;
    if (!byCat.has(id)) byCat.set(id, []);
    byCat.get(id)!.push(d);
  }

  const ordered: { category: Category; diffs: FeatureDiff[] }[] = [];
  for (const c of [...categories].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const list = byCat.get(c.id) ?? [];
    if (list.length) {
      if (c.id === "productivity") {
        const sorted = sortProductivityFeatureDiffs(list);
        list.length = 0;
        list.push(...sorted);
      } else if (c.id === "email") {
        const sorted = sortEmailFeatureDiffs(list);
        list.length = 0;
        list.push(...sorted);
      } else if (c.id === "teams") {
        const sorted = sortTeamsFeatureDiffs(list);
        list.length = 0;
        list.push(...sorted);
      } else if (c.id === "identity") {
        const sorted = sortIdentityFeatureDiffs(list);
        list.length = 0;
        list.push(...sorted);
      } else if (c.id === "intune") {
        const sorted = sortIntuneFeatureDiffs(list);
        list.length = 0;
        list.push(...sorted);
      } else if (c.id === "windows") {
        const sorted = sortWindowsFeatureDiffs(list);
        list.length = 0;
        list.push(...sorted);
      } else {
        list.sort((a, b) => a.feature.name.localeCompare(b.feature.name));
      }
    }
    ordered.push({ category: c, diffs: list });
    byCat.delete(c.id);
  }

  for (const [id, list] of byCat) {
    if (id === "email") {
      const sorted = sortEmailFeatureDiffs(list);
      list.length = 0;
      list.push(...sorted);
    } else if (id === "teams") {
      const sorted = sortTeamsFeatureDiffs(list);
      list.length = 0;
      list.push(...sorted);
    } else if (id === "identity") {
      const sorted = sortIdentityFeatureDiffs(list);
      list.length = 0;
      list.push(...sorted);
    } else if (id === "intune") {
      const sorted = sortIntuneFeatureDiffs(list);
      list.length = 0;
      list.push(...sorted);
    } else if (id === "windows") {
      const sorted = sortWindowsFeatureDiffs(list);
      list.length = 0;
      list.push(...sorted);
    } else {
      list.sort((a, b) => a.feature.name.localeCompare(b.feature.name));
    }
    ordered.push({
      category: { id, name: nameMap.get(id) ?? id, sortOrder: 999 },
      diffs: list,
    });
  }

  return ordered;
}

export type DifferenceTone = "positive" | "negative" | "neutral";

export function getDifferencePresentation(status: DiffStatus): {
  label: string;
  tone: DifferenceTone;
} {
  switch (status) {
    case "gained":
    case "upgraded":
      return { label: "Upgrade", tone: "positive" };
    case "lost":
      return { label: "Breaking", tone: "negative" };
    case "downgraded":
      return { label: "Downgrade", tone: "negative" };
    case "changed":
      return { label: "Limits differ", tone: "neutral" };
    case "unchanged":
      return { label: "No change", tone: "neutral" };
    default:
      return { label: "No change", tone: "neutral" };
  }
}

export function resolveFeatureEnds(diff: FeatureDiff): {
  fromFeature: Feature | undefined;
  toFeature: Feature | undefined;
} {
  if (diff.targetFeature !== undefined) {
    return {
      fromFeature: diff.feature,
      toFeature: diff.targetFeature,
    };
  }
  if (diff.status === "gained") {
    return { fromFeature: undefined, toFeature: diff.feature };
  }
  if (diff.status === "lost") {
    return { fromFeature: diff.feature, toFeature: undefined };
  }
  return {
    fromFeature: diff.feature,
    toFeature: undefined,
  };
}

export function formatLimitValues(feature: Feature | undefined): string[] {
  if (!feature?.limits) return [];
  return Object.entries(feature.limits)
    .filter(([key]) => !key.startsWith("_") && key !== "note")
    .map(([, value]) => value);
}
