import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LicensingResearchEditorial } from "@/components/migration/LicensingResearchEditorial";
import { researchCalloutPanelClassName } from "@/lib/researchCalloutPanel";

describe("LicensingResearchEditorial", () => {
  it("should render editorial research text without a tongue or colored card chrome", () => {
    const { container } = render(
      <LicensingResearchEditorial
        callouts={[
          {
            severity: "info",
            heading: "Defender landing",
            body: "Lead sentence about the transition.",
            bullets: ["Note one"],
          },
          {
            severity: "warning",
            heading: "Second note",
            body: "Supporting detail stays muted.",
          },
        ]}
      />,
    );

    const eyebrow = screen.getByText("Licensing research");
    expect(eyebrow).toBeInTheDocument();
    expect(eyebrow.className).not.toMatch(/font-mono|uppercase/);
    expect(eyebrow).toHaveClass("text-xs", "font-semibold", "text-muted-foreground");
    expect(screen.getByRole("heading", { name: "Defender landing" })).toBeInTheDocument();
    expect(screen.getByText("Lead sentence about the transition.")).toBeInTheDocument();
    expect(screen.getByText("Supporting detail stays muted.")).toBeInTheDocument();
    expect(screen.getByText("Note one")).toBeInTheDocument();

    expect(container.querySelector("[data-testid='callout-tongue-svg']")).not.toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/semantic-success|semantic-warning|semantic-danger|--accent/);
    expect(researchCalloutPanelClassName).not.toMatch(/border-l-4|rounded-2xl border/);
  });

  it("should render Good for between the plan heading and the lead body", () => {
    const { container } = render(
      <LicensingResearchEditorial
        goodFor="Teams that need desktop Office and full installs."
        callouts={[
          {
            severity: "info",
            heading: "Business Basic > Business Standard",
            body: "Desktop Office arrives.",
          },
        ]}
      />,
    );

    const section = container.querySelector(
      "[data-testid='licensing-research-editorial']",
    );
    expect(section?.textContent).toMatch(
      /Business Basic > Business Standard[\s\S]*Good for[\s\S]*Teams that need desktop Office[\s\S]*What changes[\s\S]*Desktop Office arrives/,
    );
    expect(screen.getByText("Good for")).toBeInTheDocument();
    expect(screen.getByText("What changes")).toBeInTheDocument();
    expect(screen.queryByText("Why this")).not.toBeInTheDocument();
  });

  it("should still show What changes when goodFor is null", () => {
    render(
      <LicensingResearchEditorial
        goodFor={null}
        callouts={[
          {
            severity: "info",
            heading: "Business Basic > Business Standard",
            body: "Desktop Office arrives.",
          },
        ]}
      />,
    );

    expect(screen.queryByText("Good for")).not.toBeInTheDocument();
    expect(screen.getByText("What changes")).toBeInTheDocument();
    expect(screen.getByText("Desktop Office arrives.")).toBeInTheDocument();
  });

  it("should render plan-pair headings with a chevron, not a Unicode arrow", () => {
    const { container } = render(
      <LicensingResearchEditorial
        callouts={[
          {
            severity: "info",
            heading: "Business Basic > E3",
            body: "Lead sentence about the transition.",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Business Basic > E3" }),
    ).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/→/);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
