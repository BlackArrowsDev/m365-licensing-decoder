import { describe, it, expect } from "vitest";
import { getRowImpactPresentation } from "@/lib/migrationRowImpact";
import type { RowCue } from "@/lib/transitionAdvisoryConfig";

const NULL_FIELDS = {
  impactType: null,
  severity: null,
  userFacingNote: null,
  adminFacingNote: null,
  complianceFacingNote: null,
  isRegression: false,
};

function makeRowCue(overrides: Partial<RowCue> = {}): RowCue {
  return {
    rowNote: "Test note.",
    impactType: null,
    severity: null,
    userFacingNote: null,
    adminFacingNote: null,
    complianceFacingNote: null,
    isRegression: false,
    ...overrides,
  };
}

describe("getRowImpactPresentation", () => {
  it("returns no impact for neutral statuses with no cue", () => {
    expect(getRowImpactPresentation("unchanged", undefined)).toEqual({
      kind: null,
      message: null,
      linkToDisclaimer: false,
      ...NULL_FIELDS,
    });
    expect(getRowImpactPresentation("gained", undefined)).toEqual({
      kind: null,
      message: null,
      linkToDisclaimer: false,
      ...NULL_FIELDS,
    });
  });

  it("uses rowNote as breaking message when a RowCue is present", () => {
    const cue = makeRowCue({ rowNote: "Custom licensing note from research." });
    expect(getRowImpactPresentation("lost", cue)).toEqual({
      kind: "breaking",
      message: "Custom licensing note from research.",
      linkToDisclaimer: false,
      ...NULL_FIELDS,
    });
  });

  it("defaults lost rows to breaking copy and disclaimer link when no cue", () => {
    expect(getRowImpactPresentation("lost", undefined)).toEqual({
      kind: "breaking",
      message: "Breaking change — see impact",
      linkToDisclaimer: true,
      ...NULL_FIELDS,
    });
  });

  it("defaults downgraded rows to downgrade copy and disclaimer link when no cue", () => {
    expect(getRowImpactPresentation("downgraded", undefined)).toEqual({
      kind: "downgrade",
      message: "Capability reduced — see impact",
      linkToDisclaimer: true,
      ...NULL_FIELDS,
    });
  });

  it("passes through all structured impact fields from the cue", () => {
    const cue = makeRowCue({
      rowNote: "Licensing research note.",
      impactType: "admin",
      severity: "critical",
      adminFacingNote: "All Conditional Access policies stop enforcing.",
      isRegression: true,
    });
    const result = getRowImpactPresentation("lost", cue);
    expect(result.impactType).toBe("admin");
    expect(result.severity).toBe("critical");
    expect(result.adminFacingNote).toBe("All Conditional Access policies stop enforcing.");
    expect(result.isRegression).toBe(true);
    expect(result.userFacingNote).toBeNull();
    expect(result.complianceFacingNote).toBeNull();
  });

  it("surfaces cue fields even for downgraded rows without a rowNote override", () => {
    const cue = makeRowCue({
      rowNote: "",
      impactType: "user",
      severity: "high",
      userFacingNote: "Mailbox shrinks from 100 GB to 50 GB.",
    });
    const result = getRowImpactPresentation("downgraded", cue);
    expect(result.kind).toBe("downgrade");
    expect(result.linkToDisclaimer).toBe(true);
    expect(result.impactType).toBe("user");
    expect(result.userFacingNote).toBe("Mailbox shrinks from 100 GB to 50 GB.");
  });

  it("mixed impact type carries both user and admin notes", () => {
    const cue = makeRowCue({
      impactType: "mixed",
      severity: "high",
      userFacingNote: "Sensitive files may be unprotected.",
      adminFacingNote: "DLP policies stop applying.",
      complianceFacingNote: "Review regulatory obligations.",
    });
    const result = getRowImpactPresentation("lost", cue);
    expect(result.impactType).toBe("mixed");
    expect(result.userFacingNote).toBe("Sensitive files may be unprotected.");
    expect(result.adminFacingNote).toBe("DLP policies stop applying.");
    expect(result.complianceFacingNote).toBe("Review regulatory obligations.");
  });
});
