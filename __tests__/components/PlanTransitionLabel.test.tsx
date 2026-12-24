import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlanTransitionLabel } from "@/components/PlanTransitionLabel";

describe("PlanTransitionLabel", () => {
  it("should render plan names with a chevron icon, not a Unicode arrow", () => {
    const { container } = render(
      <PlanTransitionLabel from="Business Basic" to="E3" />,
    );

    expect(screen.getByText("Business Basic > E3")).toHaveClass("sr-only");
    expect(container.textContent).not.toMatch(/→/);
    const arrow = container.querySelector("svg");
    expect(arrow).toBeInTheDocument();
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("stroke-linecap", "square");
    expect(arrow).toHaveClass("mx-1.5", "inline-block", "text-muted-foreground");
    expect(arrow?.querySelector("g")).toHaveAttribute("transform", "rotate(0 12 12)");
    expect(arrow?.querySelector("path")).toHaveAttribute("d", "M4 12H14M9 7L17 12L9 17");
    expect(container.innerHTML).not.toContain("M9 5l7 7-7 7");
  });

  it("should parse transition headings that still use a Unicode arrow", () => {
    render(<h2><PlanTransitionLabel heading="Business Basic → E3" /></h2>);

    expect(
      screen.getByRole("heading", { name: "Business Basic > E3" }),
    ).toBeInTheDocument();
  });
});
