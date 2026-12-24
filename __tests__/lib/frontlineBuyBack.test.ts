import { describe, expect, it } from "vitest";
import { computeDiff } from "@/lib/diff";
import {
  buildFrontlineBuyBackTransition,
  getFrontlineBuyBackPricing,
  type FrontlineAddOnCatalog,
} from "@/lib/frontlineBuyBack";
import {
  loadAllPlans,
  loadFrontlineAddOnCatalog,
  loadPlan,
  loadTiers,
} from "@/lib/plans";
import { applyLicensingDiffAdjustments } from "@/lib/transitionAdvisoryConfig";
import type { FeatureDiff, Plan } from "@/lib/types";

function transition(fromId: "e3" | "e5", toId = "f3") {
  const fromPlan = loadPlan(fromId)!;
  const toPlan = loadPlan(toId)!;
  const e5Plan = loadPlan("e5")!;
  const universalFeatures = new Map(
    loadAllPlans().flatMap((plan) => plan.features).map((feature) => [feature.id, feature]),
  );
  const rawDiff = computeDiff(fromPlan, toPlan, loadTiers(), universalFeatures);
  const diffs = applyLicensingDiffAdjustments(fromId, toId, rawDiff.features);
  return buildFrontlineBuyBackTransition({
    fromPlan,
    toPlan,
    e5Plan,
    diffs,
    catalog: loadFrontlineAddOnCatalog(),
  });
}

function statesByFeature(fromId: "e3" | "e5") {
  const result = transition(fromId)!;
  return Object.fromEntries(
    Object.entries(result.rows).map(([featureId, row]) => [featureId, row.state]),
  );
}

describe("buildFrontlineBuyBackTransition", () => {
  it("should classify the expected E3 to F3 mapped losses", () => {
    const states = statesByFeature("e3");
    const remediatedOrUnknown = Object.fromEntries(
      Object.entries(states).filter(([, state]) => state !== "not-restored"),
    );

    expect(remediatedOrUnknown).toEqual({
      "defender-endpoint-plan": "restored-above",
      "defender-office-plan": "restored-above",
      "defender-anti-phishing": "restored-above",
      "defender-safe-attachments": "restored-above",
      "defender-safe-links": "restored-above",
      "defender-xdr-portal": "restored-above",
      dlp: "restored-above",
      ediscovery: "restored-above",
      "archive-mailbox": "restored-exact",
      "litigation-hold": "restored-exact",
      "defender-security-exposure-mgmt": "not-confirmed",
      "inactive-mailboxes": "not-confirmed",
    });
  });

  it("should classify every mapped E5 to F3 loss as exactly restored", () => {
    const states = statesByFeature("e5");
    const expectedExact = [
      "defender-endpoint-plan",
      "defender-office-plan",
      "defender-anti-phishing",
      "defender-safe-attachments",
      "defender-safe-links",
      "defender-xdr-portal",
      "identity-pim",
      "identity-entra-id-protection",
      "identity-access-reviews",
      "identity-entitlement-management",
      "archive-mailbox",
      "litigation-hold",
      "dlp",
      "ediscovery",
      "azure-info-protection",
      "teams-phone",
    ];

    expect(expectedExact.map((id) => states[id])).toEqual(
      expectedExact.map(() => "restored-exact"),
    );
    expect(states["defender-security-exposure-mgmt"]).toBe("not-confirmed");
    expect(states["inactive-mailboxes"]).toBe("not-confirmed");
    expect(
      Object.values(states).filter((state) => state !== "not-restored"),
    ).toHaveLength(18);
  });

  it("should classify an unlisted loss as not restored", () => {
    expect(statesByFeature("e3")["office-mobile"]).toBe("not-restored");
  });

  it("should count each restoring add-on once for each transition", () => {
    expect(transition("e3")!.countedAddOnIds).toEqual([
      "f5-security",
      "f5-compliance",
    ]);
    expect(transition("e5")!.countedAddOnIds).toEqual([
      "f5-security",
      "f5-compliance",
      "teams-phone-flw",
    ]);
  });

  it("should not apply remediation to any other plan pair", () => {
    expect(transition("e3", "f1")).toBeNull();
  });

  it("should fail when a mapped lost feature is absent from E5", () => {
    const fromPlan = loadPlan("e3")!;
    const toPlan = loadPlan("f3")!;
    const e5Plan: Plan = {
      ...loadPlan("e5")!,
      features: loadPlan("e5")!.features.filter(
        ({ id }) => id !== "defender-endpoint-plan",
      ),
    };
    const diffs: FeatureDiff[] = [
      {
        feature: fromPlan.features.find(({ id }) => id === "defender-endpoint-plan")!,
        status: "lost",
      },
    ];

    expect(() =>
      buildFrontlineBuyBackTransition({
        fromPlan,
        toPlan,
        e5Plan,
        diffs,
        catalog: loadFrontlineAddOnCatalog(),
      }),
    ).toThrow(/defender-endpoint-plan.*E5/i);
  });

  it("should fail when E5 restores a mapped feature below the starting rank", () => {
    const fromPlan = loadPlan("e3")!;
    const toPlan = loadPlan("f3")!;
    const e5 = loadPlan("e5")!;
    const e5Plan: Plan = {
      ...e5,
      features: e5.features.map((feature) =>
        feature.id === "defender-endpoint-plan"
          ? { ...feature, limits: { ...feature.limits, _rank: "0" } }
          : feature,
      ),
    };
    const diffs: FeatureDiff[] = [
      {
        feature: fromPlan.features.find(({ id }) => id === "defender-endpoint-plan")!,
        status: "lost",
      },
    ];

    expect(() =>
      buildFrontlineBuyBackTransition({
        fromPlan,
        toPlan,
        e5Plan,
        diffs,
        catalog: loadFrontlineAddOnCatalog(),
      }),
    ).toThrow(/lower _rank/i);
  });
});

