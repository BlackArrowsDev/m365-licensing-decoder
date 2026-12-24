import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  CalloutCard,
  CalloutDiffCounts,
  CALLOUT_TONGUE_PATH,
} from "@/components/CalloutCard";
describe("CalloutCard", () => {
  it("should map severity to the semantic fill token and render the tongue path", () => {
    const { rerender } = render(
      <CalloutCard severity="low" label="Risk of Change · Low">
        <p>body</p>
      </CalloutCard>,
    );

    expect(screen.getByTestId("callout-tongue-path")).toHaveAttribute(
      "fill",
      "var(--semantic-success)",
    );
    expect(
      (screen.getByTestId("callout-tongue-path").getAttribute("d") ?? "")
        .replace(/\s+/g, " ")
        .trim(),
    ).toBe(CALLOUT_TONGUE_PATH.replace(/\s+/g, " ").trim());
    const label = screen.getByTestId("callout-tongue-label");
    expect(label).toHaveTextContent("Risk of Change · Low");
    expect(label).toHaveClass("font-display", "font-bold", "text-[13px]");
    expect(label.className).not.toMatch(/font-mono|uppercase/);
    expect(screen.getByTestId("callout-card").style.background).toBe("var(--surface)");
    expect(screen.getByText("body")).toBeInTheDocument();

    rerender(
      <CalloutCard severity="warning" label="Compliance · Verify">
        <p>warn</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-path")).toHaveAttribute(
      "fill",
      "var(--semantic-warning)",
    );
    expect(screen.getByTestId("callout-card").style.background).toBe("var(--surface)");

    rerender(
      <CalloutCard severity="high" label="Risk of Change · High">
        <p>high</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-path")).toHaveAttribute(
      "fill",
      "var(--semantic-danger)",
    );
    expect(screen.getByTestId("callout-card").style.background).toBe("var(--surface)");
  });

  it("should only support low, warning, and high tongue severities", () => {
    const { rerender } = render(
      <CalloutCard severity="low" label="LOW">
        <p>a</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-path").getAttribute("fill")).not.toBe(
      "var(--accent)",
    );

    rerender(
      <CalloutCard severity="warning" label="WARN">
        <p>b</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-path")).toHaveAttribute(
      "fill",
      "var(--semantic-warning)",
    );

    rerender(
      <CalloutCard severity="high" label="HIGH">
        <p>c</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-path")).toHaveAttribute(
      "fill",
      "var(--semantic-danger)",
    );
  });

  it("should keep the card as a plain rounded rectangle without a mask", () => {
    const { container } = render(
      <CalloutCard severity="low" label="Risk of Change · Low">
        <p>body</p>
      </CalloutCard>,
    );

    const card = screen.getByTestId("callout-card");
    expect(card).toHaveClass("rounded-lg");
    expect(card).not.toHaveClass("rounded-2xl");
    expect(card.style.maskImage || card.style.webkitMaskImage || "").toBe("");
    expect(container.innerHTML).not.toMatch(/box-shadow:\s*-/);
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

  it("should use the ink-on token for the tongue label", () => {
    const { rerender } = render(
      <CalloutCard severity="low" label="Risk of Change · Low">
        <p>body</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-label")).toHaveStyle({
      color: "var(--ink-on-success)",
    });

    rerender(
      <CalloutCard severity="warning" label="Risk of Change · Warning">
        <p>body</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-label")).toHaveStyle({
      color: "var(--ink-on-warning)",
    });

    rerender(
      <CalloutCard severity="high" label="Risk of Change · High">
        <p>body</p>
      </CalloutCard>,
    );
    expect(screen.getByTestId("callout-tongue-label")).toHaveStyle({
      color: "var(--ink-on-danger)",
    });
  });
});
