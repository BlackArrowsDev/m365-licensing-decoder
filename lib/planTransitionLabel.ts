/**
 * Plan-pair labels: never use Unicode arrows (→) in product UI or copy.
 * Plain text uses " > "; React uses {@link PlanTransitionLabel} with a chevron icon.
 */

/** Plain-text separator for titles, aria, and metadata (not Unicode →). */
export const PLAN_TRANSITION_PLAIN_SEP = " > ";

const PLAN_TRANSITION_SEP_RE = /\s+→\s+|\s+>\s+/;

export function formatPlanTransitionLabel(from: string, to: string): string {
  return `${from}${PLAN_TRANSITION_PLAIN_SEP}${to}`;
}

/**
 * Split a heading that may contain a plan-pair separator.
 * Returns a single segment when there is no separator.
 */
export function splitPlanTransitionHeading(heading: string): string[] {
  return heading.split(PLAN_TRANSITION_SEP_RE).filter((part) => part.length > 0);
}
