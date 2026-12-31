import { describe, it, expect, vi, afterEach } from "vitest";
import { act, render, screen, fireEvent, within } from "@testing-library/react";
import { HOVER_REVEAL_DELAY_MS } from "@/components/migration/useHoverReveal";
import { FeatureComparisonTable } from "@/components/migration/FeatureComparisonTable";
import {
  ComparisonAddOnProvider,
  useComparisonAddOns,
} from "@/components/migration/ComparisonAddOnContext";
import { riskProfileTextClass, type RiskProfile } from "@/lib/riskProfileFilter";
import type { DiffStatus, FeatureDiff, Plan, Tier } from "@/lib/types";

const testTiers: Tier[] = [
  { id: "basic", rank: 1 },
  { id: "plan1", rank: 2 },
  { id: "standard", rank: 3 },
];

const basePlan = (overrides: Partial<Plan> = {}): Plan => ({
  id: "plan-a",
  name: "Microsoft 365 Plan A",
  family: "business",
  maxUsers: 300,
  pricePerUser: 10,
  pricePerUserAnnualBilledMonthly: null,
  pricePerUserMonthlyTerm: null,
  features: [],
  ...overrides,
});

function EnableSecurityAddOn() {
  const comparison = useComparisonAddOns();
  return (
    <button type="button" onClick={() => comparison?.toggleAddOn("f5-security")}>
      Enable Security
    </button>
  );
}

function EnableTeamsPhoneAddOn() {
  const comparison = useComparisonAddOns();
  return (
    <button type="button" onClick={() => comparison?.toggleAddOn("teams-phone-flw")}>
      Enable Teams Phone
    </button>
  );
}

function EnableComplianceAddOn() {
  const comparison = useComparisonAddOns();
  return (
    <button type="button" onClick={() => comparison?.toggleAddOn("f5-compliance")}>
      Enable Compliance
    </button>
  );
}

