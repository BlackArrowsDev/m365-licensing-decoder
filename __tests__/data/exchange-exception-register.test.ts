import { describe, it, expect, beforeEach } from "vitest";
import { computeDiff } from "@/lib/diff";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import type { Feature, Plan } from "@/lib/types";
import {
  buildRowCueLookup,
  resetTransitionAdvisoryCacheForTests,
  rowCueLookupKey,
} from "@/lib/transitionAdvisoryConfig";

const F3_DELEGATE_NOTE =
  "The F3 user can access other mailboxes, but they cannot have delegates access their F3 mailbox.";

function planById(plans: Plan[], id: string): Plan {
  const plan = plans.find((p) => p.id === id);
  expect(plan, `missing plan ${id}`).toBeDefined();
  return plan!;
}

function feature(plan: Plan, id: string): Feature {
  const found = plan.features.find((f) => f.id === id);
  expect(found, `${plan.id} missing feature ${id}`).toBeDefined();
  return found!;
}

function expectEmailRow(row: Feature, name: string): void {
  expect(row.name).toBe(name);
  expect(row.category).toBe("email");
}

function expectIncluded(plan: Plan, id: string): void {
  expect(feature(plan, id).tier).toBe("standard");
}

function expectNotIncluded(plan: Plan, id: string): void {
  expect(feature(plan, id).tier).toBe("not-included");
}

