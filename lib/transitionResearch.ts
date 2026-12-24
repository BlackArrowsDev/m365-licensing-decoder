import {
  applyRiskOverlayAdjustment,
  type RiskAssessment,
  type RiskOverlayAdjustment,
} from "./migrationPresentation";
import type { DiffStatus } from "./types";
import {
  getParsedTransitionAdvisories,
  type ResearchCalloutSeverity,
  type RowCue,
} from "./transitionAdvisoryConfig";

export type { ResearchCallout, ResearchCalloutSeverity } from "./transitionAdvisoryConfig";

function pairKey(fromId: string, toId: string): string {
  return `${fromId}|${toId}`;
}

export function getResearchCallouts(fromPlanId: string, toPlanId: string) {
  if (fromPlanId === toPlanId) return [];

  const { calloutsByPair, e3DefenderLandingRule } = getParsedTransitionAdvisories();
  const direct = calloutsByPair.get(pairKey(fromPlanId, toPlanId));
  const out = direct ? [...direct] : [];

  if (e3DefenderLandingRule) {
    const {
      toPlanId: toTarget,
      excludeFromPlanIds,
      skipIfCalloutBodyContains,
      callout,
    } = e3DefenderLandingRule;

    const needsE3EmailNote =
      toPlanId === toTarget &&
      !excludeFromPlanIds.includes(fromPlanId);

    const alreadyCoversDefenderForOffice = out.some((c) =>
      c.body.includes(skipIfCalloutBodyContains),
    );

    if (needsE3EmailNote && !alreadyCoversDefenderForOffice) {
      out.push({
        severity: callout.severity as ResearchCalloutSeverity,
        heading: callout.heading,
        body: callout.body,
        bullets: callout.bullets?.length ? callout.bullets : undefined,
      });
    }
  }

  return out;
}

/**
 * Why someone would make this plan move. Curated per pair in
 * `data/transition-advisories.yaml`. Null when same plan or no advisory.
 */
export function getTransitionGoodFor(
  fromPlanId: string,
  toPlanId: string,
): string | null {
  if (fromPlanId === toPlanId) return null;
  const { goodForByPair } = getParsedTransitionAdvisories();
  return goodForByPair.get(pairKey(fromPlanId, toPlanId)) ?? null;
}

export { type RowCue } from "./transitionAdvisoryConfig";

export function getResearchBreakingRowCue(
  fromPlanId: string,
  toPlanId: string,
  featureId: string,
  status: DiffStatus,
): RowCue | undefined {
  const { breakingRowCues } = getParsedTransitionAdvisories();
  const cue = breakingRowCues.find(
    (c) =>
      c.from === fromPlanId &&
      c.to === toPlanId &&
      c.featureId === featureId &&
      c.status === status,
  );
  if (!cue) return undefined;
  return {
    rowNote: cue.rowNote,
    impactType: cue.impactType as import("./types").ImpactType | null ?? null,
    severity: cue.severity as import("./types").ImpactSeverity | null ?? null,
    userFacingNote: cue.userFacingNote?.trim() || null,
    adminFacingNote: cue.adminFacingNote?.trim() || null,
    complianceFacingNote: cue.complianceFacingNote?.trim() || null,
    isRegression: cue.regression === true,
  };
}

/** @deprecated Use {@link getResearchBreakingRowCue} for structured impact data. */
export function getResearchBreakingRowNote(
  fromPlanId: string,
  toPlanId: string,
  featureId: string,
  status: DiffStatus,
): string | undefined {
  return getResearchBreakingRowCue(fromPlanId, toPlanId, featureId, status)?.rowNote;
}

export function riskOverlayForTransition(
  fromPlanId: string,
  toPlanId: string,
): RiskOverlayAdjustment | null {
  if (fromPlanId === toPlanId) return null;
  const { riskOverlays } = getParsedTransitionAdvisories();
  const match = riskOverlays.find((o) => o.from === fromPlanId && o.to === toPlanId);
  if (!match) return null;
  return {
    minScore: match.minScore,
    forceLevel:
      match.forceLevel && isRiskLevel(match.forceLevel) ? match.forceLevel : undefined,
    elevateLowToLevel:
      match.elevateLowToLevel && isRiskLevel(match.elevateLowToLevel)
        ? match.elevateLowToLevel
        : undefined,
    message: match.messagePrefix,
  };
}

export function applyResearchRiskOverlay(
  fromPlanId: string,
  toPlanId: string,
  assessment: RiskAssessment,
): RiskAssessment {
  return applyRiskOverlayAdjustment(
    assessment,
    riskOverlayForTransition(fromPlanId, toPlanId),
  );
}

function isRiskLevel(s: string): s is RiskAssessment["level"] {
  return s === "low" || s === "medium" || s === "high";
}
