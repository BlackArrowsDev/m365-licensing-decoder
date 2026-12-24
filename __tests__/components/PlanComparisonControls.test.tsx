import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { HOVER_REVEAL_DELAY_MS } from "@/components/migration/useHoverReveal";
import { PlanComparisonControls } from "@/components/migration/PlanComparisonControls";
import {
  ComparisonAddOnProvider,
  useComparisonAddOns,
} from "@/components/migration/ComparisonAddOnContext";
import type { Plan } from "@/lib/types";
import { formatPriceDelta } from "@/lib/migrationPresentation";
import {
  annualUpfrontSavingsPromoLabel,
  monthToMonthUnavailableHint,
} from "@/lib/pricingDisplay";
import type { FrontlineBuyBackTransition } from "@/lib/frontlineBuyBack";
import { SOLID_PILL } from "@/lib/solidFill";

const { mockPush } = vi.hoisted(() => ({
  mockPush: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

function mkPlan(
  id: string,
  name: string,
  pricePerUser: number,
  options: {
    annualBilledMonthly?: number | null;
    monthlyTerm?: number | null;
    family?: string;
  } = {},
): Plan {
  const annualBilledMonthly =
    options.annualBilledMonthly === undefined
      ? Number((pricePerUser * 1.05).toFixed(2))
      : options.annualBilledMonthly;
  const monthlyTerm =
    options.monthlyTerm === undefined
      ? Number((pricePerUser * 1.2).toFixed(2))
      : options.monthlyTerm;
  return {
    id,
    name,
    family: options.family ?? "enterprise",
    maxUsers: 300,
    pricePerUser,
    pricePerUserAnnualBilledMonthly: annualBilledMonthly,
    pricePerUserMonthlyTerm: monthlyTerm,
    features: [],
  };
}

const buyBack: FrontlineBuyBackTransition = {
  rows: {},
  countedAddOnIds: ["f5-security", "f5-compliance"],
  countedAddOns: [
    {
      id: "f5-security",
      label: "Security",
      name: "Microsoft Defender Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Security Add-on",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: [
        "Microsoft Defender for Identity",
        "Microsoft Defender for Cloud Apps",
      ],
      restores: ["defender-endpoint-plan"],
    },
    {
      id: "f5-compliance",
      label: "Compliance",
      name: "Microsoft Purview Suite FLW",
      alsoKnownAs: "Microsoft 365 F5 Compliance Add-on",
      pricePerUser: 8,
      pricePerUserAnnualBilledMonthly: 8.4,
      pricePerUserMonthlyTerm: 9.6,
      includes: [
        "Microsoft Defender for Cloud Apps",
        "Records Management",
      ],
      caution:
        "Sensitivity labelling from this component does not work on an F3 base, because the Standard tier it depends on is not included.",
      restores: ["dlp"],
    },
  ],
  combinedSuiteOption: {
    name: "Microsoft Defender + Purview Suite FLW",
    alsoKnownAs: "Microsoft 365 F5 Security + Compliance Add-on",
    pricePerUser: 13,
    pricePerUserAnnualBilledMonthly: 13.65,
    pricePerUserMonthlyTerm: 15.6,
    includes: ["Office 365 Safe Documents"],
  },
  unadjustedSavings: {
    "annual-upfront": 29,
    "annual-monthly": 30.45,
    "monthly-term": 34.8,
  },
};

function ToggleAddOn({ id }: { id: string }) {
  const comparison = useComparisonAddOns();
  return (
    <button type="button" onClick={() => comparison?.toggleAddOn(id)}>
      Toggle {id}
    </button>
  );
}

describe("PlanComparisonControls", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should call router.push with migrate path when current plan changes", () => {
    const from = mkPlan("business-basic", "Microsoft 365 Business Basic", 7, {
      family: "business",
    });
    const to = mkPlan("e3", "Microsoft 365 E3", 39);
    const other = mkPlan("e5", "Microsoft 365 E5", 60);
    const plans = [from, to, other];

    render(<PlanComparisonControls plans={plans} fromPlan={from} toPlan={to} />);

    fireEvent.change(screen.getByLabelText("Current plan"), {
      target: { value: "e5" },
    });

    expect(mockPush).toHaveBeenCalledWith("/migrate/e5/e3");
  });

  it("should call router.push with migrate path when compare-to plan changes", () => {
    const from = mkPlan("business-basic", "Microsoft 365 Business Basic", 7, {
      family: "business",
    });
    const to = mkPlan("e3", "Microsoft 365 E3", 39);
    const other = mkPlan("e5", "Microsoft 365 E5", 60);
    const plans = [from, to, other];

    render(<PlanComparisonControls plans={plans} fromPlan={from} toPlan={to} />);

    fireEvent.change(screen.getByLabelText("Compare to plan"), {
      target: { value: "e5" },
    });

    expect(mockPush).toHaveBeenCalledWith("/migrate/business-basic/e5");
  });

  it("should expose only one billing period control for the card", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    expect(screen.getAllByRole("group", { name: "Billing period" })).toHaveLength(1);
  });

  it("should render three purchase-option segments", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    expect(screen.getByRole("button", { name: "Annual, upfront" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Annual, monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Month-to-month" })).toBeInTheDocument();
  });

  it("should show the matching amount and label for each purchase option", () => {
    const from = mkPlan("e3", "Microsoft 365 E3", 39, {
      annualBilledMonthly: 40.95,
      monthlyTerm: 46.8,
    });
    const to = mkPlan("e5", "Microsoft 365 E5", 60, {
      annualBilledMonthly: 63,
      monthlyTerm: 72,
    });
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    expect(screen.getByText("$39.00")).toBeInTheDocument();
    expect(screen.getByText("$60.00")).toBeInTheDocument();
    expect(
      screen.getAllByText("/user/month, annual term paid upfront").length,
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Annual, monthly" }));

    expect(screen.getByText("$40.95")).toBeInTheDocument();
    expect(screen.getByText("$63.00")).toBeInTheDocument();
    expect(
      screen.getAllByText("/user/month, annual term billed monthly").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("$46.80")).not.toBeInTheDocument();
    expect(screen.queryByText("/user/month, billed monthly")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));

    expect(screen.getByText("$46.80")).toBeInTheDocument();
    expect(screen.getByText("$72.00")).toBeInTheDocument();
    expect(screen.getAllByText("/user/month, month-to-month").length).toBeGreaterThan(
      0,
    );
    expect(
      screen.queryByText("/user/month, annual term billed monthly"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("/user/month, billed monthly")).not.toBeInTheDocument();
  });

  it("should hide the savings chip when annual upfront is already selected", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    expect(
      screen.queryByText(annualUpfrontSavingsPromoLabel("monthly-term")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(annualUpfrontSavingsPromoLabel("annual-monthly")),
    ).not.toBeInTheDocument();
  });

  it("should show one savings chip naming annual upfront when month-to-month is selected", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));

    expect(
      screen.getByText(annualUpfrontSavingsPromoLabel("monthly-term")),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(annualUpfrontSavingsPromoLabel("annual-monthly")),
    ).not.toBeInTheDocument();
  });

  it("should show one savings chip naming annual upfront when annual billed monthly is selected", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    fireEvent.click(screen.getByRole("button", { name: "Annual, monthly" }));

    expect(
      screen.getByText(annualUpfrontSavingsPromoLabel("annual-monthly")),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(annualUpfrontSavingsPromoLabel("monthly-term")),
    ).not.toBeInTheDocument();
  });

  it("should hide the savings chip when annual upfront is not offered for the pair", () => {
    const from = { ...mkPlan("a", "Plan A", 10), pricePerUser: null } as unknown as Plan;
    const to = { ...mkPlan("b", "Plan B", 20), pricePerUser: null } as unknown as Plan;
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));
    expect(
      screen.queryByText(annualUpfrontSavingsPromoLabel("monthly-term")),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Annual, monthly" }));
    expect(
      screen.queryByText(annualUpfrontSavingsPromoLabel("annual-monthly")),
    ).not.toBeInTheDocument();
  });

  it("should style the savings promo as a compact status chip, not a pill", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));

    const chip = screen.getByText(annualUpfrontSavingsPromoLabel("monthly-term"));
    expect(chip.className).toMatch(/text-xs/);
    expect(chip.className).toMatch(/font-semibold/);
    expect(chip.className).not.toMatch(/font-mono/);
    expect(chip.className).not.toMatch(/uppercase/);
    expect(chip.className).not.toMatch(/text-\[11px\]/);
    expect(chip.className).toMatch(/rounded-md/);
    expect(chip.className).not.toMatch(/rounded-full/);
    expect(chip.className).toContain(SOLID_PILL.success);
    expect(chip.className).not.toMatch(/bg-success\/10/);
    expect(chip.className).not.toMatch(/text-success/);
    expect(chip.className).toMatch(/max-w-full/);
    expect(chip.className).not.toMatch(/whitespace-nowrap/);
    expect(chip.className).not.toMatch(/shrink-0/);
  });

  it("should show stored prices and delta when month-to-month is selected", () => {
    const from = mkPlan("a", "Plan A", 10, { monthlyTerm: 12 });
    const to = mkPlan("b", "Plan B", 20, { monthlyTerm: 24 });
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));

    expect(screen.getByText("$12.00")).toBeInTheDocument();
    expect(screen.getByText("$24.00")).toBeInTheDocument();
    expect(screen.getByText(formatPriceDelta(12))).toBeInTheDocument();
  });

  it("should lock billing to annual-upfront and disable month-to-month when either plan lacks it", () => {
    const from = mkPlan("business-basic", "Microsoft 365 Business Basic", 7, {
      family: "business",
    });
    const to = mkPlan("intune", "Microsoft Intune", 8, {
      monthlyTerm: null,
    });
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    const monthly = screen.getByRole("button", { name: "Month-to-month" });
    expect(monthly).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("tooltip", {
        name: monthToMonthUnavailableHint(from, to, "monthly-term"),
      }),
    ).toBeInTheDocument();

    fireEvent.click(monthly);
    expect(
      screen.getAllByText("/user/month, annual term paid upfront").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("n/a")).not.toBeInTheDocument();
  });

  it("should name the blocking plan in the unavailable tooltip", () => {
    const from = mkPlan("business-basic", "Microsoft 365 Business Basic", 7, {
      family: "business",
    });
    const to = mkPlan("intune", "Microsoft Intune", 8, {
      monthlyTerm: null,
    });
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    expect(
      screen.getByRole("tooltip", {
        name: /a monthly term is not offered for microsoft intune/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("tooltip", {
        name: /enterprise plans|frontline plans/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("should keep month-to-month enabled when both plans support it", () => {
    const from = mkPlan("a", "Plan A", 10);
    const to = mkPlan("b", "Plan B", 20);
    render(<PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />);

    expect(screen.getByRole("button", { name: "Month-to-month" })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("should include every plan in both dropdowns", () => {
    const from = mkPlan("business-basic", "Microsoft 365 Business Basic", 7, {
      family: "business",
    });
    const to = mkPlan("e3", "Microsoft 365 E3", 39);
    const other = mkPlan("e5", "Microsoft 365 E5", 60);
    render(
      <PlanComparisonControls plans={[from, to, other]} fromPlan={from} toPlan={to} />,
    );

    const allIds = ["business-basic", "e3", "e5"];
    const fromValues = Array.from(
      screen.getByLabelText("Current plan").querySelectorAll("option"),
    ).map((o) => (o as HTMLOptionElement).value);
    const toValues = Array.from(
      screen.getByLabelText("Compare to plan").querySelectorAll("option"),
    ).map((o) => (o as HTMLOptionElement).value);

    expect(fromValues).toEqual(allIds);
    expect(toValues).toEqual(allIds);
  });

  it("should swap plans when current-plan selects the compare-to plan", () => {
    const from = mkPlan("e5", "Microsoft 365 E5", 60);
    const to = mkPlan("business-premium", "Microsoft 365 Business Premium", 22, {
      family: "business",
    });
    const other = mkPlan("business-standard", "Microsoft 365 Business Standard", 14, {
      family: "business",
    });
    render(
      <PlanComparisonControls plans={[from, to, other]} fromPlan={from} toPlan={to} />,
    );

    fireEvent.change(screen.getByLabelText("Current plan"), {
      target: { value: "business-premium" },
    });

    expect(mockPush).toHaveBeenCalledWith("/migrate/business-premium/e5");
  });

  it("should swap plans when compare-to selects the current plan", () => {
    const from = mkPlan("e5", "Microsoft 365 E5", 60);
    const to = mkPlan("business-premium", "Microsoft 365 Business Premium", 22, {
      family: "business",
    });
    const other = mkPlan("business-standard", "Microsoft 365 Business Standard", 14, {
      family: "business",
    });
    render(
      <PlanComparisonControls plans={[from, to, other]} fromPlan={from} toPlan={to} />,
    );

    fireEvent.change(screen.getByLabelText("Compare to plan"), {
      target: { value: "e5" },
    });

    expect(mockPush).toHaveBeenCalledWith("/migrate/business-premium/e5");
  });

  it("should swap plans when the swap button is clicked", () => {
    const from = mkPlan("e5", "Microsoft 365 E5", 60);
    const to = mkPlan("business-premium", "Microsoft 365 Business Premium", 22, {
      family: "business",
    });
    render(
      <PlanComparisonControls plans={[from, to]} fromPlan={from} toPlan={to} />,
    );

    const swap = screen.getByRole("button", { name: "Swap plans" });
    expect(swap).toHaveTextContent("Swap");
    expect(swap.className).toMatch(/rounded-\[6px\]/);
    expect(swap.className).not.toMatch(/rounded-full/);

    fireEvent.click(swap);

    expect(mockPush).toHaveBeenCalledWith("/migrate/business-premium/e5");
  });

  it("should hide add-on switches and the former savings block without a provider", () => {
    const from = mkPlan("e3", "Microsoft 365 E3", 39);
    const to = mkPlan("f3", "Microsoft 365 F3", 10);

    render(
      <PlanComparisonControls
        plans={[from, to]}
        fromPlan={from}
        toPlan={to}
        buyBack={buyBack}
      />,
    );

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(screen.queryByText("Unadjusted saving")).not.toBeInTheDocument();
    expect(screen.queryByText("Adjusted saving")).not.toBeInTheDocument();
  });

  it("should fold selected add-on prices into F3 without showing switches in billing", async () => {
    const from = mkPlan("e3", "Microsoft 365 E3", 39);
    const to = mkPlan("f3", "Microsoft 365 F3", 10);

    render(
      <ComparisonAddOnProvider>
        <ToggleAddOn id="f5-security" />
        <ToggleAddOn id="f5-compliance" />
        <PlanComparisonControls
          plans={[from, to]}
          fromPlan={from}
          toPlan={to}
          buyBack={buyBack}
        />
      </ComparisonAddOnProvider>,
    );

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(screen.getByText("$10.00")).toBeInTheDocument();
    expect(screen.getByText("($29.00)")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: /combined security and compliance suite/i,
      }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-security" }));

    expect(screen.getByText("$18.00")).toBeInTheDocument();
    expect(screen.getByText("$10.00 plan + $8.00 add-ons")).toBeInTheDocument();
    expect(screen.getByText("($21.00)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-compliance" }));

    expect(screen.getByText("$26.00")).toBeInTheDocument();
    expect(screen.getByText("$10.00 plan + $16.00 add-ons")).toBeInTheDocument();
    expect(screen.getByText("($13.00)")).toBeInTheDocument();
    const combinedInfo = screen.getByRole("button", {
      name: /combined security and compliance suite/i,
    });
    vi.useFakeTimers();
    fireEvent.mouseEnter(combinedInfo);
    await act(async () => {
      vi.advanceTimersByTime(HOVER_REVEAL_DELAY_MS);
    });
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      /Microsoft Defender \+ Purview Suite FLW.*\$13\.00.*cheaper.*Office 365 Safe Documents.*not identical/i,
    );
  });

  it("should show Microsoft names, former names, inclusions, and cautions in switch info", () => {
    const from = mkPlan("e3", "Microsoft 365 E3", 39);
    const to = mkPlan("f3", "Microsoft 365 F3", 10);

    render(
      <ComparisonAddOnProvider>
        <PlanComparisonControls
          plans={[from, to]}
          fromPlan={from}
          toPlan={to}
          buyBack={buyBack}
        />
      </ComparisonAddOnProvider>,
    );

    expect(screen.queryByRole("button", { name: "About Compliance add-on" })).not.toBeInTheDocument();
  });

  it("should update switch prices and the total for month-to-month billing", () => {
    const from = mkPlan("e3", "Microsoft 365 E3", 39);
    const to = mkPlan("f3", "Microsoft 365 F3", 10);

    render(
      <ComparisonAddOnProvider>
        <ToggleAddOn id="f5-security" />
        <ToggleAddOn id="f5-compliance" />
        <PlanComparisonControls
          plans={[from, to]}
          fromPlan={from}
          toPlan={to}
          buyBack={buyBack}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-security" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-compliance" }));

    expect(screen.getByText("$31.20")).toBeInTheDocument();
    expect(screen.getByText("($15.60)")).toBeInTheDocument();
  });

  it("should total all three E5 add-ons for annual billing paid monthly", () => {
    const from = mkPlan("e5", "Microsoft 365 E5", 60, {
      annualBilledMonthly: 63,
    });
    const to = mkPlan("f3", "Microsoft 365 F3", 10, {
      annualBilledMonthly: 10.5,
    });
    const fixture = structuredClone(buyBack);
    fixture.countedAddOnIds.push("teams-phone-flw");
    fixture.countedAddOns.push({
      id: "teams-phone-flw",
      label: "Teams Phone",
      name: "Teams Phone Standard for Frontline Workers",
      alsoKnownAs: null,
      pricePerUser: 5,
      pricePerUserAnnualBilledMonthly: 5.25,
      pricePerUserMonthlyTerm: 6,
      includes: [],
      restores: ["teams-phone"],
    });

    render(
      <ComparisonAddOnProvider>
        <ToggleAddOn id="f5-security" />
        <ToggleAddOn id="f5-compliance" />
        <ToggleAddOn id="teams-phone-flw" />
        <PlanComparisonControls
          plans={[from, to]}
          fromPlan={from}
          toPlan={to}
          buyBack={fixture}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Annual, monthly" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-security" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-compliance" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle teams-phone-flw" }));

    expect(screen.getByText("$32.55")).toBeInTheDocument();
    expect(screen.getByText("$10.50 plan + $22.05 add-ons")).toBeInTheDocument();
    expect(screen.getByText("($30.45)")).toBeInTheDocument();
  });

  it("should qualify the F3 total when a selected add-on price is not confirmed", () => {
    const from = mkPlan("e3", "Microsoft 365 E3", 39);
    const to = mkPlan("f3", "Microsoft 365 F3", 10);
    const fixture = structuredClone(buyBack);
    fixture.countedAddOns[0].pricePerUserMonthlyTerm = null;

    render(
      <ComparisonAddOnProvider>
        <ToggleAddOn id="f5-security" />
        <PlanComparisonControls
          plans={[from, to]}
          fromPlan={from}
          toPlan={to}
          buyBack={fixture}
        />
      </ComparisonAddOnProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Month-to-month" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle f5-security" }));

    expect(
      screen.getByText(/before add-on cost, which is not yet confirmed/i),
    ).toBeInTheDocument();
  });
});
