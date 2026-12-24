/**
 * Tests for buildRowCueLookup — the two-layer merge of feature-impacts.yaml
 * (base, SKU-component-centric) with transition-advisories.yaml breakingRowCues
 * (override, transition-specific regression context).
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  buildRowCueLookup,
  rowCueLookupKey,
  resetTransitionAdvisoryCacheForTests,
} from "@/lib/transitionAdvisoryConfig";

describe("buildRowCueLookup", () => {
  beforeEach(() => {
    resetTransitionAdvisoryCacheForTests();
  });

  // ── Layer 1: feature-impacts.yaml base entries ──────────────────────────────

  describe("Layer 1 — base entries from feature-impacts.yaml", () => {
    it("should return identity-pim|lost for e5→business-basic (no breakingRowCues override)", () => {
      const lookup = buildRowCueLookup("e5", "business-basic");
      const cue = lookup[rowCueLookupKey("identity-pim", "lost")];

      expect(cue).toBeDefined();
      expect(cue?.severity).toBe("critical");
      expect(cue?.impactType).toBe("admin");
      expect(cue?.isRegression).toBe(false);
      expect(cue?.rowNote).toBe("");
      expect(cue?.adminFacingNote).toMatch(/Privileged Identity Management/);
    });

    it("should include complianceFacingNote from base when feature library provides it", () => {
      const lookup = buildRowCueLookup("e5", "business-basic");
      const cue = lookup[rowCueLookupKey("identity-pim", "lost")];

      // identity-pim has a compliance note covering SOC 2, ISO 27001, FedRAMP
      expect(cue?.complianceFacingNote).toMatch(/SOC 2|ISO 27001|FedRAMP/);
    });

    it("should return litigation-hold|lost for e3→business-basic (no override)", () => {
      const lookup = buildRowCueLookup("e3", "business-basic");
      const cue = lookup[rowCueLookupKey("litigation-hold", "lost")];

      expect(cue).toBeDefined();
      expect(cue?.severity).toBe("high");
      expect(cue?.impactType).toBe("compliance");
      expect(cue?.isRegression).toBe(false);
      expect(cue?.rowNote).toBe("");
      expect(cue?.complianceFacingNote).toMatch(/Litigation Hold/);
    });

    it("should return base entry for any plan pair without cues — defender-endpoint-plan via e5→e3", () => {
      const lookup = buildRowCueLookup("e5", "e3");
      const cue = lookup[rowCueLookupKey("defender-endpoint-plan", "downgraded")];

      expect(cue).toBeDefined();
      expect(cue?.severity).toBe("critical");
      expect(cue?.isRegression).toBe(false);
      expect(cue?.rowNote).toBe("");
    });

    it("should return undefined for a feature ID not in feature-impacts.yaml", () => {
      const lookup = buildRowCueLookup("e5", "business-basic");
      expect(lookup[rowCueLookupKey("nonexistent-feature-xyz", "lost")]).toBeUndefined();
    });
  });

  // ── Layer 2: breakingRowCues overrides ─────────────────────────────────────

  describe("Layer 2 — breakingRowCues transition overrides", () => {
    it("should set isRegression: true when cue has regression: true", () => {
      // business-premium → e3 is a counterintuitive regression: the endpoint
      // plan drops from Defender for Business to MDE Plan 1 even though E3
      // appears to be a 'higher' plan.
      const lookup = buildRowCueLookup("business-premium", "e3");
      const cue = lookup[rowCueLookupKey("defender-endpoint-plan", "downgraded")];

      expect(cue?.isRegression).toBe(true);
    });

    it("should use cue rowNote over the empty base rowNote", () => {
      const lookup = buildRowCueLookup("business-premium", "e3");
      const cue = lookup[rowCueLookupKey("defender-endpoint-plan", "downgraded")];

      expect(cue?.rowNote).toMatch(/Licensing research/);
    });

    it("should override severity with the cue-provided severity", () => {
      // defender-endpoint-plan|lost base: severity 'critical'
      // business-premium → business-standard cue: severity 'high'
      const lookup = buildRowCueLookup("business-premium", "business-standard");
      const cue = lookup[rowCueLookupKey("defender-endpoint-plan", "lost")];

      expect(cue?.severity).toBe("high");
    });

    it("should override adminFacingNote with the transition-specific cue text", () => {
      // defender-endpoint-plan|lost base has generic text;
      // the business-premium → business-standard cue has context-specific text.
      const lookup = buildRowCueLookup("business-premium", "business-standard");
      const cue = lookup[rowCueLookupKey("defender-endpoint-plan", "lost")];

      // Cue-specific text wins
      expect(cue?.adminFacingNote).toMatch(/Defender for Business provides/);
      // Generic base text should not appear
      expect(cue?.adminFacingNote).not.toMatch(/All endpoint protection from Microsoft Defender is removed/);
    });

    it("should apply multiple cue overrides for the same plan pair independently", () => {
      const lookup = buildRowCueLookup("business-premium", "business-standard");

      const ca = lookup[rowCueLookupKey("identity-conditional-access", "lost")];
      expect(ca?.rowNote).toMatch(/Conditional Access/);

      const hold = lookup[rowCueLookupKey("litigation-hold", "lost")];
      expect(hold?.rowNote).toMatch(/Litigation Hold/);
    });
  });

  // ── Cross-pair isolation ────────────────────────────────────────────────────

  describe("plan-pair isolation", () => {
    it("should not bleed regression flag to plan pairs without a cue override", () => {
      // e5 → business-basic: no breakingRowCues at all for e5 origin
      // defender-endpoint-plan|lost comes from base only → isRegression false
      const lookup = buildRowCueLookup("e5", "business-basic");
      const cue = lookup[rowCueLookupKey("defender-endpoint-plan", "lost")];

      expect(cue?.isRegression).toBe(false);
      expect(cue?.rowNote).toBe("");
    });

    it("should not apply business-premium→e3 cues to business-premium→business-standard", () => {
      // Both paths originate from business-premium but the cues are pair-specific.
      // premium→e3 cues the endpoint DOWNGRADE (DfB → MDE P1);
      // premium→business-standard cues the endpoint LOSS (DfB → nothing).
      const premToE3 = buildRowCueLookup("business-premium", "e3");
      const premToStd = buildRowCueLookup("business-premium", "business-standard");

      const cueE3 = premToE3[rowCueLookupKey("defender-endpoint-plan", "downgraded")];
      const cueStd = premToStd[rowCueLookupKey("defender-endpoint-plan", "lost")];

      // Both should have some rowNote (each pair has a cue)
      expect(cueE3?.rowNote).toBeTruthy();
      expect(cueStd?.rowNote).toBeTruthy();
      // But the rowNote texts should be different — each pair has its own context
      expect(cueE3?.rowNote).not.toBe(cueStd?.rowNote);
      // And neither pair's cue key should appear in the other pair's lookup
      expect(premToStd[rowCueLookupKey("defender-endpoint-plan", "downgraded")]?.isRegression ?? false).toBe(false);
    });

    it("should return the same base entry for a feature with no cue regardless of plan pair", () => {
      // identity-pim has no breakingRowCues in any transition —
      // the same base entry should appear identically in both lookups.
      const e5Basic = buildRowCueLookup("e5", "business-basic");
      const e3Basic = buildRowCueLookup("e3", "business-basic");

      const cue1 = e5Basic[rowCueLookupKey("identity-pim", "lost")];
      const cue2 = e3Basic[rowCueLookupKey("identity-pim", "lost")];

      expect(cue1?.severity).toBe(cue2?.severity);
      expect(cue1?.impactType).toBe(cue2?.impactType);
      expect(cue1?.isRegression).toBe(false);
      expect(cue2?.isRegression).toBe(false);
    });
  });
});
