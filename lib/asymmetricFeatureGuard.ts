import type { Feature, Plan } from "./types";

/**
 * Shown when an asymmetric feature is reduced to a single included /
 * not-included or bare-tier answer. Keep this wording: the next person to
 * hit the error will not remember why the rule exists.
 */
export const ASYMMETRIC_COLLAPSE_MESSAGE =
  "This feature works in one direction only; its qualification is in the note, and collapsing it to a single value produces a wrong answer for users.";

function isAsymmetric(feature: Feature): boolean {
  return feature.asymmetric === true;
}

function hasQualificationNote(feature: Feature): boolean {
  const note = feature.limits?.note;
  return typeof note === "string" && note.trim() !== "";
}

function isFlattenedToSingleAnswer(feature: Feature): boolean {
  if (feature.tier === "not-included") return true;
  return !hasQualificationNote(feature);
}

function asymmetricCollapseError(planId: string, featureId: string): string {
  return `${planId}/${featureId}: ${ASYMMETRIC_COLLAPSE_MESSAGE}`;
}

export function validateAsymmetricFeatures(plans: Plan[]): string[] {
  const errors: string[] = [];

  for (const plan of plans) {
    for (const feature of plan.features ?? []) {
      if (!isAsymmetric(feature)) continue;
      if (!isFlattenedToSingleAnswer(feature)) continue;
      errors.push(asymmetricCollapseError(plan.id, feature.id));
    }
  }

  return errors;
}
