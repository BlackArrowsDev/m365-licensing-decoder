import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  SidebarLayoutProvider,
  SkipToContentLink,
} from "@/components/SkipToContentLink";
import {
  SIDEBAR_SKIP_LINK_TRANSITION_CLASS,
  skipLinkLeftClass,
} from "@/lib/sidebarExpand";

describe("SkipToContentLink", () => {
  it("should align with the collapsed sidebar by default", () => {
    render(
      <SidebarLayoutProvider collapsed>
        <SkipToContentLink href="#comparison-start">Skip to plan comparison</SkipToContentLink>
      </SidebarLayoutProvider>,
    );

    const link = screen.getByRole("link", { name: /skip to plan comparison/i });
    expect(link).toHaveClass(skipLinkLeftClass(true));
    expect(link).toHaveClass(SIDEBAR_SKIP_LINK_TRANSITION_CLASS);
  });

  it("should shift with expanded main padding when the sidebar is open", () => {
    render(
      <SidebarLayoutProvider collapsed={false}>
        <SkipToContentLink href="#comparison-start">Skip to plan comparison</SkipToContentLink>
      </SidebarLayoutProvider>,
    );

    expect(screen.getByRole("link", { name: /skip to plan comparison/i })).toHaveClass(
      skipLinkLeftClass(false),
    );
  });
});
