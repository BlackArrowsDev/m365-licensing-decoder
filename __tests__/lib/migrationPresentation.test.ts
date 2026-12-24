import { describe, it, expect } from "vitest";
import {
  assessMigrationRisk,
  computeMigrationRiskScoreV1,
  formatLimitValues,
  formatPriceDelta,
  formatUsd,
  getDifferencePresentation,
  groupDiffsByCategory,
  MIGRATION_RISK_SCORING_V1,
  migrationRiskLevelFromScoreV1,
  resolveFeatureEnds,
  shortPlanName,
} from "@/lib/migrationPresentation";
import type { DiffStatus } from "@/lib/types";
import type { Category, FeatureDiff, MigrationDiff, Plan } from "@/lib/types";

const makePlan = (overrides: Partial<Plan> = {}): Plan => ({
  id: "a",
  name: "Plan A",
  family: "business",
  maxUsers: 300,
  pricePerUser: 10,
  pricePerUserAnnualBilledMonthly: null,
  pricePerUserMonthlyTerm: null,
  features: [],
  ...overrides,
});

describe("shortPlanName", () => {
  it("should strip Microsoft 365 prefix when present", () => {
    expect(shortPlanName({ name: "Microsoft 365 Business Basic" } as Plan)).toBe(
      "Business Basic",
    );
  });

  it("should return short name for E3 style titles", () => {
    expect(shortPlanName({ name: "Microsoft 365 E3" } as Plan)).toBe("E3");
  });

  it("should strip Office 365 prefix for E1", () => {
    expect(shortPlanName({ name: "Office 365 E1" } as Plan)).toBe("E1");
  });
});

describe("formatUsd", () => {
  it("should format currency with two decimals", () => {
    expect(formatUsd(6)).toBe("$6.00");
    expect(formatUsd(36.5)).toBe("$36.50");
  });
});

describe("formatLimitValues", () => {
  it("should omit underscore-prefixed keys used for diff ranking only", () => {
    const f = {
      id: "x",
      name: "X",
      category: "email",
      tier: "plan1",
      limits: { archiveMailbox: "Auto-expanding", _rank: "1" },
    };
    expect(formatLimitValues(f)).toEqual(["Auto-expanding"]);
  });

  it("should omit limits.note so catalog commentary does not fill the cell", () => {
    const f = {
      id: "windows-edition",
      name: "Windows Edition Included",
      category: "windows",
      tier: "plan2",
      limits: { edition: "Windows 11 Enterprise", note: "Parity note" },
    };
    expect(formatLimitValues(f)).toEqual(["Windows 11 Enterprise"]);
  });
});

describe("resolveFeatureEnds", () => {
  it("should keep both sides when a gained row has a target feature", () => {
    const from = {
      id: "windows-ltsc",
      name: "Windows Enterprise LTSC",
      category: "windows",
      tier: "not-included",
    };
    const to = {
      id: "windows-ltsc",
      name: "Windows Enterprise LTSC",
      category: "windows",
      tier: "plan2",
    };
    const ends = resolveFeatureEnds({
      feature: from,
      targetFeature: to,
      status: "gained",
    });
    expect(ends.fromFeature).toBe(from);
    expect(ends.toFeature).toBe(to);
  });

  it("should treat one-sided gained as appearing only on the target", () => {
    const to = {
      id: "intune-mdm",
      name: "MDM",
      category: "intune",
      tier: "plan1",
    };
    const ends = resolveFeatureEnds({ feature: to, status: "gained" });
    expect(ends.fromFeature).toBeUndefined();
    expect(ends.toFeature).toBe(to);
  });

  it("should keep both sides when a lost row has a target feature", () => {
    const from = {
      id: "windows-ltsc",
      name: "Windows Enterprise LTSC",
      category: "windows",
      tier: "plan2",
    };
    const to = {
      id: "windows-ltsc",
      name: "Windows Enterprise LTSC",
      category: "windows",
      tier: "not-included",
    };
    const ends = resolveFeatureEnds({
      feature: from,
      targetFeature: to,
      status: "lost",
    });
    expect(ends.fromFeature).toBe(from);
    expect(ends.toFeature).toBe(to);
  });
});

