import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CalloutCard, CalloutDiffCounts } from "@/components/CalloutCard";

const SEVERITIES = [
  { severity: "low", fill: "var(--semantic-success)", ink: "var(--ink-on-success)" },
  { severity: "warning", fill: "var(--semantic-warning)", ink: "var(--ink-on-warning)" },
  { severity: "high", fill: "var(--semantic-danger)", ink: "var(--ink-on-danger)" },
] as const;

describe("CalloutCard", () => {
  it("should be a themed card with no tab shape", () => {
    const { container } = render(
      <CalloutCard severity="low" label="Risk of Change · Low">
        <p>body</p>
      </CalloutCard>,
    );

    const card = screen.getByTestId("callout-card");
    expect(card).toHaveClass("brand-card", "p-[var(--card-padding)]");
    expect(container.querySelector("svg")).toBeNull();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("should put the label in a header row above the body", () => {
    render(
      <CalloutCard severity="low" label="Risk of Change · Low">
        <p>body</p>
      </CalloutCard>,
    );

    const label = screen.getByTestId("callout-label");
    expect(label).toHaveTextContent("Risk of Change · Low");
    expect(label).toHaveClass("rounded-[var(--button-radius)]", "brand-display");
    expect(label.className).not.toMatch(/absolute|font-mono|uppercase/);
    expect(label.compareDocumentPosition(screen.getByText("body")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each(SEVERITIES)("should color the $severity outline and label from status tokens", ({ severity, fill, ink }) => {
    render(
      <CalloutCard severity={severity} label="Label">
        <p>body</p>
      </CalloutCard>,
    );

    expect(screen.getByTestId("callout-card").style.borderColor).toBe(fill);
    expect(screen.getByTestId("callout-label")).toHaveStyle({ background: fill, color: ink });
  });

  it("should render display-font diff counts with colored glyphs only", () => {
    const { container } = render(
      <CalloutDiffCounts additions={43} downgrades={0} breaking={0} />,
    );

    expect(container.firstElementChild).toHaveClass("font-display");
    expect(container.firstElementChild?.className).not.toMatch(/font-mono/);

    expect(screen.getByText("+43")).toHaveClass("text-success");
    expect(screen.getByText("additions")).toHaveClass("text-muted-foreground");
    expect(screen.getByText("~0")).toHaveClass("text-warning");
    expect(screen.getByText("!0")).toHaveClass("text-danger");
  });
});