describe("Exchange exception-register feature rows", () => {
  const plans = loadAllPlans();
  const tiers = loadTiers();
  const businessBasic = planById(plans, "business-basic");
  const businessStandard = planById(plans, "business-standard");
  const businessPremium = planById(plans, "business-premium");
  const e1 = planById(plans, "e1");
  const e3 = planById(plans, "e3");
  const e5 = planById(plans, "e5");
  const f3 = planById(plans, "f3");
  const f1 = planById(plans, "f1");

  const mailboxPlans = [
    businessBasic,
    businessStandard,
    businessPremium,
    e1,
    e3,
    e5,
    f3,
  ];

  it("should omit the four mailbox-dependent rows on F1", () => {
    const ids = [
      "purview-message-encryption-basic",
      "manual-retention-policies",
      "exchange-delegate-access",
      "microsoft-365-groups-exchange",
    ];
    for (const id of ids) {
      expect(
        f1.features.find((f) => f.id === id),
        `F1 must not list ${id}`,
      ).toBeUndefined();
    }
  });

  it("should encode Purview Message Encryption (Basic) as included except on E1", () => {
    for (const plan of mailboxPlans) {
      const row = feature(plan, "purview-message-encryption-basic");
      expectEmailRow(row, "Microsoft Purview Message Encryption (Basic)");
    }
    expectIncluded(businessBasic, "purview-message-encryption-basic");
    expectIncluded(businessStandard, "purview-message-encryption-basic");
    expectIncluded(businessPremium, "purview-message-encryption-basic");
    expectNotIncluded(e1, "purview-message-encryption-basic");
    expectIncluded(e3, "purview-message-encryption-basic");
    expectIncluded(e5, "purview-message-encryption-basic");
    expectIncluded(f3, "purview-message-encryption-basic");
  });

  it("should encode manual retention policies as included from Business Premium and E1 up", () => {
    for (const plan of mailboxPlans) {
      const row = feature(plan, "manual-retention-policies");
      expectEmailRow(row, "Manual retention policies, labels and tags");
    }
    expectNotIncluded(businessBasic, "manual-retention-policies");
    expectNotIncluded(businessStandard, "manual-retention-policies");
    expectIncluded(businessPremium, "manual-retention-policies");
    expectIncluded(e1, "manual-retention-policies");
    expectIncluded(e3, "manual-retention-policies");
    expectIncluded(e5, "manual-retention-policies");
    expectIncluded(f3, "manual-retention-policies");
  });

  it("should encode Microsoft 365 Groups (Exchange) as included on mailbox plans", () => {
    for (const plan of mailboxPlans) {
      const row = feature(plan, "microsoft-365-groups-exchange");
      expectEmailRow(row, "Microsoft 365 Groups (Exchange)");
      expect(row.tier).toBe("standard");
    }
  });

  it("should carry the F3 delegate-access qualification as a note, not a rounded value", () => {
    for (const plan of [businessBasic, businessStandard, businessPremium, e1, e3, e5]) {
      const row = feature(plan, "exchange-delegate-access");
      expectEmailRow(row, "Delegate access");
      expect(row.tier).toBe("standard");
      expect(row.limits?.note).toBeUndefined();
      expect(row.asymmetric).toBeUndefined();
    }

    const f3Row = feature(f3, "exchange-delegate-access");
    expectEmailRow(f3Row, "Delegate access");
    expect(f3Row.asymmetric).toBe(true);
    expect(f3Row.tier).not.toBe("not-included");
    expect(f3Row.tier).not.toBe("addon");
    expect(f3Row.limits?.note).toBe(F3_DELEGATE_NOTE);
  });

  it("should compute Business Standard to Office 365 E1 as a loss of basic message encryption", () => {
    const diff = computeDiff(businessStandard, e1, tiers);
    const row = diff.features.find(
      (f) => f.feature.id === "purview-message-encryption-basic",
    );
    expect(row?.status).toBe("lost");
  });

  describe("Business Standard → E1 impact copy for basic message encryption", () => {
    beforeEach(() => {
      resetTransitionAdvisoryCacheForTests();
    });

    it("should populate user and admin impact when the encryption row is lost", () => {
      const lookup = buildRowCueLookup("business-standard", "e1");
      const cue = lookup[rowCueLookupKey("purview-message-encryption-basic", "lost")];

      expect(cue).toBeDefined();
      expect(cue?.severity).toBe("high");
      expect(cue?.impactType).toBe("mixed");
      expect(cue?.userFacingNote).toMatch(/Encrypt|Do Not Forward/i);
      expect(cue?.adminFacingNote).toMatch(/mail flow|transport rule|Azure Information Protection/i);
      expect(cue?.complianceFacingNote).toMatch(/PII|PHI|confidential/i);
    });

    it("should flag Business Standard to E1 as a counterintuitive encryption regression", () => {
      const lookup = buildRowCueLookup("business-standard", "e1");
      const cue = lookup[rowCueLookupKey("purview-message-encryption-basic", "lost")];

      expect(cue?.isRegression).toBe(true);
      expect(cue?.rowNote).toMatch(/Office 365 E1/i);
    });

    it("should keep the same library notes on other plans to E1 without the Standard regression flag", () => {
      const lookup = buildRowCueLookup("business-basic", "e1");
      const cue = lookup[rowCueLookupKey("purview-message-encryption-basic", "lost")];

      expect(cue?.severity).toBe("high");
      expect(cue?.userFacingNote).toMatch(/Encrypt|Do Not Forward/i);
      expect(cue?.isRegression).toBe(false);
      expect(cue?.rowNote).toBe("");
    });

    it("should list Business Basic as a qualifying SKU on Basic to E1", () => {
      const lookup = buildRowCueLookup("business-basic", "e1");
      const cue = lookup[rowCueLookupKey("purview-message-encryption-basic", "lost")];

      expect(cue?.adminFacingNote).toMatch(/Business Basic/);
    });

    it("should qualify ordinary-mail guidance so F1 losses are not told mail still sends", () => {
      const lookup = buildRowCueLookup("business-basic", "f1");
      const cue = lookup[rowCueLookupKey("purview-message-encryption-basic", "lost")];
      const userNote = cue?.userFacingNote ?? "";
      const ordinaryMailAt = userNote.search(/ordinary mail still sends/i);

      expect(cue).toBeDefined();
      expect(ordinaryMailAt).toBeGreaterThan(-1);
      expect(userNote.slice(0, ordinaryMailAt)).toMatch(/mailbox|destination/i);
      expect(userNote).toMatch(/no mailbox|cannot send/i);
      expect(cue?.adminFacingNote).toMatch(/Business Basic/);
      expect(cue?.adminFacingNote).toMatch(/F1|no mailbox/i);
    });
  });

  it("should compute Business Basic and Business Standard to Business Premium as a gain of manual retention policies", () => {
    const fromBasic = computeDiff(businessBasic, businessPremium, tiers);
    const fromStandard = computeDiff(businessStandard, businessPremium, tiers);
    expect(
      fromBasic.features.find((f) => f.feature.id === "manual-retention-policies")
        ?.status,
    ).toBe("gained");
    expect(
      fromStandard.features.find((f) => f.feature.id === "manual-retention-policies")
        ?.status,
    ).toBe("gained");
  });
});