describe("getDifferencePresentation", () => {
  const cases: { status: DiffStatus; label: string }[] = [
    { status: "gained", label: "Upgrade" },
    { status: "upgraded", label: "Upgrade" },
    { status: "lost", label: "Breaking" },
    { status: "downgraded", label: "Downgrade" },
    { status: "changed", label: "Limits differ" },
    { status: "unchanged", label: "No change" },
  ];

  it("should use base44-style labels for diff column", () => {
    for (const { status, label } of cases) {
      const pres = getDifferencePresentation(status);
      expect(pres.label).toBe(label);
    }
  });
});

describe("formatPriceDelta", () => {
  it("should show signed delta with cents", () => {
    expect(formatPriceDelta(30)).toBe("(+$30.00)");
    expect(formatPriceDelta(-5)).toBe("($5.00)");
  });
});

describe("computeMigrationRiskScoreV1", () => {
  it("should apply documented weights for lost, downgraded, and changed", () => {
    const w = MIGRATION_RISK_SCORING_V1;
    expect(computeMigrationRiskScoreV1(1, 0, 0, 0)).toBe(w.weightLost);
    expect(computeMigrationRiskScoreV1(0, 2, 0, 0)).toBe(2 * w.weightDowngraded);
    expect(computeMigrationRiskScoreV1(0, 0, 7, 0)).toBe(7 * w.weightChanged);
  });

  it("should cap score at 100 before pure-addition rule", () => {
    expect(computeMigrationRiskScoreV1(5, 0, 0, 0)).toBe(100);
  });

  it("should cap score when only gains with no losses or downgrades", () => {
    expect(computeMigrationRiskScoreV1(0, 0, 10, 1)).toBe(
      MIGRATION_RISK_SCORING_V1.pureAdditionScoreCap,
    );
    expect(computeMigrationRiskScoreV1(0, 0, 0, 3)).toBe(0);
  });
});

describe("migrationRiskLevelFromScoreV1", () => {
  it("should return high when score meets band or breaking count is high", () => {
    const b = MIGRATION_RISK_SCORING_V1;
    expect(migrationRiskLevelFromScoreV1(b.bandHighScoreMin, 0, 0)).toBe("high");
    expect(migrationRiskLevelFromScoreV1(0, b.highIfBreakingAtLeast, 0)).toBe("high");
  });

  it("should return medium when score, single breaking, or two downgrades", () => {
    const b = MIGRATION_RISK_SCORING_V1;
    expect(migrationRiskLevelFromScoreV1(b.bandMediumScoreMin, 0, 0)).toBe("medium");
    expect(migrationRiskLevelFromScoreV1(10, 1, 0)).toBe("medium");
    expect(migrationRiskLevelFromScoreV1(10, 0, b.mediumIfDowngradesAtLeast)).toBe("medium");
  });

  it("should return low below medium thresholds", () => {
    expect(migrationRiskLevelFromScoreV1(34, 0, 1)).toBe("low");
  });
});

