import { describe, it, expect } from "vitest";
import {
  categoryHeaderInclusionPresentation,
  categoryInclusionHoverCopy,
  CATEGORY_INCLUSION_HOVER_COPY,
  inclusionBadgePresentation,
  mergeInclusionKinds,
  rollupCategoryDiffStatus,
  subRowKindForComparisonColumn,
  summarizeCategoryInclusionForMigrationColumn,
  summarizeCategoryInclusionForPlan,
  summarizeFeatureInclusion,
  summarizeFeatureInclusionForSubRow,
} from "@/lib/categoryRowSummary";
import type { FeatureDiff, Plan, Tier } from "@/lib/types";

const tiers: Tier[] = [
  { id: "basic", rank: 1 },
  { id: "plan1", rank: 2 },
  { id: "standard", rank: 3 },
  { id: "plan2", rank: 4 },
];

describe("mergeInclusionKinds", () => {
  it("should return included if either side is included", () => {
    expect(mergeInclusionKinds("not-included", "included")).toBe("included");
    expect(mergeInclusionKinds("included", "partial")).toBe("included");
  });

  it("should return partial when best of the two is partial", () => {
    expect(mergeInclusionKinds("not-included", "partial")).toBe("partial");
  });
});

describe("summarizeFeatureInclusion", () => {
  it("should return not-included for not-included tier id", () => {
    const f = { id: "lh", name: "LH", category: "email", tier: "not-included" };
    expect(summarizeFeatureInclusion(f, tiers)).toBe("not-included");
  });

  it("should return not-included for undefined feature", () => {
    expect(summarizeFeatureInclusion(undefined, tiers)).toBe("not-included");
  });

  it("should return partial for basic tier", () => {
    const f = { id: "w", name: "Web", category: "productivity", tier: "basic" };
    expect(summarizeFeatureInclusion(f, tiers)).toBe("partial");
  });

  it("should return included for plan1 tier", () => {
    const f = { id: "e", name: "Exchange", category: "email", tier: "plan1" };
    expect(summarizeFeatureInclusion(f, tiers)).toBe("included");
  });

  it("should return addon for addon tier id", () => {
    const f = { id: "a", name: "A", category: "security", tier: "addon" };
    expect(summarizeFeatureInclusion(f, tiers)).toBe("addon");
  });

  it("should return included-limited for entra-free tier id", () => {
    const f = { id: "mfa", name: "MFA", category: "identity", tier: "entra-free" };
    expect(summarizeFeatureInclusion(f, tiers)).toBe("included-limited");
  });

  it("should return entra-plan1 for entra-plan1 tier id", () => {
    const f = { id: "ca", name: "CA", category: "identity", tier: "entra-plan1" };
    expect(summarizeFeatureInclusion(f, tiers)).toBe("entra-plan1");
  });

  it("should return partial for read-only tier so category rollup stays restricted", () => {
    const f = {
      id: "office-web",
      name: "Office for the Web",
      category: "productivity",
      tier: "read-only",
    };
    expect(summarizeFeatureInclusion(f, [...tiers, { id: "read-only", rank: 0.5 }])).toBe(
      "partial",
    );
  });
});

describe("summarizeFeatureInclusionForSubRow", () => {
  it("should treat basic and entra-free tiers as fully included (green icon path)", () => {
    expect(
      summarizeFeatureInclusionForSubRow({
        id: "w",
        name: "Web",
        category: "productivity",
        tier: "basic",
      }),
    ).toBe("included");
    expect(
      summarizeFeatureInclusionForSubRow({
        id: "mfa",
        name: "MFA",
        category: "identity",
        tier: "entra-free",
      }),
    ).toBe("included");
  });

  it("should return partial only when limits mark sub-row as partial", () => {
    expect(
      summarizeFeatureInclusionForSubRow({
        id: "x",
        name: "X",
        category: "c",
        tier: "standard",
        limits: { _subRowInclusion: "partial" },
      }),
    ).toBe("partial");
  });

  it("should return read-only for the read-only tier", () => {
    expect(
      summarizeFeatureInclusionForSubRow({
        id: "office-web",
        name: "Office for the Web",
        category: "productivity",
        tier: "read-only",
      }),
    ).toBe("read-only");
  });
});

