import { describe, expect, it } from "vitest";
import { computeDiff } from "@/lib/diff";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import { getResearchCallouts } from "@/lib/transitionResearch";

const DEVICE_LIMIT =
  "Limited to devices with integrated screens smaller than 10.9 inches.";
const ELIGIBILITY_HEADING = "Confirm Frontline licence eligibility";
const ELIGIBILITY_BODY =
  "Frontline Worker licences can only be assigned to users who meet at least one of Microsoft's four eligibility conditions. The common paths are a primary device with a single screen smaller than 10.9 inches, or a primary work device shared with other licensed Frontline Worker users. Confirm which users qualify before you plan the move. A desk-based worker on a large single-user device does not qualify.";

describe("F-plan device limits and licence eligibility", () => {
  const plans = loadAllPlans();
  const tiers = loadTiers();

  it("should apply the mobile app device limit to F1 and F3", () => {
    for (const planId of ["f1", "f3"]) {
      const plan = plans.find(({ id }) => id === planId);
      const mobileApps = plan?.features.find(({ id }) => id === "office-mobile");

      expect(mobileApps?.limits?.deviceLimit, planId).toBe(DEVICE_LIMIT);
    }
  });

  it("should show the mobile app device limit in an E3 to F3 comparison", () => {
    const e3 = plans.find(({ id }) => id === "e3")!;
    const f3 = plans.find(({ id }) => id === "f3")!;
    const mobileApps = computeDiff(e3, f3, tiers).features.find(
      ({ feature }) => feature.id === "office-mobile",
    );

    expect(mobileApps?.status).toBe("downgraded");
    expect(mobileApps?.feature.limits?.deviceLimit).toBeUndefined();
    expect(mobileApps?.targetFeature?.limits?.deviceLimit).toBe(DEVICE_LIMIT);
  });

  it("should classify every non-Frontline to F-plan mobile app change as a downgrade", () => {
    const sourcePlans = plans.filter(({ family }) => family !== "frontline");

    for (const sourcePlan of sourcePlans) {
      for (const targetPlanId of ["f1", "f3"]) {
        const targetPlan = plans.find(({ id }) => id === targetPlanId)!;
        const mobileApps = computeDiff(sourcePlan, targetPlan, tiers).features.find(
          ({ feature }) => feature.id === "office-mobile",
        );

        expect(mobileApps?.status, `${sourcePlan.id} > ${targetPlanId}`).toBe(
          "downgraded",
        );
        expect(mobileApps?.targetFeature?.limits?.deviceLimit).toBe(DEVICE_LIMIT);
      }
    }
  });

  it("should keep mobile app access unchanged between non-Frontline plans", () => {
    const sourcePlans = plans.filter(({ family }) => family !== "frontline");

    for (const fromPlan of sourcePlans) {
      for (const toPlan of sourcePlans) {
        const mobileApps = computeDiff(fromPlan, toPlan, tiers).features.find(
          ({ feature }) => feature.id === "office-mobile",
        );

        expect(mobileApps?.status, `${fromPlan.id} > ${toPlan.id}`).toBe(
          "unchanged",
        );
      }
    }
  });

  it("should add a separate eligibility advisory to every transition into Frontline", () => {
    const sourcePlanIds = plans
      .filter(({ family }) => family !== "frontline")
      .map(({ id }) => id);

    for (const fromPlanId of sourcePlanIds) {
      for (const toPlanId of ["f1", "f3"]) {
        const eligibilityCallouts = getResearchCallouts(
          fromPlanId,
          toPlanId,
        ).filter(({ heading }) => heading === ELIGIBILITY_HEADING);

        expect(eligibilityCallouts, `${fromPlanId} > ${toPlanId}`).toEqual([
          {
            severity: "critical",
            heading: ELIGIBILITY_HEADING,
            body: ELIGIBILITY_BODY,
          },
        ]);
      }
    }
  });

  it("should keep the E3 to F3 feature limit and eligibility advisory distinct", () => {
    const eligibility = getResearchCallouts("e3", "f3").find(
      ({ heading }) => heading === ELIGIBILITY_HEADING,
    );

    expect(eligibility?.body).toBe(ELIGIBILITY_BODY);
    expect(eligibility?.body).not.toContain("Microsoft 365 mobile apps");
  });
});
