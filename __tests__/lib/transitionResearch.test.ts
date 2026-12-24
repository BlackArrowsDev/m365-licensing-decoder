import { describe, it, expect, beforeEach } from "vitest";
import {
  applyResearchRiskOverlay,
  getResearchBreakingRowNote,
  getResearchCallouts,
  getTransitionGoodFor,
} from "@/lib/transitionResearch";
import {
  applyLicensingDiffAdjustments,
  resetTransitionAdvisoryCacheForTests,
} from "@/lib/transitionAdvisoryConfig";
import type { RiskAssessment } from "@/lib/migrationPresentation";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import { computeDiff } from "@/lib/diff";

const baseRisk: RiskAssessment = {
  level: "low",
  score: 12,
  message: "Gains outweigh losses. This transition is low risk.",
  additions: 3,
  breaking: 0,
  downgrades: 0,
};

describe("transition research (data/transition-advisories.yaml)", () => {
  beforeEach(() => {
    resetTransitionAdvisoryCacheForTests();
  });

  describe("getTransitionGoodFor", () => {
    it("should return null for identical plans", () => {
      expect(getTransitionGoodFor("e3", "e3")).toBeNull();
    });

    it("should return the curated goodFor for Business Premium to E3", () => {
      expect(getTransitionGoodFor("business-premium", "e3")).toBe(
        "Growing past 300 seats, or needing Exchange Plan 2, larger OneDrive, and Windows Enterprise, with a plan to replace Business Premium's Defender for Business endpoint protection.",
      );
    });

    it("should return the curated goodFor for Business Basic to Business Standard", () => {
      expect(getTransitionGoodFor("business-basic", "business-standard")).toMatch(
        /desktop Office and full installs/i,
      );
    });

    it("should return goodFor and callouts for every directed plan pair", () => {
      const plans = loadAllPlans().map((p) => p.id);
      const missing: string[] = [];

      for (const from of plans) {
        for (const to of plans) {
          if (from === to) continue;
          const goodFor = getTransitionGoodFor(from, to);
          const callouts = getResearchCallouts(from, to);
          if (!goodFor?.trim() || callouts.length === 0) {
            missing.push(`${from} > ${to}`);
          }
        }
      }

      expect(missing).toEqual([]);
    });
  });

  describe("getResearchCallouts", () => {
    it("should return no callouts for identical plans", () => {
      expect(getResearchCallouts("e3", "e3")).toEqual([]);
    });

    it("should return critical Premium → E3 research", () => {
      const c = getResearchCallouts("business-premium", "e3");
      expect(c.length).toBeGreaterThanOrEqual(1);
      expect(c[0]?.severity).toBe("critical");
      expect(c[0]?.heading).toContain("Premium");
      expect(c[0]?.body).toMatch(/Defender for Office|Defender for Business/i);
    });

    it("should not duplicate Defender note when Frontline F3 > E3 already covers it", () => {
      const c = getResearchCallouts("f3", "e3");
      expect(c[0]?.body).toMatch(/Defender for Office/i);
      expect(c.some((x) => x.heading.includes("Land on E3"))).toBe(false);
    });

    it("should not duplicate Defender note when Premium → E3 already covers it", () => {
      const c = getResearchCallouts("business-premium", "e3");
      const defenderHeadings = c.filter((x) => x.heading.includes("Land on E3"));
      expect(defenderHeadings.length).toBe(0);
    });

    it("should not group Conditional Access with losses on Business Premium > F3 when both carry Entra ID P1", () => {
      const plans = loadAllPlans();
      const businessPremium = plans.find((p) => p.id === "business-premium");
      const f3 = plans.find((p) => p.id === "f3");
      const tiers = loadTiers();

      expect(
        businessPremium?.features.find((f) => f.id === "identity-conditional-access")
          ?.tier,
      ).toBe("entra-plan1");
      expect(
        f3?.features.find((f) => f.id === "identity-conditional-access")?.tier,
      ).toBe("entra-plan1");

      const diff = computeDiff(businessPremium!, f3!, tiers);
      expect(
        diff.features.find((f) => f.feature.id === "identity-conditional-access")
          ?.status,
      ).toBe("unchanged");

      const c = getResearchCallouts("business-premium", "f3");
      expect(c[0]?.heading).toBe("Business Premium > F3");
      expect(c[0]?.body).toMatch(/Conditional Access.*Entra ID P1/i);
      expect(c[0]?.body).not.toMatch(
        /Conditional Access and the Premium Defender/i,
      );
    });

    it("should not claim desktop or meeting depth leaves on F3 > E1 when both are web-only with Teams", () => {
      const plans = loadAllPlans();
      const f3 = plans.find((p) => p.id === "f3");
      const e1 = plans.find((p) => p.id === "e1");
      expect(f3?.features.find((f) => f.id === "office-desktop")?.tier).toBe(
        "not-included",
      );
      expect(e1?.features.some((f) => f.id === "office-desktop")).toBe(false);
      expect(
        f3?.features.find((f) => f.id === "teams-online-meetings")?.tier,
      ).toBe("standard");
      expect(
        e1?.features.find((f) => f.id === "teams-online-meetings")?.tier,
      ).toBe("standard");

      const c = getResearchCallouts("f3", "e1");
      expect(c[0]?.heading).toBe("F3 > E1");
      expect(c[0]?.body).not.toMatch(/desktop.*leave|meeting depth.*leave/i);
      expect(c[0]?.body).not.toMatch(/without installed Office/i);
      expect(c[0]?.body).toMatch(/web-only|Intune Plan 1|Entra ID P1/i);
    });

    it("should not list Teams meetings or kiosk mailbox as gains on Business Basic > F3", () => {
      const plans = loadAllPlans();
      const businessBasic = plans.find((p) => p.id === "business-basic");
      const f3 = plans.find((p) => p.id === "f3");

      expect(
        businessBasic?.features.find((f) => f.id === "teams-online-meetings")
          ?.tier,
      ).toBe("standard");
      expect(
        f3?.features.find((f) => f.id === "teams-online-meetings")?.tier,
      ).toBe("standard");
      expect(
        businessBasic?.features.find((f) => f.id === "mailbox-size")?.limits
          ?.mailboxSize,
      ).toBe("50 GB");
      expect(
        f3?.features.find((f) => f.id === "mailbox-size")?.limits?.mailboxSize,
      ).toBe("2 GB");

      const c = getResearchCallouts("business-basic", "f3");
      expect(c[0]?.heading).toBe("Business Basic > F3");
      expect(c[0]?.body).not.toMatch(/get a kiosk mailbox|Teams meetings/i);
      expect(c[0]?.body).toMatch(/Intune Plan 1|mailbox shrinks|2 GB/i);
    });

    it("should not claim meetings or kiosk mailbox depth leave on F3 > Business Basic", () => {
      const plans = loadAllPlans();
      const f3 = plans.find((p) => p.id === "f3");
      const businessBasic = plans.find((p) => p.id === "business-basic");

      expect(
        f3?.features.find((f) => f.id === "teams-online-meetings")?.tier,
      ).toBe("standard");
      expect(
        businessBasic?.features.find((f) => f.id === "teams-online-meetings")
          ?.tier,
      ).toBe("standard");
      expect(
        f3?.features.find((f) => f.id === "mailbox-size")?.limits?.mailboxSize,
      ).toBe("2 GB");
      expect(
        businessBasic?.features.find((f) => f.id === "mailbox-size")?.limits
          ?.mailboxSize,
      ).toBe("50 GB");

      const c = getResearchCallouts("f3", "business-basic");
      expect(c[0]?.heading).toBe("F3 > Business Basic");
      expect(c[0]?.body).not.toMatch(/Meetings.*leave|kiosk mailbox depth/i);
      expect(c[0]?.body).toMatch(/50 GB|Teams meetings|Intune Plan 1/i);
    });

    it("should not list Conditional Access or Intune Plan 1 as gains on F3 > Business Premium when both already carry them", () => {
      const plans = loadAllPlans();
      const f3 = plans.find((p) => p.id === "f3");
      const businessPremium = plans.find((p) => p.id === "business-premium");
      const tiers = loadTiers();

      expect(
        f3?.features.find((f) => f.id === "identity-conditional-access")?.tier,
      ).toBe("entra-plan1");
      expect(
        businessPremium?.features.find(
          (f) => f.id === "identity-conditional-access",
        )?.tier,
      ).toBe("entra-plan1");

      const diff = computeDiff(f3!, businessPremium!, tiers);
      expect(
        diff.features.find((f) => f.feature.id === "identity-conditional-access")
          ?.status,
      ).toBe("unchanged");
      expect(
        diff.features.find((f) => f.feature.id === "intune-mdm")?.status,
      ).toBe("unchanged");

      const c = getResearchCallouts("f3", "business-premium");
      expect(c[0]?.heading).toBe("F3 > Business Premium");
      expect(c[0]?.body).not.toMatch(
        /Conditional Access.*arrive|Intune Plan 1.*arrive/i,
      );
      expect(c[0]?.body).toMatch(/Desktop Office|Defender|compliance stack/i);
    });
  });

  describe("applyResearchRiskOverlay", () => {
    it("should force high risk for Premium → E3 without contradicting low-risk copy", () => {
      const r = applyResearchRiskOverlay("business-premium", "e3", baseRisk);
      expect(r.level).toBe("high");
      expect(r.score).toBeGreaterThanOrEqual(72);
      expect(r.message).toMatch(/Defender for Business/i);
      expect(r.message).toMatch(/Defender for Endpoint Plan 1/i);
      expect(r.message).toMatch(/high risk/i);
      expect(r.message).not.toMatch(/low[- ]risk/i);
      expect(r.message).not.toContain("—");
      expect(r.message).not.toBe(baseRisk.message);
    });

    it("should replace the heuristic message when a risk overlay supplies copy", () => {
      const r = applyResearchRiskOverlay(
        "business-premium",
        "business-standard",
        baseRisk,
      );
      expect(r.level).toBe("high");
      expect(r.message).not.toMatch(/low[- ]risk/i);
      expect(r.message).not.toContain(baseRisk.message);
      expect(r.message).toMatch(/high impact|high risk/i);
    });

    it("should leave unrelated transitions unchanged when risk already medium", () => {
      const medium: RiskAssessment = {
        ...baseRisk,
        level: "medium",
        score: 40,
        message: "Trade-offs.",
        breaking: 1,
      };
      const r = applyResearchRiskOverlay("e3", "e5", medium);
      expect(r).toEqual(medium);
    });
  });

  describe("applyLicensingDiffAdjustments", () => {
    /**
     * Direction must derive from plan compositions in data/plans/*.yaml —
     * pairwise status overrides are a data-model violation. The
     * licensingDiffSemantics list is intentionally empty: both bundles carry
     * the identical Intune Plan 1 (INTUNE_A), so BP → E3 Intune rows derive
     * "unchanged" from the data with no override needed.
     */
    it("should not override any statuses (licensingDiffSemantics is intentionally empty)", () => {
      const features = [
        {
          feature: {
            id: "intune-mdm",
            name: "MDM",
            category: "intune",
            tier: "plan1",
          },
          status: "unchanged" as const,
          targetFeature: {
            id: "intune-mdm",
            name: "MDM",
            category: "intune",
            tier: "plan1",
          },
        },
      ];
      const adjusted = applyLicensingDiffAdjustments(
        "business-premium",
        "e3",
        features,
      );
      expect(adjusted[0]?.status).toBe("unchanged");
    });
  });

  describe("getResearchBreakingRowNote", () => {
    it("should return the endpoint downgrade row note on Premium → E3 only", () => {
      expect(
        getResearchBreakingRowNote(
          "business-premium",
          "e3",
          "defender-endpoint-plan",
          "downgraded",
        ),
      ).toMatch(/Defender/i);
      expect(
        getResearchBreakingRowNote(
          "business-standard",
          "e3",
          "defender-endpoint-plan",
          "downgraded",
        ),
      ).toBeUndefined();
      expect(
        getResearchBreakingRowNote(
          "business-premium",
          "e3",
          "defender-endpoint-plan",
          "gained",
        ),
      ).toBeUndefined();
    });
  });
});
