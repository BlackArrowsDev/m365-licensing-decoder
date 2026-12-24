import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SignBand } from "@/components/subway/SignBand";

describe("SignBand", () => {
  it("should render a full-width sign rule 6px below the top edge", () => {
    const { container } = render(
      <SignBand variant="full" title="Compare Plans" subtitle="Two plans" />,
    );

    const rule = container.querySelector("[data-sign-rule]");
    expect(rule).toBeInTheDocument();
    expect(rule).toHaveClass("top-[6px]", "h-[2px]", "bg-sign-fg", "inset-x-0");
    const band = rule?.parentElement;
    expect(band?.tagName).toBe("DIV");
    expect(band).toHaveClass("bg-sign-bg", "text-sign-fg", "font-display", "font-bold");
    expect(band?.className).not.toMatch(/rounded/);
    expect(screen.getByText("Two plans")).toHaveClass("text-sign-muted");
  });

  it("should round only the top corners in the card variant", () => {
    const { container } = render(<SignBand variant="card" title="Impact" />);

    expect(container.querySelector("[data-sign-rule]")?.parentElement).toHaveClass(
      "rounded-t-[6px]",
    );
  });

  it("should place leading and trailing slots beside the title", () => {
    const { container } = render(
      <SignBand
        variant="full"
        title="Compare Plans"
        leading={<span>Lead</span>}
        trailing={<span>Trail</span>}
        className="mt-2"
      />,
    );

    expect(screen.getByText("Lead")).toBeInTheDocument();
    expect(screen.getByText("Trail")).toBeInTheDocument();
    expect(container.querySelector("[data-sign-rule]")?.parentElement).toHaveClass("mt-2");
  });
});
