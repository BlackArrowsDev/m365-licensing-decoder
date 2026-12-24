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
    expect(rule).toHaveClass("top-[6px]", "h-[var(--sign-rule-height)]", "bg-sign-fg", "inset-x-0");
    const band = rule?.parentElement;
    expect(band?.tagName).toBe("DIV");
    expect(band).toHaveClass("bg-sign-bg", "text-sign-fg", "brand-display");
    expect(band?.className).not.toMatch(/rounded/);
    expect(screen.getByText("Two plans")).toHaveClass("text-sign-muted");
  });

  it("should round only the top corners in the card variant", () => {
    const { container } = render(<SignBand variant="card" title="Impact" />);

    expect(container.querySelector("[data-sign-rule]")?.parentElement).toHaveClass(
      "rounded-t-[6px]",
    );
  });

  it("should color the card variant from the card band tokens so themes can restyle it", () => {
    const { container } = render(<SignBand variant="card" title="Impact" />);
    const band = container.querySelector("[data-sign-rule]")?.parentElement;

    expect(band).toHaveClass("bg-[var(--card-band-bg)]", "text-[color:var(--card-band-fg)]");
    expect(band).not.toHaveClass("bg-sign-bg");
    expect(band?.lastElementChild).toHaveClass("px-[var(--card-band-inset)]");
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