describe("assessMigrationRisk", () => {
  it("should return low risk when nothing is lost or downgraded", () => {
    const diff: MigrationDiff = {
      from: makePlan(),
      to: makePlan({ id: "b", pricePerUser: 12 }),
      priceDelta: 2,
      features: [
        {
          feature: { id: "x", name: "X", category: "email", tier: "plan1" },
          status: "gained",
        },
      ],
    };
    const r = assessMigrationRisk(diff);
    expect(r.level).toBe("low");
    expect(r.score).toBe(0);
    expect(r.additions).toBe(1);
    expect(r.breaking).toBe(0);
    expect(r.downgrades).toBe(0);
    expect(r.message).toMatch(/low risk/i);
    expect(r.message).not.toContain("—");
  });

  it("should elevate risk when features are lost", () => {
    const diff: MigrationDiff = {
      from: makePlan(),
      to: makePlan({ id: "b", features: [] }),
      priceDelta: 0,
      features: [
        {
          feature: { id: "gone", name: "Gone", category: "email", tier: "plan1" },
          status: "lost",
        },
      ],
    };
    const r = assessMigrationRisk(diff);
    expect(r.breaking).toBe(1);
    expect(r.score).toBe(MIGRATION_RISK_SCORING_V1.weightLost);
    expect(r.level === "high" || r.level === "medium").toBe(true);
    expect(r.message).not.toContain("—");
  });

  it("should ignore upgraded and unchanged rows in the V1 score", () => {
    const diff: MigrationDiff = {
      from: makePlan(),
      to: makePlan({ id: "b" }),
      priceDelta: 0,
      features: [
        {
          feature: { id: "u", name: "U", category: "email", tier: "plan1" },
          status: "upgraded",
          targetFeature: { id: "u", name: "U", category: "email", tier: "plan2" },
        },
        {
          feature: { id: "n", name: "N", category: "email", tier: "plan1" },
          status: "unchanged",
          targetFeature: { id: "n", name: "N", category: "email", tier: "plan1" },
        },
      ],
    };
    const r = assessMigrationRisk(diff);
    expect(r.score).toBe(0);
    expect(r.level).toBe("low");
  });
});

describe("groupDiffsByCategory", () => {
  const categories: Category[] = [
    { id: "email", name: "Email", sortOrder: 1 },
    { id: "teams", name: "Teams", sortOrder: 2 },
    { id: "analytics", name: "Analytics", sortOrder: 3 },
  ];

  it("should order groups by category sortOrder and include empty categories", () => {
    const diffs: FeatureDiff[] = [
      {
        feature: { id: "t", name: "Teams", category: "teams", tier: "standard" },
        status: "unchanged",
        targetFeature: {
          id: "t",
          name: "Teams",
          category: "teams",
          tier: "standard",
        },
      },
      {
        feature: { id: "e", name: "Ex", category: "email", tier: "plan1" },
        status: "unchanged",
        targetFeature: {
          id: "e",
          name: "Ex",
          category: "email",
          tier: "plan1",
        },
      },
    ];
    const groups = groupDiffsByCategory(diffs, categories);
    expect(groups.map((g) => g.category.id)).toEqual(["email", "teams", "analytics"]);
    expect(groups.find((g) => g.category.id === "analytics")?.diffs).toEqual([]);
  });

  it("should sort email category diffs by product-defined order", () => {
    const categories: Category[] = [{ id: "email", name: "Email", sortOrder: 1 }];
    const diffs: FeatureDiff[] = [
      {
        feature: { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
        status: "unchanged",
        targetFeature: {
          id: "litigation-hold",
          name: "LH",
          category: "email",
          tier: "not-included",
        },
      },
      {
        feature: { id: "mailbox-size", name: "Mailbox", category: "email", tier: "plan1" },
        status: "unchanged",
        targetFeature: {
          id: "mailbox-size",
          name: "Mailbox",
          category: "email",
          tier: "plan1",
        },
      },
    ];
    const groups = groupDiffsByCategory(diffs, categories);
    expect(groups[0]?.diffs.map((d) => d.feature.id)).toEqual(["mailbox-size", "litigation-hold"]);
  });

  it("should sort teams category diffs with core Teams before Shifts", () => {
    const categories: Category[] = [{ id: "teams", name: "Teams", sortOrder: 1 }];
    const diffs: FeatureDiff[] = [
      {
        feature: { id: "microsoft-shifts", name: "Shifts", category: "teams", tier: "standard" },
        status: "unchanged",
        targetFeature: {
          id: "microsoft-shifts",
          name: "Shifts",
          category: "teams",
          tier: "standard",
        },
      },
      {
        feature: {
          id: "teams-chat-presence",
          name: "Chat & Presence",
          category: "teams",
          tier: "standard",
        },
        status: "unchanged",
        targetFeature: {
          id: "teams-chat-presence",
          name: "Chat & Presence",
          category: "teams",
          tier: "standard",
        },
      },
    ];
    const groups = groupDiffsByCategory(diffs, categories);
    expect(groups[0]?.diffs.map((d) => d.feature.id)).toEqual([
      "teams-chat-presence",
      "microsoft-shifts",
    ]);
  });
});
