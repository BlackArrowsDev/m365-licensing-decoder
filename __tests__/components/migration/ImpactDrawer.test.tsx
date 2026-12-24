import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ImpactDrawer } from "@/components/migration/ImpactDrawer";
import type { DrawerState } from "@/components/migration/ImpactDrawer";

const drawerState: DrawerState = {
  featureName: "Microsoft Teams",
  fromPlanName: "Business Basic",
  toPlanName: "Business Standard",
  impact: {
    kind: null,
    message: "Feature availability changes on migration.",
    linkToDisclaimer: false,
    impactType: null,
    severity: null,
    userFacingNote: null,
    adminFacingNote: null,
    complianceFacingNote: null,
    isRegression: false,
  },
};

describe("ImpactDrawer", () => {
  it("should style the footer disclaimer with muted foreground text", () => {
    render(<ImpactDrawer state={drawerState} onClose={() => {}} />);

    const disclaimer = screen.getByText(/Impact assessments are based on Microsoft licensing research/i);

    expect(disclaimer).toHaveClass("text-muted-foreground");
    expect(disclaimer).not.toHaveClass("text-foreground0");
  });

  it("should show add-on detail, restoration level, price, and inclusions", () => {
    render(
      <ImpactDrawer
        state={{
          ...drawerState,
          buyBack: {
            state: "restored-above",
            addOn: {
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
            restoredValue: "Plan 2",
            startingValue: "Plan 1",
          },
        }}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("Add-on")).toBeInTheDocument();
    expect(
      screen.getByText(/Security restores this row with Microsoft Defender Suite FLW/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/formerly Microsoft 365 F5 Security Add-on/i)).toBeInTheDocument();
    expect(screen.getByText(/Restored at Plan 2\. You had Plan 1\./)).toBeInTheDocument();
    expect(screen.getByText(/costs \$8\.00/i)).toBeInTheDocument();
    expect(screen.getByText("Microsoft Defender for Identity")).toBeInTheDocument();
    expect(screen.getByText("Microsoft Defender for Cloud Apps")).toBeInTheDocument();
  });

  it("should distinguish unconfirmed coverage from no restoration", () => {
    const { rerender } = render(
      <ImpactDrawer
        state={{
          ...drawerState,
          buyBack: { state: "not-confirmed" },
        }}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("Add-on coverage not confirmed.")).toBeInTheDocument();

    rerender(
      <ImpactDrawer
        state={{
          ...drawerState,
          buyBack: { state: "not-restored" },
        }}
        onClose={() => {}}
      />,
    );

    expect(
      screen.getByText("Not restored by the Frontline add-ons shown here."),
    ).toBeInTheDocument();
  });

  it("should render critical and breaking tiles in danger ink", () => {
    render(
      <ImpactDrawer
        state={{
          ...drawerState,
          impact: {
            ...drawerState.impact,
            kind: "breaking",
            severity: "critical",
            adminFacingNote: "Admins lose a control.",
          },
        }}
        onClose={() => {}}
      />,
    );

    const critical = screen.getByText("Critical");
    expect(critical).toHaveClass("rounded-[4px]", "px-2", "py-0.5", "text-xs", "bg-danger", "text-ink-on-danger");
    expect(critical).not.toHaveClass("rounded-full");
    expect(screen.getByText("Breaking Change")).toHaveClass(
      "rounded-[4px]",
      "bg-danger",
      "text-ink-on-danger",
    );
    expect(screen.getByText("Admin / IT Impact")).toHaveClass("text-muted-foreground");
  });

  it("should render high and reduced tiles in warning ink", () => {
    render(
      <ImpactDrawer
        state={{
          ...drawerState,
          impact: {
            ...drawerState.impact,
            kind: "downgrade",
            severity: "high",
          },
        }}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText("High")).toHaveClass("bg-warning", "text-ink-on-warning", "rounded-[4px]");
    expect(screen.getByText("Capability Reduced")).toHaveClass(
      "rounded-[4px]",
      "bg-warning",
      "text-ink-on-warning",
    );
  });

  it("should render medium as an unfilled warning outline and keep low muted", () => {
    const { rerender } = render(
      <ImpactDrawer
        state={{
          ...drawerState,
          impact: { ...drawerState.impact, severity: "medium" },
        }}
        onClose={() => {}}
      />,
    );

    const medium = screen.getByText("Medium");
    expect(medium).toHaveClass("rounded-[4px]", "border-warning", "text-status-warning-text");
    expect(medium.className).not.toMatch(/bg-warning|bg-\[#fbbf24\]|bg-\[#f59e0b\]/);

    rerender(
      <ImpactDrawer
        state={{
          ...drawerState,
          impact: { ...drawerState.impact, severity: "low" },
        }}
        onClose={() => {}}
      />,
    );

    const low = screen.getByText("Low");
    expect(low).toHaveClass("rounded-[4px]", "text-muted-foreground");
    expect(low.className).toMatch(/color-mix/);
  });
});
