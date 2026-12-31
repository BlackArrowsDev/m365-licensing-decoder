import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ModuleCard } from "@/components/landing/ModuleCard";
import type { LandingModule } from "@/lib/landingModules";
import { ADVISE_HREF, COMPARE_HREF } from "@/lib/routes";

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

const compareModule: LandingModule = {
  id: "compare",
  title: "Compare",
  description: "Plan diffs.",
  href: COMPARE_HREF,
  ctaLabel: "Open Compare",
  ctaTone: "compare",
  comingSoon: false,
};

const adviseModule: LandingModule = {
  id: "advise",
  title: "Advise",
  description: "Guided recommendation.",
  href: ADVISE_HREF,
  ctaLabel: "Open Advise",
  ctaTone: "advise",
  comingSoon: false,
};

describe("ModuleCard", () => {
  it("should use Compare green for the Compare CTA", () => {
    render(<ModuleCard module={compareModule} />);

    const cta = screen.getByText("Open Compare");
    expect(cta.className).toMatch(/--module-compare/);
    expect(cta).toHaveClass("brand-button");
  });

  it("should use Advise magenta for the Advise CTA", () => {
    render(<ModuleCard module={adviseModule} />);

    const cta = screen.getByText("Open Advise");
    expect(cta.className).toMatch(/--module-advise/);
  });

  it("should render a header-band card without preview artwork", () => {
    const { container } = render(<ModuleCard module={compareModule} />);

    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("brand-card");
  });

  it("should grow the description so CTAs align across equal-height cards", () => {
    render(<ModuleCard module={compareModule} />);

    const description = screen.getByText("Plan diffs.");
    expect(description.className).toMatch(/\bflex-1\b/);
  });

  it("should render the module title once in the card header band", () => {
    render(<ModuleCard module={compareModule} />);

    expect(screen.getAllByText("Compare")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3, name: "Compare" })).toBeInTheDocument();
    expect(document.querySelector("[data-header-band]")).toBeInTheDocument();
    expect(screen.queryByText("./COMPARE")).not.toBeInTheDocument();
  });

  it("should not draw an arrow on the module card", () => {
    const { container } = render(<ModuleCard module={compareModule} />);

    expect(container.querySelector("svg")).toBeNull();
  });

  it("should use the gray line tile for a coming-soon call to action", () => {
    const comingSoon: LandingModule = {
      ...compareModule,
      id: "visualize",
      title: "Visualize",
      ctaLabel: "Soon",
      ctaTone: "visualize",
      comingSoon: true,
    };

    render(<ModuleCard module={comingSoon} />);

    expect(screen.getByText("Soon")).toHaveClass(
      "brand-button",
      "bg-line-gray",
      "text-line-gray-ink",
    );
  });
});
