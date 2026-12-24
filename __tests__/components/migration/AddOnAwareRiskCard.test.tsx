import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AddOnAwareRiskCard } from "@/components/migration/AddOnAwareRiskCard";
import {
  ComparisonAddOnProvider,
  useComparisonAddOns,
} from "@/components/migration/ComparisonAddOnContext";
import type { MigrationDiff } from "@/lib/types";

const plan = {
  id: "e5",
  name: "Microsoft 365 E5",
  family: "enterprise",
  maxUsers: null,
  pricePerUser: 60,
  pricePerUserAnnualBilledMonthly: 63,
  pricePerUserMonthlyTerm: 72,
  features: [],
};

const diff: MigrationDiff = {
  from: plan,
  to: { ...plan, id: "f3", name: "Microsoft 365 F3", pricePerUser: 10 },
  priceDelta: -50,
  features: [
    {
      feature: { id: "sec", name: "Security", category: "defender", tier: "plan2" },
      status: "lost",
    },
    {
      feature: { id: "other", name: "Other", category: "email", tier: "plan1" },
      status: "lost",
    },
    {
      feature: { id: "hold", name: "Hold", category: "email", tier: "plan1" },
      status: "downgraded",
    },
  ],
};

function ToggleSecurity() {
  const comparison = useComparisonAddOns();
  return (
    <button type="button" onClick={() => comparison?.toggleAddOn("f5-security")}>
      Toggle Security
    </button>
  );
}

describe("AddOnAwareRiskCard", () => {
  it("should keep plan loss counts when a restoring add-on is switched on", () => {
    render(
      <ComparisonAddOnProvider>
        <ToggleSecurity />
        <AddOnAwareRiskCard
          diff={diff}
          hasCriticalResearch={false}
          riskOverlay={null}
        />
      </ComparisonAddOnProvider>,
    );

    expect(screen.getByText("!2")).toBeInTheDocument();
    expect(screen.getByText("~1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Toggle Security" }));

    expect(screen.getByText("!2")).toBeInTheDocument();
    expect(screen.queryByText("!1")).not.toBeInTheDocument();
    expect(screen.getByText("~1")).toBeInTheDocument();
  });
});
