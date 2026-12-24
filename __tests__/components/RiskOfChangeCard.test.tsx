import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RiskOfChangeCard } from "@/components/migration/RiskOfChangeCard";
import type { RiskAssessment } from "@/lib/migrationPresentation";

const baseAssessment: RiskAssessment = {
  level: "low",
  score: 10,
  message: "Gains outweigh losses. This transition is low risk.",
  additions: 2,
  breaking: 0,
  downgrades: 0,
};

describe("RiskOfChangeCard", () => {
  it("should show low risk tongue label and score for low level", () => {
    render(<RiskOfChangeCard assessment={baseAssessment} />);

    const label = screen.getByText("Risk of Change · Low");
    expect(label).toBeInTheDocument();
    expect(label).toHaveClass("font-display", "font-bold", "text-[13px]");
    expect(screen.getByTestId("callout-card")).toHaveClass("rounded-lg");
    expect(screen.getByTestId("callout-card").style.background).toBe("var(--surface)");
    expect(screen.getByText(/Score: 10\/100/)).toBeInTheDocument();
    expect(screen.getByText(baseAssessment.message)).toBeInTheDocument();
    expect(screen.getByTestId("callout-tongue-svg")).toBeInTheDocument();
  });

  it("should show medium risk tongue label when level is medium", () => {
    const assessment: RiskAssessment = {
      ...baseAssessment,
      level: "medium",
      score: 40,
      message: "There are trade-offs in this move.",
    };
    render(<RiskOfChangeCard assessment={assessment} />);

    expect(screen.getByText("Risk of Change · Medium")).toBeInTheDocument();
    expect(screen.getByTestId("callout-card").style.background).toBe("var(--surface)");
    expect(screen.getByText(/Score: 40\/100/)).toBeInTheDocument();
  });

  it("should show high risk tongue label and diff counts when provided", () => {
    const assessment: RiskAssessment = {
      ...baseAssessment,
      level: "high",
      score: 87,
      message: "Breaking changes detected.",
      breaking: 4,
      downgrades: 1,
      additions: 3,
    };
    const detailLines = [
      { label: "4 breaking", tone: "red" as const, dot: true },
      { label: "1 downgrade", tone: "amber" as const, dot: true },
      { label: "3 additions", tone: "emerald" as const, dot: true },
    ];

    render(
      <RiskOfChangeCard assessment={assessment} additionsLine="• 3 additions" detailLines={detailLines} />,
    );

    expect(screen.getByText("Risk of Change · High")).toBeInTheDocument();
    expect(screen.getByTestId("callout-card").style.background).toBe("var(--surface)");
    expect(screen.getByText(/Score: 87\/100/)).toBeInTheDocument();
    expect(screen.getByText("Breaking changes detected.")).toBeInTheDocument();
    expect(screen.getByText("+3")).toBeInTheDocument();
    expect(screen.getByText("!4")).toBeInTheDocument();
  });

  it("should render additions via display-font diff counts for low risk", () => {
    render(
      <RiskOfChangeCard assessment={baseAssessment} additionsLine="• 5 additions" />,
    );

    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.getByText("additions")).toBeInTheDocument();
  });

  it("should not render licensing research inside the risk tongue card", () => {
    render(<RiskOfChangeCard assessment={baseAssessment} />);

    expect(screen.queryByText("LICENSING RESEARCH")).not.toBeInTheDocument();
    expect(screen.queryByText("./LICENSING_RESEARCH")).not.toBeInTheDocument();
  });
});
