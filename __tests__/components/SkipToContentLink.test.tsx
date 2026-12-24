import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SkipToContentLink } from "@/components/SkipToContentLink";

describe("SkipToContentLink", () => {
  it("should sit at the top-left edge, hidden until focused", () => {
    render(<SkipToContentLink href="#comparison-start">Skip to plan comparison</SkipToContentLink>);

    const link = screen.getByRole("link", { name: /skip to plan comparison/i });
    expect(link).toHaveAttribute("href", "#comparison-start");
    expect(link).toHaveClass("fixed", "left-4", "top-4", "opacity-0", "focus:opacity-100");
  });
});
