import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { SiteTopNav } from "@/components/SiteTopNav";
import { APP_DISPLAY_NAME, APP_LOGO_LABEL } from "@/lib/appBrand";
import { DEFAULT_REPO_URL } from "@/lib/reportIssue";
import { ADVISE_HREF, COMPARE_HREF, HOME_HREF } from "@/lib/routes";
import { SITE_HEADER_HEIGHT_VAR } from "@/lib/stickyLayout";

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

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn(), resolvedTheme: "light" }),
}));

function renderNav(activeNav: "home" | "compare" | "advise" | "visualize" = "compare") {
  const onReportIssue = vi.fn();
  render(<SiteTopNav activeNav={activeNav} onReportIssue={onReportIssue} />);
  return { onReportIssue };
}

describe("SiteTopNav", () => {
  afterEach(() => {
    document.documentElement.style.removeProperty(SITE_HEADER_HEIGHT_VAR);
  });

  it("should name the site in one page heading", () => {
    renderNav();

    expect(screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME })).toBeInTheDocument();
  });

  it("should show the wordmark as plain text linking home", () => {
    renderNav();

    const home = screen.getByRole("link", { name: `${APP_DISPLAY_NAME} home` });
    expect(home).toHaveAttribute("href", HOME_HREF);
    expect(home).toHaveTextContent(APP_LOGO_LABEL);
    expect(home.className).not.toMatch(/(^|\s)bg-|brand-fill/);
  });

  it("should link the GitHub repository beside the wordmark", () => {
    renderNav();

    const repo = screen.getByRole("link", { name: /m365-licensing-decoder on GitHub/i });
    expect(repo).toHaveAttribute("href", DEFAULT_REPO_URL);
    expect(repo).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  });

  it("should list the modules as static words with no marks or fills", () => {
    renderNav();

    const nav = screen.getByRole("navigation", { name: "Product areas" });
    expect(within(nav).getByRole("link", { name: "Compare" })).toHaveAttribute("href", COMPARE_HREF);
    expect(within(nav).getByRole("link", { name: "Advise" })).toHaveAttribute("href", ADVISE_HREF);
    expect(nav.querySelector(".brand-mark")).toBeNull();
    expect(nav.innerHTML).not.toMatch(/bg-|--module-/);
  });

  it("should mark the current module with aria-current and foreground text", () => {
    renderNav("advise");

    const nav = screen.getByRole("navigation", { name: "Product areas" });
    const advise = within(nav).getByRole("link", { name: "Advise" });
    expect(advise).toHaveAttribute("aria-current", "page");
    expect(advise).toHaveClass("text-header-fg");
    const compare = within(nav).getByRole("link", { name: "Compare" });
    expect(compare).not.toHaveAttribute("aria-current");
    expect(compare).toHaveClass("text-header-muted");
  });

  it("should show Visualize as a disabled coming-soon item, not a link", () => {
    renderNav();

    const nav = screen.getByRole("navigation", { name: "Product areas" });
    expect(within(nav).queryByRole("link", { name: /Visualize/ })).not.toBeInTheDocument();
    const visualize = within(nav).getByText("Visualize").closest("[aria-disabled]");
    expect(visualize).toHaveAttribute("aria-disabled", "true");
    expect(visualize).toHaveTextContent(/soon/i);
  });

  it("should open the issue report and offer the theme toggle", () => {
    const { onReportIssue } = renderNav();

    fireEvent.click(screen.getByRole("button", { name: "Report an issue" }));
    expect(onReportIssue).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /switch to dark mode/i })).toBeInTheDocument();
  });

  it("should be a sticky banner colored from the header tokens with a hairline", () => {
    renderNav();

    const banner = screen.getByRole("banner");
    expect(banner).toHaveClass("sticky", "top-0", "bg-header-bg", "text-header-fg");
    expect(banner).toHaveClass("border-b", "border-[var(--header-border)]");
  });

  it("should publish its height for the sticky comparison header", () => {
    renderNav();

    expect(document.documentElement.style.getPropertyValue(SITE_HEADER_HEIGHT_VAR)).toMatch(/px$/);
  });
});