describe("getFrontlineBuyBackPricing", () => {
  it("should calculate the expected adjusted savings for every billing option", () => {
    const e3 = transition("e3")!;
    const e5 = transition("e5")!;

    expect(getFrontlineBuyBackPricing(e3, "annual-upfront").adjustedSaving).toBe(13);
    expect(getFrontlineBuyBackPricing(e3, "annual-monthly").adjustedSaving).toBe(13.65);
    expect(getFrontlineBuyBackPricing(e3, "monthly-term").adjustedSaving).toBe(15.6);
    expect(getFrontlineBuyBackPricing(e5, "annual-upfront").adjustedSaving).toBe(29);
    expect(getFrontlineBuyBackPricing(e5, "annual-monthly").adjustedSaving).toBe(30.45);
    expect(getFrontlineBuyBackPricing(e5, "monthly-term").adjustedSaving).toBe(34.8);
  });

  it("should report saving before cost when an add-on price is not confirmed", () => {
    const catalog = structuredClone(loadFrontlineAddOnCatalog()) as FrontlineAddOnCatalog;
    catalog.addOns[0].pricePerUserMonthlyTerm = null;
    const fromPlan = loadPlan("e3")!;
    const toPlan = loadPlan("f3")!;
    const rawDiff = computeDiff(fromPlan, toPlan, loadTiers());
    const result = buildFrontlineBuyBackTransition({
      fromPlan,
      toPlan,
      e5Plan: loadPlan("e5")!,
      diffs: rawDiff.features,
      catalog,
    })!;

    const pricing = getFrontlineBuyBackPricing(result, "monthly-term");

    expect(pricing.adjustedSaving).toBeNull();
    expect(pricing.savingBeforeAddOnCost).toBe(34.8);
    expect(pricing.hasUnconfirmedAddOnPrice).toBe(true);
  });
});
