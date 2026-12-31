import { describe, it, expect, vi, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ImpactTooltip } from "@/components/migration/ImpactTooltip";
import { ImpactTooltipCard } from "@/components/migration/ImpactTooltipCard";
import { HOVER_REVEAL_DELAY_MS } from "@/components/migration/useHoverReveal";
import type { RowImpactPresentation } from "@/lib/migrationRowImpact";

const impact: RowImpactPresentation = {
  kind: "breaking",
  message: "Teams calling is not in the destination plan.",
  linkToDisclaimer: false,
  impactType: "user",
  severity: "high",
  userFacingNote: "Users lose PSTN calling.",
  adminFacingNote: null,
  complianceFacingNote: null,
  isRegression: false,
};

describe("ImpactTooltip", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render the tooltip outside an overflow scroller so it is not clipped", async () => {
    vi.useFakeTimers();
    render(
      <div data-testid="scroller" className="overflow-x-auto">
        <ImpactTooltip impact={impact} onOpenDrawer={null}>
          <button type="button">See impact</button>
        </ImpactTooltip>
      </div>,
    );

    fireEvent.mouseEnter(screen.getByText("See impact"));
    await act(async () => {
      vi.advanceTimersByTime(HOVER_REVEAL_DELAY_MS);
    });

    const tooltip = screen.getByRole("tooltip");
    const scroller = screen.getByTestId("scroller");
    expect(scroller.contains(tooltip)).toBe(false);
    expect(document.body.contains(tooltip)).toBe(true);
    expect(tooltip).toHaveStyle({ position: "fixed" });
  });

  it("should render severity and type tags as rectangular tiles", () => {
    render(
      <ImpactTooltipCard
        impact={impact}
        onOpenDrawer={null}
        placement="left"
        style={{}}
        onShow={() => {}}
        onHide={() => {}}
      />,
    );

    const high = screen.getByText("High");
    expect(high).toHaveClass(
      "rounded-[4px]",
      "px-2",
      "py-0.5",
      "text-xs",
      "bg-surface",
      "text-foreground",
    );
    expect(high).not.toHaveClass("rounded-full");
    expect(high.className).toMatch(
      /color-mix\(in_srgb,var\(--foreground\)_40%,var\(--border\)\)/,
    );
    expect(high.className).not.toMatch(/bg-warning|text-ink-on-warning|border-warning/);

    const userImpact = screen.getByText("User Impact");
    expect(userImpact).toHaveClass("rounded-[4px]", "text-foreground", "text-xs");
    expect(userImpact.className).not.toMatch(/text-accent|bg-accent|text-\[#|bg-\[#/);
  });

  it("should render a regression tag on the theme fill", () => {
    render(
      <ImpactTooltipCard
        impact={{ ...impact, isRegression: true }}
        onOpenDrawer={null}
        placement="left"
        style={{}}
        onShow={() => {}}
        onHide={() => {}}
      />,
    );

    const regression = screen.getByText("Regression");
    expect(regression).toHaveClass("bg-surface", "text-foreground");
    expect(regression.className).toMatch(
      /color-mix\(in_srgb,var\(--foreground\)_40%,var\(--border\)\)/,
    );
    expect(regression.className).not.toMatch(/bg-warning|text-ink-on-warning/);
  });

  it("should render critical on the brand fill and medium as a quiet theme pill", () => {
    const { rerender } = render(
      <ImpactTooltipCard
        impact={{ ...impact, severity: "critical" }}
        onOpenDrawer={null}
        placement="left"
        style={{}}
        onShow={() => {}}
        onHide={() => {}}
      />,
    );

    const critical = screen.getByText("Critical");
    expect(critical).toHaveClass(
      "bg-[var(--brand-fill)]",
      "text-[color:var(--brand-fill-ink)]",
    );
    expect(critical.className).not.toMatch(/bg-danger|bg-warning/);

    rerender(
      <ImpactTooltipCard
        impact={{ ...impact, severity: "medium" }}
        onOpenDrawer={null}
        placement="left"
        style={{}}
        onShow={() => {}}
        onHide={() => {}}
      />,
    );

    const medium = screen.getByText("Medium");
    expect(medium).toHaveClass("border-border", "bg-surface", "text-foreground");
    expect(medium.className).not.toMatch(/border-warning|text-status-warning-text/);
  });
});
