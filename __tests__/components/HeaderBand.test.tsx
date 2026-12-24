import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeaderBand } from "@/components/HeaderBand";

function band(container: HTMLElement): HTMLElement {
  return container.querySelector("[data-header-band]") as HTMLElement;
}

describe("HeaderBand", () => {
  it("should color the full variant from the header tokens", () => {
    const { container } = render(
      <HeaderBand variant="full" title="Compare Plans" subtitle="Two plans" />,
    );

    expect(band(container).tagName).toBe("DIV");
    expect(band(container)).toHaveClass("bg-header-bg", "text-header-fg", "brand-display");
    expect(band(container).className).not.toMatch(/rounded/);
    expect(screen.getByText("Two plans")).toHaveClass("text-header-muted");
  });

  it("should draw no decorative rule", () => {
    const { container } = render(<HeaderBand variant="full" title="Compare Plans" />);
    expect(container.querySelector("[aria-hidden]")).toBeNull();
  });

  it("should color the card variant from the card band tokens", () => {
    const { container } = render(<HeaderBand variant="card" title="Impact" />);

    expect(band(container)).toHaveClass("bg-[var(--card-band-bg)]", "text-[color:var(--card-band-fg)]");
    expect(band(container)).not.toHaveClass("bg-header-bg");
    expect(band(container).lastElementChild).toHaveClass("px-[var(--card-band-inset)]");
  });

  it("should place leading and trailing slots beside the title", () => {
    const { container } = render(
      <HeaderBand
        variant="full"
        title="Compare Plans"
        leading={<span>Lead</span>}
        trailing={<span>Trail</span>}
        className="mt-2"
      />,
    );

    expect(screen.getByText("Lead")).toBeInTheDocument();
    expect(screen.getByText("Trail")).toBeInTheDocument();
    expect(band(container)).toHaveClass("mt-2");
  });
});
