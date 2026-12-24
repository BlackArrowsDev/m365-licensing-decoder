import { describe, it, expect } from "vitest";
import { computeDiff, parseNumericValue } from "@/lib/diff";
import type { Plan, Tier } from "@/lib/types";

const tiers: Tier[] = [
  { id: "basic", rank: 1 },
  { id: "plan1", rank: 2 },
  { id: "standard", rank: 3 },
  { id: "plan2", rank: 4 },
  { id: "premium", rank: 5 },
];

const makePlan = (overrides: Partial<Plan> = {}): Plan => ({
  id: "test-plan",
  name: "Test Plan",
  family: "business",
  maxUsers: 300,
  pricePerUser: 10,
  pricePerUserAnnualBilledMonthly: null,
  pricePerUserMonthlyTerm: null,
  features: [],
  ...overrides,
});

describe("computeDiff", () => {
  it("identifies gained features", () => {
    const from = makePlan({ id: "a", features: [] });
    const to = makePlan({
      id: "b",
      features: [
        { id: "intune", name: "Intune", category: "intune", tier: "plan1" },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features).toHaveLength(1);
    expect(diff.features[0].status).toBe("gained");
  });

  it("identifies lost features", () => {
    const from = makePlan({
      id: "a",
      features: [
        { id: "intune", name: "Intune", category: "intune", tier: "plan1" },
      ],
    });
    const to = makePlan({ id: "b", features: [] });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features).toHaveLength(1);
    expect(diff.features[0].status).toBe("lost");
  });

  it("should treat a feature as gained when from-tier is not-included and to-tier is included", () => {
    const from = makePlan({
      id: "a",
      features: [{ id: "sspr", name: "SSPR", category: "identity", tier: "not-included", limits: { _rank: "0" } }],
    });
    const to = makePlan({
      id: "b",
      features: [{ id: "sspr", name: "SSPR", category: "identity", tier: "entra-plan1" }],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0]?.status).toBe("gained");
  });

  it("should treat a feature as lost when from-tier is included and to-tier is not-included", () => {
    const from = makePlan({
      id: "a",
      features: [{ id: "sspr", name: "SSPR", category: "identity", tier: "entra-plan1", limits: { _rank: "1" } }],
    });
    const to = makePlan({
      id: "b",
      features: [{ id: "sspr", name: "SSPR", category: "identity", tier: "not-included", limits: { _rank: "0" } }],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0]?.status).toBe("lost");
  });

  it("should treat a feature as unchanged when both tiers are not-included", () => {
    const from = makePlan({
      id: "a",
      features: [{ id: "pim", name: "PIM", category: "identity", tier: "not-included", limits: { _rank: "0" } }],
    });
    const to = makePlan({
      id: "b",
      features: [{ id: "pim", name: "PIM", category: "identity", tier: "not-included", limits: { _rank: "0" } }],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0]?.status).toBe("unchanged");
  });

  it("should treat tier-only differences as unchanged when limits match", () => {
    const from = makePlan({
      id: "a",
      features: [{ id: "exchange", name: "Exchange", category: "email", tier: "plan1" }],
    });
    const to = makePlan({
      id: "b",
      features: [{ id: "exchange", name: "Exchange", category: "email", tier: "plan2" }],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features).toHaveLength(1);
    expect(diff.features[0].status).toBe("unchanged");
  });

  it("should treat tier-only downgrades as unchanged when limits match", () => {
    const from = makePlan({
      id: "a",
      features: [{ id: "exchange", name: "Exchange", category: "email", tier: "plan2" }],
    });
    const to = makePlan({
      id: "b",
      features: [{ id: "exchange", name: "Exchange", category: "email", tier: "plan1" }],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features).toHaveLength(1);
    expect(diff.features[0].status).toBe("unchanged");
  });

  it("identifies unchanged features", () => {
    const feature = {
      id: "teams",
      name: "Teams",
      category: "teams",
      tier: "standard",
    };
    const from = makePlan({ id: "a", features: [feature] });
    const to = makePlan({ id: "b", features: [feature] });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features).toHaveLength(1);
    expect(diff.features[0].status).toBe("unchanged");
  });

  it("identifies changed features when limits differ but tiers are equal", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "sharepoint",
          name: "SharePoint",
          category: "sharepoint",
          tier: "plan1",
          limits: { storage: "Custom Pool A" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "sharepoint",
          name: "SharePoint",
          category: "sharepoint",
          tier: "plan1",
          limits: { storage: "Custom Pool B" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features).toHaveLength(1);
    expect(diff.features[0].status).toBe("changed");
  });

  it("computes price delta", () => {
    const from = makePlan({ id: "a", pricePerUser: 6 });
    const to = makePlan({ id: "b", pricePerUser: 36 });
    const diff = computeDiff(from, to, tiers);
    expect(diff.priceDelta).toBe(30);
  });

  it("should ignore limits.note when classifying so documentation does not flip status", () => {
    const from = makePlan({
      id: "e3",
      features: [
        {
          id: "windows-edition",
          name: "Windows Edition Included",
          category: "windows",
          tier: "plan2",
          limits: { edition: "Windows 11 Enterprise" },
        },
        {
          id: "windows-autopatch",
          name: "Windows Autopatch",
          category: "windows",
          tier: "plan2",
        },
      ],
    });
    const to = makePlan({
      id: "f3",
      features: [
        {
          id: "windows-edition",
          name: "Windows Edition Included",
          category: "windows",
          tier: "plan2",
          limits: {
            edition: "Windows 11 Enterprise",
            note: "Parity note",
          },
        },
        {
          id: "windows-autopatch",
          name: "Windows Autopatch",
          category: "windows",
          tier: "plan2",
          limits: { note: "Eligible on F3" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features.find((f) => f.feature.id === "windows-edition")?.status).toBe(
      "unchanged",
    );
    expect(diff.features.find((f) => f.feature.id === "windows-autopatch")?.status).toBe(
      "unchanged",
    );
  });

  it("should upgrade when both sides define _rank and target rank is higher", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "archive-mailbox",
          name: "Archive",
          category: "email",
          tier: "plan1",
          limits: { archiveMailbox: "Auto-expanding", _rank: "1" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "archive-mailbox",
          name: "Archive",
          category: "email",
          tier: "plan2",
          limits: {
            archiveMailbox: "Up to 1.5 TB auto-expanding",
            _rank: "2",
          },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0]?.status).toBe("upgraded");
  });

  it("detects upgrade via limits when tiers match", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "onedrive",
          name: "OneDrive",
          category: "storage",
          tier: "plan1",
          limits: { storage: "1TB" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "onedrive",
          name: "OneDrive",
          category: "storage",
          tier: "plan1",
          limits: { storage: "Unlimited" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("upgraded");
  });

  /**
   * `tier: "addon"` means the entitlement is NOT included in the plan (it is
   * separately purchasable). For diff purposes it must behave like
   * "not-included": acquiring a bundled inclusion is "gained", losing one is
   * "lost", and add-on ↔ add-on is "unchanged" — never a rank comparison.
   * (Research: Audio Conferencing is included only at E5 tier; add-on below.)
   */
  it("should treat Audio Conferencing as gained when moving from add-on to bundled", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "teams-audio-conferencing",
          name: "Audio Conferencing",
          category: "teams",
          tier: "addon",
          limits: { _rank: "1" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "teams-audio-conferencing",
          name: "Audio Conferencing",
          category: "teams",
          tier: "standard",
          limits: { _rank: "2" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("gained");
  });

  it("should treat a bundled feature as lost when the destination only offers it as an add-on", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "defender-office-plan",
          name: "Defender for Office 365",
          category: "defender",
          tier: "plan1",
          limits: { plan: "Plan 1", _rank: "1" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "defender-office-plan",
          name: "Defender for Office 365",
          category: "defender",
          tier: "addon",
          limits: { plan: "Plan 1", _rank: "1" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("lost");
  });

  it("should treat add-on to add-on as unchanged", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "teams-phone",
          name: "Teams Phone",
          category: "teams",
          tier: "addon",
          limits: { _rank: "1" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "teams-phone",
          name: "Teams Phone",
          category: "teams",
          tier: "addon",
          limits: { _rank: "1" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("unchanged");
  });

  it("should treat not-included to add-on as unchanged", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "defender-office-plan",
          name: "Defender for Office 365",
          category: "defender",
          tier: "not-included",
          limits: { _rank: "0" },
        },
      ],
    });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "defender-office-plan",
          name: "Defender for Office 365",
          category: "defender",
          tier: "addon",
          limits: { plan: "Plan 1", _rank: "1" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("unchanged");
  });

  /**
   * A row that exists in only one plan but is marked not-included (or add-on)
   * must not fabricate a gain/loss — Enterprise-gated OS rows absent from
   * Business Basic/Standard YAML must not surface on within-Business moves.
   */
  it("should not mark a one-sided not-included feature as lost", () => {
    const from = makePlan({
      id: "a",
      features: [
        {
          id: "windows-credential-guard",
          name: "Credential Guard",
          category: "windows",
          tier: "not-included",
        },
      ],
    });
    const to = makePlan({ id: "b", features: [] });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("unchanged");
  });

  it("should not mark a one-sided not-included feature as gained", () => {
    const from = makePlan({ id: "a", features: [] });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "windows-credential-guard",
          name: "Credential Guard",
          category: "windows",
          tier: "not-included",
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("unchanged");
  });

  it("should not mark a one-sided add-on feature as gained", () => {
    const from = makePlan({ id: "a", features: [] });
    const to = makePlan({
      id: "b",
      features: [
        {
          id: "teams-phone",
          name: "Teams Phone",
          category: "teams",
          tier: "addon",
          limits: { _rank: "1" },
        },
      ],
    });
    const diff = computeDiff(from, to, tiers);
    expect(diff.features[0].status).toBe("unchanged");
  });
});

describe("parseNumericValue", () => {
  it("parses GB values", () => {
    expect(parseNumericValue("50GB")).toBe(50);
    expect(parseNumericValue("100GB")).toBe(100);
  });

  it("parses TB values", () => {
    expect(parseNumericValue("1TB")).toBe(1024);
  });

  it("parses plain numbers", () => {
    expect(parseNumericValue("300")).toBe(300);
  });

  it("returns null for Unlimited", () => {
    expect(parseNumericValue("Unlimited")).toBeNull();
  });

  it("returns undefined for unparseable strings", () => {
    expect(parseNumericValue("Custom Pool A")).toBeUndefined();
  });
});
