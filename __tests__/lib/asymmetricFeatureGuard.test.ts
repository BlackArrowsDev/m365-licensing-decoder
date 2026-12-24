import { describe, it, expect } from "vitest";
import {
  ASYMMETRIC_COLLAPSE_MESSAGE,
  validateAsymmetricFeatures,
} from "@/lib/asymmetricFeatureGuard";
import { loadAllPlans } from "@/lib/plans";
import type { Feature, Plan } from "@/lib/types";

const QUALIFICATION =
  "The F3 user can access other mailboxes, but they cannot have delegates access their F3 mailbox.";

function feature(overrides: Partial<Feature> = {}): Feature {
  return {
    id: "exchange-delegate-access",
    name: "Delegate access",
    category: "email",
    tier: "standard",
    ...overrides,
  };
}

function planWith(features: Feature[]): Plan {
  return {
    id: "f3",
    name: "Microsoft 365 F3",
    family: "frontline",
    maxUsers: null,
    pricePerUser: 10,
    pricePerUserAnnualBilledMonthly: 10.5,
    pricePerUserMonthlyTerm: 12,
    features,
  };
}

describe("validateAsymmetricFeatures", () => {
  it("should pass a feature marked asymmetric with its qualification intact", () => {
    const plans = [
      planWith([
        feature({
          asymmetric: true,
          limits: { note: QUALIFICATION },
        }),
      ]),
    ];

    expect(validateAsymmetricFeatures(plans)).toEqual([]);
  });

  it("should fail when an asymmetric feature is collapsed to included", () => {
    const plans = [planWith([feature({ asymmetric: true, tier: "standard" })])];
    const errors = validateAsymmetricFeatures(plans);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("f3/exchange-delegate-access");
    expect(errors[0]).toContain(ASYMMETRIC_COLLAPSE_MESSAGE);
  });

  it("should fail when an asymmetric feature is collapsed to not-included", () => {
    const plans = [
      planWith([feature({ asymmetric: true, tier: "not-included" })]),
    ];
    const errors = validateAsymmetricFeatures(plans);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("f3/exchange-delegate-access");
    expect(errors[0]).toContain(ASYMMETRIC_COLLAPSE_MESSAGE);
    expect(errors[0]).toMatch(/wrong answer for users/i);
  });

  it("should fail when an asymmetric feature is marked not-included even if a note remains", () => {
    const plans = [
      planWith([
        feature({
          asymmetric: true,
          tier: "not-included",
          limits: { note: QUALIFICATION },
        }),
      ]),
    ];
    const errors = validateAsymmetricFeatures(plans);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(ASYMMETRIC_COLLAPSE_MESSAGE);
  });

  it("should pass an ordinary feature with a plain value and no asymmetry marker", () => {
    const plans = [
      planWith([
        feature({ id: "mailbox-size", name: "Mailbox Size", tier: "kiosk" }),
        feature({
          id: "archive-mailbox",
          name: "Archive Mailbox",
          tier: "not-included",
        }),
      ]),
    ];

    expect(validateAsymmetricFeatures(plans)).toEqual([]);
  });

  it("should pass the live catalog with only F3 delegate access marked asymmetric", () => {
    const plans = loadAllPlans();
    expect(validateAsymmetricFeatures(plans)).toEqual([]);

    const marked = plans.flatMap((plan) =>
      plan.features
        .filter((row) => row.asymmetric === true)
        .map((row) => `${plan.id}/${row.id}`),
    );

    expect(marked).toEqual(["f3/exchange-delegate-access"]);
  });
});
