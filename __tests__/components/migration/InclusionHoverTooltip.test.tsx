import { describe, it, expect, vi, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { InclusionHoverTooltip } from "@/components/migration/InclusionHoverTooltip";
import { HOVER_REVEAL_DELAY_MS } from "@/components/migration/useHoverReveal";

describe("InclusionHoverTooltip", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should fade the label in after a pause, and stay hidden when the pointer only passes through", async () => {
    vi.useFakeTimers();
    render(
      <div data-testid="scroller" className="overflow-x-auto">
        <InclusionHoverTooltip label="Partially included">
          <span>icon</span>
        </InclusionHoverTooltip>
      </div>,
    );

    fireEvent.mouseEnter(screen.getByText("icon"));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByText("icon"));
    await act(async () => {
      vi.advanceTimersByTime(HOVER_REVEAL_DELAY_MS);
    });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.mouseEnter(screen.getByText("icon"));
    await act(async () => {
      vi.advanceTimersByTime(HOVER_REVEAL_DELAY_MS);
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Partially included");
    expect(tooltip.className).toMatch(/hover-reveal-fade/);
    expect(screen.getByTestId("scroller").contains(tooltip)).toBe(false);
    expect(document.body.contains(tooltip)).toBe(true);
  });
});
