import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  SAME_PLAN_PROMPT_EYEBROW,
  SamePlanComparisonPrompt,
} from "@/components/migration/SamePlanComparisonPrompt";
import {
  researchEditorialEyebrowClassName,
  researchEditorialHeadingClassName,
  researchEditorialLeadClassName,
  researchEditorialRootClassName,
} from "@/lib/researchCalloutPanel";

describe("SamePlanComparisonPrompt", () => {
  it("should render a plain label, heading, and lead copy", () => {
    render(<SamePlanComparisonPrompt />);

    expect(SAME_PLAN_PROMPT_EYEBROW).toBe("Choose plans");
    expect(screen.getByText("Choose plans")).toBeInTheDocument();
    expect(researchEditorialEyebrowClassName).not.toMatch(/font-mono|uppercase/);
    expect(researchEditorialEyebrowClassName).toContain("text-xs");
    expect(researchEditorialEyebrowClassName).toContain("font-semibold");
    expect(
      screen.getByRole("heading", { name: /choose two different plans/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /pick a current plan and a different one to compare/i,
      ),
    ).toBeInTheDocument();
  });

  it("should use editorial presentation classes without accent wash chrome", () => {
    const { container } = render(<SamePlanComparisonPrompt />);
    const root = container.firstElementChild;

    expect(root).toHaveAttribute("role", "status");
    expect(root?.className).toContain(researchEditorialRootClassName);
    expect(root?.className).not.toMatch(/bg-accent/);
    expect(root?.className).not.toMatch(/text-accent/);
    expect(root?.className).not.toMatch(/shadow-card/);

    expect(screen.getByText(SAME_PLAN_PROMPT_EYEBROW).className).toContain(
      researchEditorialEyebrowClassName,
    );
    expect(
      screen.getByRole("heading", { name: /choose two different plans/i }).className,
    ).toContain(researchEditorialHeadingClassName);
    expect(
      screen.getByText(/pick a current plan and a different one to compare/i)
        .className,
    ).toContain(researchEditorialLeadClassName);
  });
});
