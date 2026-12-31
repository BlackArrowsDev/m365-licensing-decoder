import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LandingHub } from "@/components/landing/LandingHub";
import { COMPARE_HREF, ADVISE_HREF } from "@/lib/routes";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: ReactNode;
    href: string;
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("LandingHub", () => {
  it("should describe the toolkit and link to live modules", () => {
    render(<LandingHub />);

    expect(
      screen.getByRole("heading", { name: /choose a module/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/compare plans, land on one clear recommendation/i),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /compare/i })).toHaveAttribute(
      "href",
      COMPARE_HREF,
    );
    expect(
      screen.getByRole("link", { name: /advise/i }),
    ).toHaveAttribute("href", ADVISE_HREF);
  });

  it("should show Visualize as coming soon without a link", () => {
    render(<LandingHub />);

    expect(
      screen.queryByRole("link", { name: /visualize/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Visualize")).toBeInTheDocument();
    expect(screen.getByText("Soon")).toBeInTheDocument();
  });

  it("should not render preview images on the module cards", () => {
    const { container } = render(<LandingHub />);

    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("should not draw arrows on the three module cards", () => {
    const { container } = render(<LandingHub />);

    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });

  it("should take the hero panel, headline and grid spacing from theme tokens", () => {
    const { container } = render(<LandingHub />);

    const hero = container.querySelector("[data-landing-hero]");
    expect(hero).toHaveClass("bg-[var(--hero-bg)]", "p-[var(--hero-padding)]", "text-[color:var(--hero-fg)]");
    expect(screen.getByRole("heading", { name: /choose a module/i })).toHaveClass(
      "brand-display",
      "text-[length:var(--hero-title-size)]",
    );
    expect(container.querySelector("ul")).toHaveClass("gap-[var(--grid-gap)]");
  });
});
