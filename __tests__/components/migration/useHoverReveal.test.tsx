import { describe, it, expect, vi, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useHoverReveal } from "@/components/migration/useHoverReveal";

function HoverProbe() {
  const { visible, scheduleHide, revealNow } = useHoverReveal();
  return (
    <button type="button" onMouseLeave={scheduleHide} onFocus={revealNow}>
      trigger
      {visible ? <span role="tooltip">open</span> : null}
    </button>
  );
}

describe("useHoverReveal", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should keep a refocused hover open when hide was scheduled twice", async () => {
    vi.useFakeTimers();
    render(<HoverProbe />);
    const trigger = screen.getByRole("button", { name: "trigger" });

    fireEvent.focus(trigger);
    fireEvent.mouseLeave(trigger);
    fireEvent.mouseLeave(trigger);
    fireEvent.focus(trigger);

    await act(async () => {
      vi.advanceTimersByTime(80);
    });

    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