describe("FeatureComparisonTable", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function revealHover(element: HTMLElement) {
    vi.useFakeTimers();
    fireEvent.mouseEnter(element);
    await act(async () => {
      vi.advanceTimersByTime(HOVER_REVEAL_DELAY_MS);
    });
  }
  function openFilterGroup(name: string) {
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));
    return within(screen.getByRole("group", { name }));
  }

  it("should render table headers with short plan names", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ name: "Microsoft 365 Business Basic" })}
        toPlan={basePlan({
          id: "e3",
          name: "Microsoft 365 E3",
        })}
        tiers={testTiers}
        diffs={[]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    expect(screen.getByText("Service")).toBeInTheDocument();
    expect(screen.getByText("Business Basic")).toBeInTheDocument();
    expect(screen.getByText("E3")).toBeInTheDocument();
    expect(screen.getByText("Difference")).toBeInTheDocument();
  });

  it("should pin the column header below the site header using a CSS variable offset", () => {
    const { container } = render(
      <FeatureComparisonTable
        fromPlan={basePlan({ name: "Microsoft 365 Business Basic" })}
        toPlan={basePlan({
          id: "e3",
          name: "Microsoft 365 E3",
        })}
        tiers={testTiers}
        diffs={[]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    const header = container.querySelector("[data-comparison-table-header]");
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass("sticky");
    expect(header).toHaveClass("bg-surface");
    expect(header).not.toHaveClass("bg-surface/80");
    expect((header as HTMLElement).style.top).toBe(
      "var(--site-header-height, 0px)",
    );
    expect(
      container.querySelector("[data-comparison-table-header]")?.closest(
        ".overflow-hidden",
      ),
    ).toBeNull();
  });

  it("should keep header and body columns aligned when the body scrolls horizontally", () => {
    const { container } = render(
      <FeatureComparisonTable
        fromPlan={basePlan({ name: "Microsoft 365 Business Basic" })}
        toPlan={basePlan({
          id: "e3",
          name: "Microsoft 365 E3",
        })}
        tiers={testTiers}
        diffs={[]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    const headerScroll = container.querySelector(
      "[data-comparison-table-header-scroll]",
    ) as HTMLElement;
    const bodyScroll = container.querySelector(
      "[data-comparison-table-body-scroll]",
    ) as HTMLElement;
    expect(headerScroll).toBeInTheDocument();
    expect(bodyScroll).toBeInTheDocument();

    bodyScroll.scrollLeft = 64;
    fireEvent.scroll(bodyScroll);
    expect(headerScroll.scrollLeft).toBe(64);

    headerScroll.scrollLeft = 12;
    fireEvent.scroll(headerScroll);
    expect(bodyScroll.scrollLeft).toBe(12);
  });

  it("should start with category rows collapsed", () => {
    const from = basePlan({
      id: "from",
      features: [
        { id: "office-web", name: "Office for the Web", category: "productivity", tier: "basic" },
      ],
    });
    const to = basePlan({
      id: "to",
      features: [
        { id: "office-web", name: "Office for the Web", category: "productivity", tier: "standard" },
      ],
    });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={testTiers}
        diffs={[
          {
            feature: { id: "office-web", name: "Office for the Web", category: "productivity", tier: "basic" },
            targetFeature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "standard",
            },
            status: "unchanged",
          },
        ]}
        categories={[{ id: "productivity", name: "Office Applications", sortOrder: 1 }]}
      />,
    );

    expect(screen.getByRole("button", { name: /Office Applications/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByText("Office for the Web")).not.toBeInTheDocument();
  });

  it("should show inclusion badges on category and feature rows when expanded", () => {
    const from = basePlan({
      id: "from",
      features: [
        { id: "office-web", name: "Office for the Web", category: "productivity", tier: "basic" },
      ],
    });
    const to = basePlan({
      id: "to",
      features: [
        { id: "office-web", name: "Office for the Web", category: "productivity", tier: "standard" },
      ],
    });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={testTiers}
        diffs={[
          {
            feature: { id: "office-web", name: "Office for the Web", category: "productivity", tier: "basic" },
            targetFeature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "standard",
            },
            status: "unchanged",
          },
        ]}
        categories={[{ id: "productivity", name: "Office Applications", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Office Applications/ }));

    expect(screen.getAllByText("Included").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("No change").length).toBeGreaterThanOrEqual(2);
  });

  it("should render Read-only as plain text and keep a green check on the included side", () => {
    const from = basePlan({
      id: "f1",
      name: "Microsoft 365 F1",
      features: [
        {
          id: "office-web",
          name: "Office for the Web",
          category: "productivity",
          tier: "read-only",
          limits: { access: "Read files only. No create, edit or save rights." },
        },
      ],
    });
    const to = basePlan({
      id: "f3",
      name: "Microsoft 365 F3",
      features: [
        { id: "office-web", name: "Office for the Web", category: "productivity", tier: "basic" },
      ],
    });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={[...testTiers, { id: "read-only", rank: 0.5 }]}
        diffs={[
          {
            feature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "read-only",
              limits: { access: "Read files only. No create, edit or save rights." },
            },
            targetFeature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "basic",
            },
            status: "changed",
          },
        ]}
        categories={[{ id: "productivity", name: "Office Applications", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Office Applications/ }));
    const readOnly = screen.getByText("Read-only");
    expect(readOnly).toHaveClass("text-muted-foreground");
    expect(readOnly).not.toHaveClass("rounded-full");
    expect(screen.getByLabelText("Fully included")).toBeInTheDocument();
  });

  it("should show F3→E3 LTSC as absent then included, not two dashes labeled Upgrade", () => {
    const from = basePlan({
      id: "f3",
      name: "Microsoft 365 F3",
      features: [
        {
          id: "windows-ltsc",
          name: "Windows Enterprise LTSC",
          category: "windows",
          tier: "not-included",
        },
      ],
    });
    const to = basePlan({
      id: "e3",
      name: "Microsoft 365 E3",
      features: [
        {
          id: "windows-ltsc",
          name: "Windows Enterprise LTSC",
          category: "windows",
          tier: "plan2",
        },
      ],
    });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={[...testTiers, { id: "plan2", rank: 4 }, { id: "not-included", rank: -1 }]}
        diffs={[
          {
            feature: {
              id: "windows-ltsc",
              name: "Windows Enterprise LTSC",
              category: "windows",
              tier: "not-included",
            },
            targetFeature: {
              id: "windows-ltsc",
              name: "Windows Enterprise LTSC",
              category: "windows",
              tier: "plan2",
            },
            status: "gained",
          },
        ]}
        categories={[{ id: "windows", name: "Windows", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Windows/ }));
    expect(screen.getByLabelText("Not included")).toBeInTheDocument();
    expect(screen.getByLabelText("Fully included")).toBeInTheDocument();
    expect(screen.getAllByText("Upgrade").length).toBeGreaterThanOrEqual(1);
  });

  it("should show a Reduced pill on the weaker side of a rank-only Defender depth change", () => {
    const from = basePlan({
      id: "e5",
      name: "Microsoft 365 E5",
      features: [
        {
          id: "defender-security-exposure-mgmt",
          name: "Security Exposure Management",
          category: "defender",
          tier: "plan2",
          limits: { _rank: "2" },
        },
      ],
    });
    const to = basePlan({
      id: "business-premium",
      name: "Microsoft 365 Business Premium",
      features: [
        {
          id: "defender-security-exposure-mgmt",
          name: "Security Exposure Management",
          category: "defender",
          tier: "plan1",
          limits: { _rank: "1" },
        },
      ],
    });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={[...testTiers, { id: "plan2", rank: 4 }]}
        diffs={[
          {
            feature: {
              id: "defender-security-exposure-mgmt",
              name: "Security Exposure Management",
              category: "defender",
              tier: "plan2",
              limits: { _rank: "2" },
            },
            targetFeature: {
              id: "defender-security-exposure-mgmt",
              name: "Security Exposure Management",
              category: "defender",
              tier: "plan1",
              limits: { _rank: "1" },
            },
            status: "downgraded",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));
    expect(screen.getByLabelText("Fully included")).toBeInTheDocument();
    expect(screen.getAllByText("Reduced").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Downgrade").length).toBeGreaterThanOrEqual(1);
  });

  it("should show breaking impact callout under feature name for lost rows", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));

    // Callout shows fixed "See impact" label (message surfaced in tooltip)
    expect(screen.getByRole("note")).toHaveTextContent(/See impact/);
    expect(screen.getByRole("link", { name: /See impact/ })).toHaveAttribute(
      "href",
      "#licensing-disclaimer",
    );
  });

  it("should show not-included sub-rows so users see the full feature set", () => {
    /**
     * Both plans treat "Nada" as not-included.  Previously this row was hidden;
     * now it is rendered so users can see every capability in a category
     * (displayed as — | — to make gaps explicit).
     */
    const notIncluded: FeatureDiff = {
      feature: { id: "only-both-absent", name: "Nada", category: "email", tier: "not-included" },
      status: "unchanged",
      targetFeature: {
        id: "only-both-absent",
        name: "Nada",
        category: "email",
        tier: "not-included",
      },
    };
    const included: FeatureDiff = {
      feature: { id: "mailbox-size", name: "Mailbox", category: "email", tier: "plan1" },
      status: "unchanged",
      targetFeature: {
        id: "mailbox-size",
        name: "Mailbox",
        category: "email",
        tier: "plan1",
      },
    };
    const from = basePlan({
      features: [notIncluded.feature, included.feature],
    });
    const to = basePlan({
      id: "to",
      features: [notIncluded.targetFeature!, included.targetFeature!],
    });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={testTiers}
        diffs={[notIncluded, included]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Email & Calendar/ }));

    expect(screen.getByText("Mailbox")).toBeInTheDocument();
    // "Nada" is now visible — the not-included row is no longer suppressed
    expect(screen.getByText("Nada")).toBeInTheDocument();
  });

  it("should offer expand even when all sub-rows are not-included", () => {
    /**
     * A category where both plans have no real features still shows as
     * expandable — when expanded users see the full list as — | — rows,
     * making it clear what capabilities are unavailable in these plans.
     */
    const notIncluded: FeatureDiff = {
      feature: { id: "x", name: "Hidden", category: "email", tier: "not-included" },
      status: "unchanged",
      targetFeature: {
        id: "x",
        name: "Hidden",
        category: "email",
        tier: "not-included",
      },
    };
    const from = basePlan({ features: [notIncluded.feature] });
    const to = basePlan({ id: "to", features: [notIncluded.targetFeature!] });
    render(
      <FeatureComparisonTable
        fromPlan={from}
        toPlan={to}
        tiers={testTiers}
        diffs={[notIncluded]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    // Category is expandable because it has diffs to show
    expect(screen.queryByRole("button", { name: /Email & Calendar/ })).toBeInTheDocument();
  });

  it("should render a multi-dimension filter summary instead of the old legend row", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    expect(screen.queryByText("Legend")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /filter rows/i })).toHaveTextContent(
      "Filter rows",
    );
    expect(screen.getByText("All rows")).toBeInTheDocument();
  });

  it("should hide no-change rows when the no-change profile is toggled off", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
          {
            feature: {
              id: "kept",
              name: "Stable Feature",
              category: "defender",
              tier: "plan1",
            },
            status: "unchanged",
            targetFeature: {
              id: "kept",
              name: "Stable Feature",
              category: "defender",
              tier: "plan1",
            },
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));
    expect(screen.getByText("Removed SKU")).toBeInTheDocument();
    expect(screen.getByText("Stable Feature")).toBeInTheDocument();

    const noChangeToggle = openFilterGroup("Difference").getByRole("button", {
      name: /^No change$/i,
    });
    fireEvent.click(noChangeToggle);
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    expect(noChangeToggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Removed SKU")).not.toBeInTheDocument();
    expect(screen.getByText("Stable Feature")).toBeInTheDocument();
  });

  it("should show only matching feature rows when a risk profile is selected", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
          {
            feature: {
              id: "kept",
              name: "Stable Feature",
              category: "defender",
              tier: "plan1",
            },
            status: "unchanged",
            targetFeature: {
              id: "kept",
              name: "Stable Feature",
              category: "defender",
              tier: "plan1",
            },
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));
    expect(screen.getByText("Removed SKU")).toBeInTheDocument();
    expect(screen.getByText("Stable Feature")).toBeInTheDocument();

    const breakingToggle = openFilterGroup("Difference").getByRole("button", {
      name: /^Breaking$/i,
    });
    fireEvent.click(breakingToggle);
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    expect(breakingToggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Removed SKU")).toBeInTheDocument();
    expect(screen.queryByText("Stable Feature")).not.toBeInTheDocument();
  });

  it("should restore feature rows when a selected risk profile is toggled back off", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));
    const breakingToggle = openFilterGroup("Difference").getByRole("button", {
      name: /^Breaking$/i,
    });

    fireEvent.click(breakingToggle);
    expect(screen.getByText("Removed SKU")).toBeInTheDocument();

    fireEvent.click(breakingToggle);
    expect(breakingToggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));
    expect(screen.getByText("Removed SKU")).toBeInTheDocument();
  });

  it("should hide a category header when every child is filtered out", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "office-desktop",
              name: "Office Desktop Apps",
              category: "productivity",
              tier: "standard",
            },
            status: "unchanged",
            targetFeature: {
              id: "office-desktop",
              name: "Office Desktop Apps",
              category: "productivity",
              tier: "standard",
            },
          },
          {
            feature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "basic",
            },
            status: "unchanged",
            targetFeature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "basic",
            },
          },
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[
          { id: "productivity", name: "Office Applications", sortOrder: 1 },
          { id: "defender", name: "Microsoft Defender", sortOrder: 2 },
        ]}
      />,
    );

    expect(screen.getByText("Office Applications")).toBeInTheDocument();
    expect(screen.getByText("Microsoft Defender")).toBeInTheDocument();

    fireEvent.click(
      openFilterGroup("Difference").getByRole("button", { name: /^Breaking$/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    expect(screen.queryByText("Office Applications")).not.toBeInTheDocument();
    expect(screen.getByText("Microsoft Defender")).toBeInTheDocument();
  });

  it("should show an empty-filter message when every category is filtered out", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    expect(screen.getByText("Microsoft Defender")).toBeInTheDocument();
    fireEvent.click(
      openFilterGroup("Difference").getByRole("button", { name: /^No change$/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    expect(screen.queryByText("Microsoft Defender")).not.toBeInTheDocument();
    expect(screen.getByText(/No features match the selected filters/i)).toBeInTheDocument();
  });

  it("should let users filter changed rows separately from unchanged rows", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "100 GB" },
            },
            status: "changed",
            targetFeature: {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "50 GB" },
            },
          },
          {
            feature: {
              id: "mailbox-archive",
              name: "Archive Mailbox",
              category: "email",
              tier: "plan1",
            },
            status: "unchanged",
            targetFeature: {
              id: "mailbox-archive",
              name: "Archive Mailbox",
              category: "email",
              tier: "plan1",
            },
          },
        ]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Email & Calendar/ }));
    expect(screen.getByText("Mailbox Size")).toBeInTheDocument();
    expect(screen.getByText("Archive Mailbox")).toBeInTheDocument();

    fireEvent.click(
      openFilterGroup("Difference").getByRole("button", { name: /^Limits differ$/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    expect(screen.getByText("Mailbox Size")).toBeInTheDocument();
    expect(screen.queryByText("Archive Mailbox")).not.toBeInTheDocument();
  });

  it("should explain a Partial category pill on hover", async () => {
    const web = {
      id: "office-web",
      name: "Office for the Web",
      category: "productivity",
      tier: "basic",
    };
    const desktop = {
      id: "office-desktop",
      name: "Office Desktop Apps",
      category: "productivity",
      tier: "not-included",
    };
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({
          id: "from",
          features: [web, desktop],
        })}
        toPlan={basePlan({
          id: "to",
          features: [
            { ...web, tier: "standard" },
            { ...desktop, tier: "standard" },
          ],
        })}
        tiers={testTiers}
        diffs={[
          {
            feature: web,
            targetFeature: { ...web, tier: "standard" },
            status: "unchanged",
          },
          {
            feature: desktop,
            targetFeature: { ...desktop, tier: "standard" },
            status: "gained",
          },
        ]}
        categories={[{ id: "productivity", name: "Office Applications", sortOrder: 1 }]}
      />,
    );

    const partial = screen.getByText("Partial");
    expect(partial.className).toContain("var(--foreground)");
    expect(partial.className).not.toMatch(/bg-success|bg-warning|bg-danger/);

    await revealHover(partial);
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Not all features included or limits differ.",
    );
  });

  it("should explain Included and Not Included category pills on hover", async () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    await revealHover(screen.getByText("Included"));
    expect(screen.getByRole("tooltip", { name: "All features included" })).toBeInTheDocument();

    await revealHover(screen.getByText("Not Included"));
    expect(screen.getByRole("tooltip", { name: "All features missing" })).toBeInTheDocument();
  });

  it("should paint no-change feature dots grey to match the risk legend", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "basic",
            },
            status: "unchanged",
            targetFeature: {
              id: "office-web",
              name: "Office for the Web",
              category: "productivity",
              tier: "basic",
            },
          },
        ]}
        categories={[{ id: "productivity", name: "Office Applications", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Office Applications/ }));

    const featureName = screen.getByText("Office for the Web");
    const featureRow = featureName.closest(".grid.grid-cols-12") as HTMLElement;
    const featureGlyph = within(featureRow).getByText("=");
    expect(featureGlyph).toHaveClass(
      "font-display",
      "font-bold",
      riskProfileTextClass("noChange"),
    );
    expect(featureGlyph).not.toHaveClass(riskProfileTextClass("addition"));
    expect(featureGlyph).toHaveAttribute("aria-hidden", "true");

    const categoryName = screen.getByText("Office Applications");
    const categoryRow = categoryName.closest(".grid.grid-cols-12") as HTMLElement;
    const categoryGlyph = within(categoryRow).getByText("=");
    expect(categoryGlyph).toHaveClass(riskProfileTextClass("noChange"));
    expect(categoryGlyph).toHaveAttribute("aria-hidden", "true");
  });

  it("should paint downgrade category and feature dots amber, not red", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({
          id: "from",
          features: [
            {
              id: "conditional-access",
              name: "Conditional Access",
              category: "identity",
              tier: "plan1",
            },
          ],
        })}
        toPlan={basePlan({
          id: "to",
          features: [
            {
              id: "conditional-access",
              name: "Conditional Access",
              category: "identity",
              tier: "not-included",
            },
          ],
        })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "conditional-access",
              name: "Conditional Access",
              category: "identity",
              tier: "plan1",
            },
            status: "downgraded",
            targetFeature: {
              id: "conditional-access",
              name: "Conditional Access",
              category: "identity",
              tier: "not-included",
            },
          },
        ]}
        categories={[{ id: "identity", name: "Identity & Access", sortOrder: 1 }]}
      />,
    );

    const categoryName = screen.getByText("Identity & Access");
    const categoryRow = categoryName.closest(".grid.grid-cols-12") as HTMLElement;
    const categoryGlyph = within(categoryRow).getByText("~");
    expect(categoryGlyph).toHaveClass(
      "font-display",
      "font-bold",
      riskProfileTextClass("downgrade"),
    );
    expect(categoryGlyph).not.toHaveClass(riskProfileTextClass("breaking"));

    fireEvent.click(screen.getByRole("button", { name: /Identity & Access/ }));

    const featureName = screen.getByText("Conditional Access");
    const featureRow = featureName.closest(".grid.grid-cols-12") as HTMLElement;
    const featureGlyph = within(featureRow).getByText("~");
    expect(featureGlyph).toHaveClass(riskProfileTextClass("downgrade"));
    expect(featureGlyph).toHaveAttribute("aria-hidden", "true");
  });

  it("should keep Downgrade label and amber styling for limit regressions with inclusion checks", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({
          id: "from",
          features: [
            {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "100 GB" },
            },
          ],
        })}
        toPlan={basePlan({
          id: "to",
          features: [
            {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "50 GB" },
            },
          ],
        })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "100 GB" },
            },
            status: "downgraded",
            targetFeature: {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "50 GB" },
            },
          },
        ]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Email & Calendar/ }));

    expect(screen.queryByText("Limits differ")).not.toBeInTheDocument();
    expect(screen.getByText("100 GB")).toBeInTheDocument();
    expect(screen.getByText("50 GB")).toBeInTheDocument();

    const featureName = screen.getByText("Mailbox Size");
    const featureRow = featureName.closest(".grid.grid-cols-12");
    expect(featureRow).toBeTruthy();
    expect(within(featureRow as HTMLElement).queryByText("Reduced")).not.toBeInTheDocument();
    const featureGlyph = within(featureRow as HTMLElement).getByText("~");
    expect(featureGlyph).toHaveClass(
      "font-display",
      "font-bold",
      riskProfileTextClass("downgrade"),
    );
    expect(featureGlyph).toHaveAttribute("aria-hidden", "true");

    const difference = featureRow!.querySelector(".col-span-3 span");
    expect(difference).toHaveTextContent("Downgrade");
    expect(difference).toHaveClass("text-status-warning-text");
    expect(difference).not.toHaveClass("text-status-danger-text");

    const categoryName = screen.getByText("Email & Calendar");
    const categoryRow = categoryName.closest(".grid.grid-cols-12");
    const categoryDifference = categoryRow!.querySelector(".col-span-3 span");
    expect(categoryDifference).toHaveTextContent("Downgrade");
    expect(categoryDifference).toHaveClass("text-status-warning-text");
  });

  it("should render See impact as text only without a decorative risk dot", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "gone",
              name: "Removed SKU",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));

    const callout = screen.getByRole("note");
    const seeImpact = screen.getByRole("link", { name: /See impact/ });
    expect(callout).toHaveTextContent(/See impact/);
    expect(callout.querySelector("span.h-2.w-2")).toBeNull();
    expect(callout).toHaveClass("text-foreground");
    expect(seeImpact).toHaveClass("text-foreground");
    expect(callout.className).not.toMatch(
      /text-status-danger-text|text-status-warning-text|text-status-success-text/,
    );
    expect(seeImpact.className).not.toMatch(
      /text-status-danger-text|text-status-warning-text|text-status-success-text/,
    );
  });

  it("should place See impact on its own line below the feature name", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "100 GB" },
            },
            status: "downgraded",
            targetFeature: {
              id: "mailbox-size",
              name: "Mailbox Size",
              category: "email",
              tier: "plan1",
              limits: { size: "50 GB" },
            },
          },
        ]}
        categories={[{ id: "email", name: "Email & Calendar", sortOrder: 1 }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Email & Calendar/ }));

    const featureName = screen.getByText("Mailbox Size");
    const nameBlock = featureName.parentElement;
    expect(nameBlock).toHaveClass("flex", "flex-col");
    expect(nameBlock).toHaveClass("gap-1");
    expect(nameBlock?.querySelector('[role="note"]')).toBeInTheDocument();
  });

  it("should prefer YAML row cue text over default breaking copy", () => {
    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from" })}
        toPlan={basePlan({ id: "to" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "defender-business",
              name: "Defender",
              category: "defender",
              tier: "plan1",
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
        rowCueByFeatureAndStatus={{
          "defender-business|lost": {
            rowNote: "Licensing research — verify add-on SKUs for parity before migrating.",
            impactType: null,
            severity: null,
            userFacingNote: null,
            adminFacingNote: null,
            complianceFacingNote: null,
            isRegression: false,
          },
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));

    // Callout always shows the fixed "See impact" label; the rowNote text
    // surfaces only inside the hover tooltip, not in the inline callout.
    expect(screen.getByRole("note")).toHaveTextContent(/See impact/);
    expect(screen.queryByText(/Breaking change — see impact/)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Licensing research — verify add-on SKUs for parity before migrating/),
    ).not.toBeInTheDocument();
  });

  it("should mark switched-on restored rows and open their add-on details", () => {
    render(
      <ComparisonAddOnProvider>
        <EnableSecurityAddOn />
        <FeatureComparisonTable
        fromPlan={basePlan({
          id: "e3",
          features: [
            {
              id: "defender-endpoint-plan",
              name: "Defender for Endpoint",
              category: "defender",
              tier: "plan1",
              limits: { plan: "Plan 1", _rank: "1" },
            },
          ],
        })}
        toPlan={basePlan({ id: "f3" })}
        tiers={testTiers}
        diffs={[
          {
            feature: {
              id: "defender-endpoint-plan",
              name: "Defender for Endpoint",
              category: "defender",
              tier: "plan1",
              limits: { plan: "Plan 1", _rank: "1" },
            },
            status: "lost",
          },
        ]}
        categories={[{ id: "defender", name: "Microsoft Defender", sortOrder: 1 }]}
        rowCueByFeatureAndStatus={{
          "defender-endpoint-plan|lost": {
            rowNote: "Endpoint protection is removed.",
            impactType: "admin",
            severity: "critical",
            userFacingNote: null,
            adminFacingNote: "Endpoint protection is removed.",
            complianceFacingNote: null,
            isRegression: false,
          },
        }}
        buyBackRows={{
          "defender-endpoint-plan": {
            state: "restored-above",
            addOn: {
              id: "f5-security",
              label: "Security",
              name: "Microsoft Defender Suite FLW",
              alsoKnownAs: "Microsoft 365 F5 Security Add-on",
              pricePerUser: 8,
              pricePerUserAnnualBilledMonthly: 8.4,
              pricePerUserMonthlyTerm: 9.6,
              includes: ["Microsoft Defender for Identity"],
              restores: ["defender-endpoint-plan"],
            },
            restoredValue: "Plan 2",
            startingValue: "Plan 1",
          },
        }}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Defender/ }));
    expect(screen.queryByText("Restored with Security")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enable Security" }));
    const row = screen.getByText("Defender for Endpoint").closest(".grid");
    expect(row).not.toBeNull();
    const restored = within(row as HTMLElement).getByText("Restored with Security");
    expect(restored.tagName).toBe("SPAN");
    expect(restored.className).toMatch(/text-foreground/);
    expect(restored.className).not.toMatch(/text-line-/);
    expect(restored.className).not.toMatch(/text-emerald-300/);
    expect(restored.parentElement?.querySelector(".brand-mark")).toBeNull();
    expect(restored.parentElement?.innerHTML).not.toMatch(/(bg|border|text)-line-/);
    expect(within(row as HTMLElement).getByText("Breaking")).toBeInTheDocument();
    expect(within(row as HTMLElement).queryByText("Upgrade")).not.toBeInTheDocument();
    expect(within(row as HTMLElement).queryByText("Plan 2")).not.toBeInTheDocument();
    const seeImpact = within(row as HTMLElement).getByRole("button", { name: "See impact" });
    expect(seeImpact).toHaveClass("text-foreground");
    expect(seeImpact.className).not.toMatch(
      /text-status-danger-text|text-status-warning-text/,
    );

    fireEvent.click(seeImpact);
    const drawer = screen.getByRole("dialog");
    expect(drawer).toHaveTextContent(/Security restores this row with Microsoft Defender Suite FLW/);
    expect(drawer).toHaveTextContent(/Restored at Plan 2\. You had Plan 1\./);
  });

  it("should place add-on switches beside filter rows and fill them with the brand color when on", () => {
    const securityAddOn = {
      id: "f5-security",
      label: "Security",
      name: "Microsoft Defender Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Security Add-on",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: ["Microsoft Defender for Identity"],
      restores: ["defender-endpoint-plan"],
    };
    const complianceAddOn = {
      ...securityAddOn,
      id: "f5-compliance",
      label: "Compliance",
      name: "Microsoft Purview Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Compliance Add-on",
      includes: ["Records Management"],
      caution:
        "Sensitivity labelling from this component does not work on an F3 base, because the Standard tier it depends on is not included.",
      restores: ["dlp"],
    };
    const teamsAddOn = {
      ...securityAddOn,
      id: "teams-phone-flw",
      label: "Teams Phone",
      name: "Teams Phone Standard for Frontline Workers",
      alsoKnownAs: null,
      pricePerUser: 5,
      pricePerUserAnnualBilledMonthly: 5.25,
      pricePerUserMonthlyTerm: 6,
      includes: [],
      restores: ["teams-phone"],
    };

    render(
      <ComparisonAddOnProvider>
        <FeatureComparisonTable
          fromPlan={basePlan()}
          toPlan={basePlan({ id: "f3", name: "Microsoft 365 F3" })}
          tiers={testTiers}
          diffs={[]}
          categories={[]}
          addOns={[securityAddOn, complianceAddOn, teamsAddOn]}
        />
      </ComparisonAddOnProvider>,
    );

    const filterRow = screen.getByRole("button", { name: /filter rows/i }).parentElement;
    const security = screen.getByRole("switch", { name: "Security +$8.00" });
    const compliance = screen.getByRole("switch", { name: "Compliance +$8.00" });
    const teams = screen.getByRole("switch", { name: "Teams Phone +$5.00" });
    expect(filterRow).toContainElement(security);
    expect(filterRow).toContainElement(compliance);
    expect(filterRow).toContainElement(teams);

    fireEvent.click(security);
    fireEvent.click(compliance);
    fireEvent.click(teams);

    for (const toggled of [security, compliance, teams]) {
      expect(toggled).toHaveClass("bg-[var(--brand-fill)]", "border-[var(--brand-fill)]");
      expect(toggled.className).not.toMatch(/(bg|border|text)-line-/);
    }
    expect(security.parentElement?.className).toMatch(/gap-3/);

    expect(screen.queryByRole("button", { name: "About Compliance add-on" })).not.toBeInTheDocument();
    fireEvent.focus(compliance);
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      /Microsoft Purview Suite FLW, formerly Microsoft 365 F5 Compliance Add-on/i,
    );
    expect(screen.getByRole("tooltip")).toHaveTextContent(/Records Management/i);
    expect(screen.getByRole("tooltip")).toHaveTextContent(/Sensitivity labelling/i);
  });

  it("should keep the F3 archive cell while marking restoration on the row", () => {
    const archive = {
      id: "archive-mailbox",
      name: "Archive Mailbox",
      category: "email",
      tier: "plan2",
      limits: { archiveMailbox: "Up to 1.5 TB auto-expanding", _rank: "2" },
    };
    const f3Archive = {
      ...archive,
      tier: "not-included",
      limits: {
        archiveMailbox:
          "Not included. Available only via the Exchange Online Archiving add-on.",
      },
    };
    const compliance = {
      id: "f5-compliance",
      label: "Compliance",
      name: "Microsoft Purview Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Compliance Add-on",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: [],
      restores: ["archive-mailbox"],
    };

    render(
      <ComparisonAddOnProvider>
        <EnableComplianceAddOn />
        <FeatureComparisonTable
          fromPlan={basePlan({ id: "e5", name: "Microsoft 365 E5", features: [archive] })}
          toPlan={basePlan({ id: "f3", name: "Microsoft 365 F3", features: [f3Archive] })}
          tiers={testTiers}
          diffs={[{ feature: archive, targetFeature: f3Archive, status: "lost" }]}
          categories={[
            {
              id: "email",
              name: "Email & Calendar",
              subtitle: "Exchange Online email and calendar services",
              sortOrder: 1,
            },
          ]}
          buyBackRows={{
            "archive-mailbox": { state: "restored-exact", addOn: compliance },
          }}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Email & Calendar/ }));
    expect(
      screen.getByText(/Not included. Available only via the Exchange Online Archiving add-on/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Services restored with an add-on" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enable Compliance" }));

    expect(
      screen.getByText(/Not included. Available only via the Exchange Online Archiving add-on/),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Up to 1.5 TB auto-expanding")).toHaveLength(1);
    const archiveRow = screen.getByText("Archive Mailbox").closest(".grid");
    expect(archiveRow).not.toBeNull();
    expect(within(archiveRow as HTMLElement).getByText("Breaking")).toBeInTheDocument();
    expect(within(archiveRow as HTMLElement).queryByText("No change")).not.toBeInTheDocument();
    expect(within(archiveRow as HTMLElement).getByRole("note")).toHaveTextContent(/See impact/);
    expect(within(archiveRow as HTMLElement).getByText("Restored with Compliance")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Email & Calendar/ })).toHaveTextContent("Breaking");
    expect(
      screen.queryByRole("button", { name: "Services restored with an add-on" }),
    ).not.toBeInTheDocument();

    const row = screen.getByRole("button", { name: /Email & Calendar/ });
    const breakingGlyph = within(row).getByText("!");
    expect(breakingGlyph).toHaveClass(
      "font-display",
      "font-bold",
      riskProfileTextClass("breaking"),
    );
    expect(breakingGlyph).toHaveAttribute("aria-hidden", "true");
    expect(row.querySelector("[data-restoration-ring]")).toBeNull();

    const subtitle = within(row).getByText("Exchange Online email and calendar services");
    const complianceTag = within(row).getByText("Compliance");
    expect(complianceTag).toHaveClass("border-border", "text-muted-foreground");
    expect(complianceTag.className).not.toMatch(/brand-mark|(bg|border|text)-line-/);
    expect(subtitle.nextElementSibling).toContainElement(complianceTag);
    expect(within(row).queryByText("Security")).not.toBeInTheDocument();
    expect(within(row).queryByText("Teams Phone")).not.toBeInTheDocument();

    const breaking = openFilterGroup("Difference").getByRole("button", { name: /^Breaking$/i });
    fireEvent.click(breaking);
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    const filtered = screen.getByRole("button", { name: /Email & Calendar/ });
    expect(filtered).toHaveTextContent("Breaking");
    expect(filtered).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/Not included. Available only via the Exchange Online Archiving add-on/),
    ).toBeInTheDocument();
    expect(screen.queryByText("No features match the selected filters.")).not.toBeInTheDocument();
  });

  it("should keep a restored loss under the Breaking filter", () => {
    const compliance = {
      id: "f5-compliance",
      label: "Compliance",
      name: "Microsoft Purview Suite FLW",
      alsoKnownAs: null,
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: [],
      restores: ["archive-mailbox"],
    };
    const archive = {
      id: "archive-mailbox",
      name: "Archive Mailbox",
      category: "email",
      tier: "plan2",
    };
    const mailbox = {
      id: "mailbox-size",
      name: "Mailbox Size",
      category: "email",
      tier: "plan2",
    };

    render(
      <ComparisonAddOnProvider>
        <EnableComplianceAddOn />
        <FeatureComparisonTable
          fromPlan={basePlan({ id: "e5", features: [archive, mailbox] })}
          toPlan={basePlan({ id: "f3" })}
          tiers={testTiers}
          diffs={[
            { feature: archive, status: "lost" },
            { feature: mailbox, status: "lost" },
          ]}
          categories={[
            {
              id: "email",
              name: "Email & Calendar",
              subtitle: "Exchange Online email and calendar services",
              sortOrder: 1,
            },
          ]}
          buyBackRows={{
            "archive-mailbox": { state: "restored-exact", addOn: compliance },
          }}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enable Compliance" }));
    expect(screen.getByRole("button", { name: /Email & Calendar/ })).toHaveTextContent("C");

    const breaking = openFilterGroup("Difference").getByRole("button", { name: /^Breaking$/i });
    fireEvent.click(breaking);
    fireEvent.click(screen.getByRole("button", { name: /filter rows/i }));

    const row = screen.getByRole("button", { name: /Email & Calendar/ });
    expect(within(row).getByText("Compliance")).toBeInTheDocument();
    expect(within(row).getByText("Breaking")).toBeInTheDocument();
    expect(row).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("No features match the selected filters.")).not.toBeInTheDocument();
  });

  it("should mark Restored with Teams Phone in foreground text without a mark", () => {
    const teams = {
      id: "teams-phone-flw",
      label: "Teams Phone",
      name: "Teams Phone Standard for Frontline Workers",
      alsoKnownAs: null,
      pricePerUser: 5,
      pricePerUserAnnualBilledMonthly: 5.25,
      pricePerUserMonthlyTerm: 6,
      includes: [],
      restores: ["teams-phone"],
    };
    const feature = {
      id: "teams-phone",
      name: "Teams Phone",
      category: "teams",
      tier: "plan1",
    };

    render(
      <ComparisonAddOnProvider>
        <EnableTeamsPhoneAddOn />
        <FeatureComparisonTable
          fromPlan={basePlan({ id: "e5", features: [feature] })}
          toPlan={basePlan({ id: "f3" })}
          tiers={testTiers}
          diffs={[{ feature, status: "lost" }]}
          categories={[{ id: "teams", name: "Microsoft Teams", sortOrder: 1 }]}
          buyBackRows={{ "teams-phone": { state: "restored-exact", addOn: teams } }}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Microsoft Teams/ }));
    expect(screen.queryByText("Restored with Teams Phone")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enable Teams Phone" }));
    const restored = screen.getByText("Restored with Teams Phone");
    expect(restored.tagName).toBe("SPAN");
    expect(restored.className).toMatch(/text-foreground/);
    expect(restored.className).not.toMatch(/text-line-/);
    expect(restored.className).not.toMatch(/text-emerald-300/);
    expect(restored.parentElement?.querySelector(".brand-mark")).toBeNull();
    expect(restored.parentElement?.innerHTML).not.toMatch(/(bg|border|text)-line-/);
  });

  it("should not toggle an add-on when its details popup is clicked", () => {
    const securityAddOn = {
      id: "f5-security",
      label: "Security",
      name: "Microsoft Defender Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Security Add-on",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: ["Microsoft Defender for Identity"],
      restores: [],
    };

    render(
      <ComparisonAddOnProvider>
        <FeatureComparisonTable
          fromPlan={basePlan()}
          toPlan={basePlan({ id: "f3", name: "Microsoft 365 F3" })}
          tiers={testTiers}
          diffs={[]}
          categories={[]}
          addOns={[securityAddOn]}
        />
      </ComparisonAddOnProvider>,
    );

    const security = screen.getByRole("switch", { name: "Security +$8.00" });
    fireEvent.focus(security);
    fireEvent.click(screen.getByRole("tooltip"));

    expect(security).toHaveAttribute("aria-checked", "false");
  });

  it("should render a category row without a letter mark or colored side bar", () => {
    renderCategoryRow("productivity", "Office Applications", "unchanged");

    const row = screen.getByRole("button", { name: /Office Applications/ });
    expect(within(row).queryByText("A")).not.toBeInTheDocument();
    expect(row.querySelector(".brand-mark")).toBeNull();
    expect(row.querySelector("span.w-1")).toBeNull();
    expect(row.innerHTML).not.toMatch(/(bg|border|text)-line-/);
  });

  it("should render a glyph for each status in the status text color", () => {
    const rows: { id: string; name: string; status: DiffStatus; glyph: string; profile: RiskProfile }[] = [
      { id: "productivity", name: "Office Applications", status: "unchanged", glyph: "=", profile: "noChange" },
      { id: "email", name: "Email & Calendar", status: "changed", glyph: "≠", profile: "limitsDiffer" },
      { id: "defender", name: "Microsoft Defender", status: "lost", glyph: "!", profile: "breaking" },
      { id: "identity", name: "Identity & Access", status: "downgraded", glyph: "~", profile: "downgrade" },
      { id: "teams", name: "Teams & Collaboration", status: "gained", glyph: "+", profile: "addition" },
    ];
    const features = rows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.id,
      tier: "basic" as const,
    }));

    render(
      <FeatureComparisonTable
        fromPlan={basePlan({ id: "from", features })}
        toPlan={basePlan({ id: "to", features })}
        tiers={testTiers}
        diffs={rows.map((row) => {
          const feature = features.find((item) => item.id === row.id)!;
          return { feature, targetFeature: feature, status: row.status };
        })}
        categories={rows.map((row, index) => ({ id: row.id, name: row.name, sortOrder: index }))}
      />,
    );

    for (const row of rows) {
      const header = screen.getByRole("button", { name: new RegExp(row.name) });
      const glyph = within(header).getByText(row.glyph);
      expect(glyph).toHaveClass("font-display", "font-bold", riskProfileTextClass(row.profile));
      expect(glyph).toHaveAttribute("aria-hidden", "true");
    }

    const legend = openFilterGroup("Difference");
    for (const row of [
      { name: /^Breaking$/i, glyph: "!", profile: "breaking" as const },
      { name: /^Downgrade$/i, glyph: "~", profile: "downgrade" as const },
      { name: /^Addition$/i, glyph: "+", profile: "addition" as const },
      { name: /^Limits differ$/i, glyph: "≠", profile: "limitsDiffer" as const },
      { name: /^No change$/i, glyph: "=", profile: "noChange" as const },
    ]) {
      const toggle = legend.getByRole("button", { name: row.name });
      expect(toggle).toHaveClass("rounded-[6px]");
      expect(toggle).not.toHaveClass("rounded-full");
      const glyph = within(toggle).getByText(row.glyph);
      expect(glyph).toHaveClass("font-display", "font-bold", riskProfileTextClass(row.profile));
      expect(glyph).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("should render an add-on switch gray when off and in the brand fill when on", () => {
    render(
      <ComparisonAddOnProvider>
        <FeatureComparisonTable
          fromPlan={basePlan()}
          toPlan={basePlan({ id: "f3", name: "Microsoft 365 F3" })}
          tiers={testTiers}
          diffs={[]}
          categories={[]}
          addOns={[securityAddOn()]}
        />
      </ComparisonAddOnProvider>,
    );

    const security = screen.getByRole("switch", { name: "Security +$8.00" });
    expect(security).toHaveClass("rounded-[4px]", "bg-surface", "border-border", "text-muted-foreground");
    expect(security).not.toHaveClass("rounded-full");
    expect(security.querySelector(".brand-mark")).toBeNull();

    fireEvent.click(security);

    expect(security).toHaveAttribute("aria-checked", "true");
    expect(security).toHaveClass(
      "bg-[var(--brand-fill)]",
      "text-[color:var(--brand-fill-ink)]",
      "border-[var(--brand-fill)]",
    );
    expect(security.querySelector(".brand-mark")).toBeNull();
  });

  it("should render inclusion badges and the filter count as rectangular tiles", () => {
    renderCategoryRow("defender", "Microsoft Defender", "lost");

    const included = screen.getAllByText("Included")[0];
    expect(included).toHaveClass("rounded-[4px]", "px-2", "py-0.5", "text-xs");
    expect(included).not.toHaveClass("rounded-full");
    expect(included.className).toContain("var(--brand-fill)");
    expect(included.className).not.toMatch(/bg-success|bg-warning|bg-danger/);

    const count = screen.getByText("All rows");
    expect(count).toHaveClass("rounded-[4px]", "px-2", "py-0.5", "text-xs");
    expect(count).not.toHaveClass("rounded-full");
  });
});

function renderCategoryRow(categoryId: string, categoryName: string, status: DiffStatus) {
  const feature = {
    id: `${categoryId}-feature`,
    name: `${categoryName} feature`,
    category: categoryId,
    tier: "basic" as const,
  };
  render(
    <FeatureComparisonTable
      fromPlan={basePlan({ id: "from", features: [feature] })}
      toPlan={basePlan({ id: "to", features: [feature] })}
      tiers={testTiers}
      diffs={[{ feature, targetFeature: feature, status }]}
      categories={[{ id: categoryId, name: categoryName, sortOrder: 1 }]}
    />,
  );
}

function securityAddOn() {
  return {
    id: "f5-security",
    label: "Security",
    name: "Microsoft Defender Suite FLW",
    alsoKnownAs: "Microsoft 365 F5 Security Add-on",
    pricePerUser: 8,
    pricePerUserAnnualBilledMonthly: 8.4,
    pricePerUserMonthlyTerm: 9.6,
    includes: ["Microsoft Defender for Identity"],
    restores: ["defender-endpoint-plan"],
  };
}