describe("subRowKindForComparisonColumn", () => {
  const included = {
    id: "defender-security-exposure-mgmt",
    name: "Security Exposure Management",
    category: "defender",
    tier: "plan1",
    limits: { _rank: "1" },
  };

  it("should mark the destination as reduced when depth is downgraded", () => {
    expect(subRowKindForComparisonColumn(included, { status: "downgraded", column: "from" })).toBe(
      "included",
    );
    expect(subRowKindForComparisonColumn(included, { status: "downgraded", column: "to" })).toBe(
      "reduced",
    );
  });

  it("should mark the source as reduced when depth is upgraded", () => {
    expect(subRowKindForComparisonColumn(included, { status: "upgraded", column: "from" })).toBe(
      "reduced",
    );
    expect(subRowKindForComparisonColumn(included, { status: "upgraded", column: "to" })).toBe(
      "included",
    );
  });

  it("should not mark absent rows as reduced", () => {
    expect(
      subRowKindForComparisonColumn(
        { id: "x", name: "X", category: "c", tier: "not-included" },
        { status: "downgraded", column: "to" },
      ),
    ).toBe("not-included");
  });

  it("should keep included when the weaker side already shows a quota", () => {
    const mailbox = {
      id: "mailbox-size",
      name: "Mailbox Size",
      category: "email",
      tier: "kiosk",
      limits: { mailboxSize: "2 GB" },
    };
    expect(
      subRowKindForComparisonColumn(mailbox, { status: "downgraded", column: "to" }),
    ).toBe("included");
  });
});

describe("inclusionBadgePresentation", () => {
  it("should label read-only with the partial colour treatment", () => {
    const readOnly = inclusionBadgePresentation("read-only");
    const partial = inclusionBadgePresentation("partial");
    expect(readOnly.label).toBe("Read-only");
    expect(readOnly.className).toBe(partial.className);
  });

  it("should label reduced with the partial colour treatment", () => {
    const reduced = inclusionBadgePresentation("reduced");
    const partial = inclusionBadgePresentation("partial");
    expect(reduced.label).toBe("Reduced");
    expect(reduced.className).toBe(partial.className);
  });
});

describe("categoryHeaderInclusionPresentation", () => {
  it("should map Entra tier rollup kinds to Included parent badge", () => {
    const free = categoryHeaderInclusionPresentation("included-limited");
    expect(free.label).toBe("Included");
    expect(free.className).toContain("var(--brand-fill)");
    expect(free.className).not.toContain("bg-success");
    const p1 = categoryHeaderInclusionPresentation("entra-plan1");
    expect(p1.label).toBe("Included");
  });
});

describe("categoryInclusionHoverCopy", () => {
  it("should explain Included, Partial, and Not Included pills", () => {
    expect(categoryInclusionHoverCopy("included")).toBe(
      CATEGORY_INCLUSION_HOVER_COPY.included,
    );
    expect(categoryInclusionHoverCopy("partial")).toBe(
      CATEGORY_INCLUSION_HOVER_COPY.partial,
    );
    expect(categoryInclusionHoverCopy("not-included")).toBe(
      CATEGORY_INCLUSION_HOVER_COPY["not-included"],
    );
  });

  it("should use the Included explanation for Entra rollup kinds that present as Included", () => {
    expect(categoryInclusionHoverCopy("included-limited")).toBe(
      CATEGORY_INCLUSION_HOVER_COPY.included,
    );
  });
});

function planWithFeatures(
  features: Plan["features"],
  id = "p",
): Plan {
  return {
    id,
    name: "Test",
    family: "business",
    maxUsers: 300,
    pricePerUser: 10,
    pricePerUserAnnualBilledMonthly: null,
    pricePerUserMonthlyTerm: null,
    features,
  };
}

