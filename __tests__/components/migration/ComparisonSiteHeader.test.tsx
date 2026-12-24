import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ComparisonSiteHeader } from "@/components/migration/ComparisonSiteHeader";
import { APP_DISPLAY_NAME } from "@/lib/appBrand";
import { HOME_HREF } from "@/lib/routes";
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

describe("ComparisonSiteHeader", () => {
  afterEach(() => {
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    document.documentElement.style.removeProperty(SITE_HEADER_HEIGHT_VAR);
    vi.restoreAllMocks();
  });

  it("should show Microsoft Licensing Decoder as the page title", () => {
    render(<ComparisonSiteHeader />);

    expect(
      screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME }),
    ).toBeInTheDocument();
  });

  it("should link the title block to Home", () => {
    render(<ComparisonSiteHeader />);

    const homeLink = screen.getByRole("link", { name: /home/i });
    expect(homeLink).toHaveAttribute("href", HOME_HREF);
    expect(homeLink).toContainElement(
      screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME }),
    );
  });

  it("should render a sign band with a 2px rule on the page header", () => {
    const { container } = render(<ComparisonSiteHeader />);
    const rule = container.querySelector("[data-sign-rule]");
    const banner = screen.getByRole("banner");

    expect(rule).toBeInTheDocument();
    expect(rule).toHaveAttribute("aria-hidden", "true");
    expect(rule).toHaveClass("top-[6px]", "h-[var(--sign-rule-height)]", "bg-sign-fg", "inset-x-0");
    expect(banner).toHaveClass("bg-sign-bg", "text-sign-fg");
    expect(banner).toHaveClass("border-b", "border-[var(--sign-border)]");
    expect(banner).not.toHaveClass("bg-surface", "shadow-card");
    expect(container.querySelector("[data-brand-stripe]")).not.toBeInTheDocument();

    const title = screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME });
    expect(title).toHaveClass("brand-display", "text-sign-fg");
    expect(title).not.toHaveClass("text-foreground");
    expect(screen.getByText("Microsoft 365 licensing, decoded")).toHaveClass(
      "text-sign-muted",
    );
    expect(screen.getByRole("link", { name: /home/i })).toHaveClass(
      "focus-visible:ring-offset-sign-bg",
    );
  });

  it("should pin the site header at the top of the viewport", () => {
    render(<ComparisonSiteHeader />);

    expect(screen.getByRole("banner")).toHaveClass("sticky", "top-0", "z-10");
  });

  it("should publish its rendered height as a CSS variable", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      height: 96,
      width: 800,
      top: 0,
      left: 0,
      bottom: 96,
      right: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    render(<ComparisonSiteHeader />);

    expect(
      document.documentElement.style.getPropertyValue(SITE_HEADER_HEIGHT_VAR),
    ).toBe("96px");
  });

  it("should keep the tagline in the accessibility tree after condensing", () => {
    render(<ComparisonSiteHeader />);

    Object.defineProperty(window, "scrollY", { value: 24, configurable: true });
    fireEvent.scroll(window);

    expect(screen.getByRole("banner")).toHaveAttribute("data-condensed", "true");
    expect(
      screen.getByText("Microsoft 365 licensing, decoded"),
    ).toBeInTheDocument();
    expect(screen.getByRole("banner").querySelector("[data-sign-rule]")).toBeInTheDocument();
  });

  it("should use a smaller title when condensed", () => {
    render(<ComparisonSiteHeader />);
    const title = screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME });
    expect(title.className).toMatch(/text-xl/);

    Object.defineProperty(window, "scrollY", { value: 24, configurable: true });
    fireEvent.scroll(window);

    expect(title.className).toMatch(/text-base/);
    expect(title.className).not.toMatch(/text-xl/);
  });

  it("should expand again when scrolling back to the top", () => {
    render(<ComparisonSiteHeader />);

    Object.defineProperty(window, "scrollY", { value: 24, configurable: true });
    fireEvent.scroll(window);
    expect(screen.getByRole("banner")).toHaveAttribute("data-condensed", "true");

    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    fireEvent.scroll(window);
    expect(screen.getByRole("banner")).not.toHaveAttribute("data-condensed");
  });
});
