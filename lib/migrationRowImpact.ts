import type { DiffStatus, ImpactSeverity, ImpactType } from "./types";
import type { RowCue } from "./transitionAdvisoryConfig";

/**
 * Row-level "see impact" treatment (mockup 07 - breaking / high-impact downgrades).
 * Research `breakingRowCues` in YAML wins as the message when present.
 */
export interface RowImpactPresentation {
  kind: "breaking" | "downgrade" | null;
  message: string | null;
  /** When true, message is shown as a link to `#licensing-disclaimer` with a trailing arrow */
  linkToDisclaimer: boolean;
  /** Which audience is directly affected. Null when no structured cue exists. */
  impactType: ImpactType | null;
  /** Severity of the impact. Null when no structured cue exists. */
  severity: ImpactSeverity | null;
  /** Plain-language description of how this change affects end users. */
  userFacingNote: string | null;
  /** Plain-language description of how this change affects IT administrators. */
  adminFacingNote: string | null;
  /** Plain-language description of compliance / legal implications. */
  complianceFacingNote: string | null;
  /**
   * True when the destination plan is nominally "higher" yet this feature regresses -
   * used to surface a counterintuitive-regression callout in the impact drawer.
   */
  isRegression: boolean;
}

const NULL_IMPACT: Pick<
  RowImpactPresentation,
  | "impactType"
  | "severity"
  | "userFacingNote"
  | "adminFacingNote"
  | "complianceFacingNote"
  | "isRegression"
> = {
  impactType: null,
  severity: null,
  userFacingNote: null,
  adminFacingNote: null,
  complianceFacingNote: null,
  isRegression: false,
};

export function getRowImpactPresentation(
  status: DiffStatus,
  rowCue: RowCue | undefined,
): RowImpactPresentation {
  const cueFields = rowCue
    ? {
        impactType: rowCue.impactType,
        severity: rowCue.severity,
        userFacingNote: rowCue.userFacingNote,
        adminFacingNote: rowCue.adminFacingNote,
        complianceFacingNote: rowCue.complianceFacingNote,
        isRegression: rowCue.isRegression,
      }
    : NULL_IMPACT;

  const note = rowCue?.rowNote?.trim();
  if (note) {
    return { kind: "breaking", message: note, linkToDisclaimer: false, ...cueFields };
  }
  if (status === "lost") {
    return {
      kind: "breaking",
      message: "Breaking change — see impact",
      linkToDisclaimer: true,
      ...cueFields,
    };
  }
  if (status === "downgraded") {
    return {
      kind: "downgrade",
      message: "Capability reduced — see impact",
      linkToDisclaimer: true,
      ...cueFields,
    };
  }
  return { kind: null, message: null, linkToDisclaimer: false, ...NULL_IMPACT };
}