describe("summarizeCategoryInclusionForPlan", () => {
  it("should return not-included when the plan has no features in the category", () => {
    const plan = planWithFeatures([
      { id: "a", name: "A", category: "email", tier: "plan1" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "productivity", tiers)).toBe("not-included");
  });

  it("should treat web-only (basic-tier) features as included for category header purposes", () => {
    const plan = planWithFeatures([
      { id: "office-web", name: "Office for the Web", category: "productivity", tier: "basic" },
      { id: "other", name: "Other", category: "productivity", tier: "standard" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "productivity", tiers)).toBe("included");
  });

  it("should return included when all features are above basic tier", () => {
    const plan = planWithFeatures([
      { id: "ex", name: "Exchange", category: "email", tier: "plan1" },
      { id: "teams", name: "Teams", category: "email", tier: "standard" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "email", tiers)).toBe("included");
  });

  it("should return partial when some features are not-included alongside included mail features", () => {
    const plan = planWithFeatures([
      { id: "ex", name: "Exchange", category: "email", tier: "plan1" },
      { id: "lh", name: "Litigation Hold", category: "email", tier: "not-included" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "email", tiers)).toBe("partial");
  });

  it("should return not-included when every feature in the category is not-included", () => {
    const plan = planWithFeatures([
      { id: "lh", name: "Litigation Hold", category: "email", tier: "not-included" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "email", tiers)).toBe("not-included");
  });

  it("should classify addon tier id as add-on", () => {
    const plan = planWithFeatures([
      { id: "x", name: "X", category: "security", tier: "addon" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "security", tiers)).toBe("addon");
  });

  it("should return partial when identity mixes Entra ID Free with not-included rows", () => {
    const plan = planWithFeatures([
      { id: "identity-mfa", name: "MFA", category: "identity", tier: "entra-free" },
      { id: "identity-conditional-access", name: "CA", category: "identity", tier: "not-included" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "identity", tiers)).toBe("partial");
  });

  it("should return included when all identity features are present across multiple Entra tiers", () => {
    const plan = planWithFeatures([
      { id: "identity-mfa", name: "MFA", category: "identity", tier: "entra-free" },
      { id: "identity-conditional-access", name: "CA", category: "identity", tier: "entra-plan1" },
      { id: "azure-info-protection", name: "AIP", category: "identity", tier: "plan1" },
    ]);
    expect(summarizeCategoryInclusionForPlan(plan, "identity", tiers)).toBe("included");
  });
});

describe("rollupCategoryDiffStatus", () => {
  it("should return unchanged for an empty category diff list", () => {
    expect(rollupCategoryDiffStatus([])).toBe("unchanged");
  });

  it("should prioritize lost over other changes", () => {
    const diffs: FeatureDiff[] = [
      { feature: { id: "a", name: "A", category: "c", tier: "plan1" }, status: "unchanged" },
      { feature: { id: "b", name: "B", category: "c", tier: "plan1" }, status: "lost" },
      { feature: { id: "c", name: "C", category: "c", tier: "plan1" }, status: "gained" },
    ];
    expect(rollupCategoryDiffStatus(diffs)).toBe("lost");
  });

  it("should return downgraded when no lost", () => {
    const diffs: FeatureDiff[] = [
      { feature: { id: "a", name: "A", category: "c", tier: "plan1" }, status: "downgraded" },
    ];
    expect(rollupCategoryDiffStatus(diffs)).toBe("downgraded");
  });

  it("should return gained when only positive transitions", () => {
    const diffs: FeatureDiff[] = [
      { feature: { id: "a", name: "A", category: "c", tier: "plan1" }, status: "gained" },
      { feature: { id: "b", name: "B", category: "c", tier: "plan1" }, status: "unchanged" },
    ];
    expect(rollupCategoryDiffStatus(diffs)).toBe("gained");
  });

  it("should return unchanged when all rows unchanged", () => {
    const diffs: FeatureDiff[] = [
      { feature: { id: "a", name: "A", category: "c", tier: "plan1" }, status: "unchanged" },
    ];
    expect(rollupCategoryDiffStatus(diffs)).toBe("unchanged");
  });
});

describe("summarizeCategoryInclusionForMigrationColumn", () => {
  const from = planWithFeatures(
    [
      { id: "mailbox-size", name: "Mailbox", category: "email", tier: "plan1" },
      { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
    ],
    "business-basic",
  );
  const to = planWithFeatures(
    [
      { id: "mailbox-size", name: "Mailbox", category: "email", tier: "plan1" },
      { id: "inactive-mailboxes", name: "Inactive", category: "email", tier: "standard" },
      { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
    ],
    "business-standard",
  );

  it("should return Partial for source when a visible row is missing vs counterpart Included", () => {
    const visible: FeatureDiff[] = [
      {
        feature: {
          id: "inactive-mailboxes",
          name: "Inactive Mailboxes",
          category: "email",
          tier: "standard",
        },
        status: "gained",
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
    expect(
      summarizeCategoryInclusionForMigrationColumn(
        from,
        to,
        "email",
        from,
        to,
        visible,
        tiers,
      ),
    ).toBe("partial");
    expect(
      summarizeCategoryInclusionForMigrationColumn(
        to,
        from,
        "email",
        from,
        to,
        visible,
        tiers,
      ),
    ).toBe("included");
  });

  it("should show Partial for both plans when litigation-hold is visible as not-included in both", () => {
    /**
     * Business Basic → Business Standard email.
     * Both plans have litigation-hold: not-included.  computeDiff now includes
     * it in the diff and filterVisibleCapabilityDiffs no longer removes it, so
     * both plan badges correctly show "Partial" — the user sees — | — for
     * litigation-hold and understands neither plan includes it.
     */
    const fromPlan = planWithFeatures(
      [
        { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
        { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
      ],
      "biz-basic",
    );
    const toPlan = planWithFeatures(
      [
        { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
        { id: "outlook-desktop", name: "Outlook", category: "email", tier: "standard" },
        { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
      ],
      "biz-standard",
    );
    // visibleDiffs now includes litigation-hold (no longer filtered out)
    const visible: FeatureDiff[] = [
      {
        feature: { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
        status: "unchanged",
        targetFeature: { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
      },
      {
        feature: { id: "outlook-desktop", name: "Outlook", category: "email", tier: "standard" },
        status: "gained",
      },
      {
        feature: { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
        status: "unchanged",
        targetFeature: { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
      },
    ];

    // to-plan: calendar✓, outlook-desktop✓, litigation-hold— → Partial
    expect(
      summarizeCategoryInclusionForMigrationColumn(toPlan, fromPlan, "email", fromPlan, toPlan, visible, tiers),
    ).toBe("partial");

    // from-plan: calendar✓, outlook-desktop missing (gained→undefined)—, litigation-hold— → Partial
    expect(
      summarizeCategoryInclusionForMigrationColumn(fromPlan, toPlan, "email", fromPlan, toPlan, visible, tiers),
    ).toBe("partial");
  });

  it("should show Included for to-plan when it has all features and none are not-included", () => {
    /**
     * Business Basic → Business Premium email: Business Premium includes
     * litigation-hold at standard. When visible diffs include all features and
     * to-plan has no not-included rows, the to-plan badge is "included".
     */
    const fromPlan = planWithFeatures(
      [
        { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
        { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
      ],
      "biz-basic",
    );
    const toPlan = planWithFeatures(
      [
        { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
        { id: "outlook-desktop", name: "Outlook", category: "email", tier: "standard" },
        { id: "litigation-hold", name: "LH", category: "email", tier: "standard" },
      ],
      "biz-premium",
    );
    const visible: FeatureDiff[] = [
      {
        feature: { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
        status: "unchanged",
        targetFeature: { id: "calendar", name: "Calendar", category: "email", tier: "standard" },
      },
      {
        feature: { id: "outlook-desktop", name: "Outlook", category: "email", tier: "standard" },
        status: "gained",
      },
      {
        feature: { id: "litigation-hold", name: "LH", category: "email", tier: "not-included" },
        status: "upgraded",
        targetFeature: { id: "litigation-hold", name: "LH", category: "email", tier: "standard" },
      },
    ];

    // to-plan: calendar✓, outlook-desktop✓, litigation-hold✓ → Included
    expect(
      summarizeCategoryInclusionForMigrationColumn(toPlan, fromPlan, "email", fromPlan, toPlan, visible, tiers),
    ).toBe("included");

    // from-plan: calendar✓, outlook-desktop missing—, litigation-hold— → Partial
    expect(
      summarizeCategoryInclusionForMigrationColumn(fromPlan, toPlan, "email", fromPlan, toPlan, visible, tiers),
    ).toBe("partial");
  });

  it("should return addon for source column when all visible features are add-on", () => {
    const p1 = planWithFeatures(
      [{ id: "shifts", name: "Shifts", category: "teams", tier: "addon" }],
      "a",
    );
    const p2 = planWithFeatures(
      [{ id: "shifts", name: "Shifts", category: "teams", tier: "standard" }],
      "b",
    );
    const visible: FeatureDiff[] = [
      {
        feature: { id: "shifts", name: "Shifts", category: "teams", tier: "addon" },
        status: "changed",
        targetFeature: {
          id: "shifts",
          name: "Shifts",
          category: "teams",
          tier: "standard",
        },
      },
    ];
    expect(
      summarizeCategoryInclusionForMigrationColumn(
        p1,
        p2,
        "teams",
        p1,
        p2,
        visible,
        tiers,
      ),
    ).toBe("addon");
  });
});
