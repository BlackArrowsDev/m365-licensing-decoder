import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PagePathNav } from "@/components/PagePathNav";
import { COMPARE_TITLE } from "@/lib/pagePath";

describe("PagePathNav", () => {
  it("should render the current page title in the subheading style", () => {
    render(<PagePathNav title={COMPARE_TITLE} />);

    expect(screen.getByLabelText("Current page")).toHaveTextContent(COMPARE_TITLE);
    expect(screen.getByText(COMPARE_TITLE)).toHaveClass("font-medium", "text-foreground");
  });
});
