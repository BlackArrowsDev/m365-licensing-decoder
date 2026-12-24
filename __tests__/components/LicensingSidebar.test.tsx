import { useState, type AnchorHTMLAttributes, type ReactElement, type ReactNode } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent, act, within } from "@testing-library/react";
import { LicensingSidebar } from "@/components/LicensingSidebar";
import {
  SidebarCollapseProvider,
  useSidebarCollapse,
} from "@/components/SidebarCollapseProvider";
import { COMPARE_HREF, HOME_HREF } from "@/lib/routes";
import {
  SIDEBAR_ASIDE_TRANSITION_CLASS,
  SIDEBAR_COLLAPSE_TRANSITION_MS,
  SIDEBAR_HOVER_EXPAND_DELAY_MS,
} from "@/lib/sidebarExpand";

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
  useTheme: () => ({
    theme: "light",
    setTheme: vi.fn(),
    resolvedTheme: "light",
  }),
}));

function renderSidebar(ui: ReactElement) {
  return render(
    <SidebarCollapseProvider>{ui}</SidebarCollapseProvider>,
  );
}

function getCompareNavLink() {
  const nav = screen.getByRole("navigation", { name: /product areas/i });
  return within(nav).getByRole("link", { name: /^Compare$/i });
}

function moduleMark(name: string): HTMLElement {
  const mark = [...document.querySelectorAll("[data-sidebar-module-mark]")].find(
    (node) => node.textContent?.replace(/\s/g, "") === name,
  );
  if (!(mark instanceof HTMLElement)) {
    throw new Error(`Missing module mark ${name}`);
  }
  return mark;
}

describe("LicensingSidebar", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render branding and navigation labels when expanded", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    expect(moduleMark("Compare")).toBeInTheDocument();
    expect(moduleMark("Visualize")).toBeInTheDocument();
    expect(moduleMark("Advise")).toBeInTheDocument();
    expect(screen.queryByText("Side-by-side feature matrix")).not.toBeInTheDocument();
    expect(screen.queryByText("Spider diagram of plan components")).not.toBeInTheDocument();
    expect(screen.queryByText("Answer questions to find your plan")).not.toBeInTheDocument();
  });

  it("should collapse module marks to letter circles when the rail is collapsed", () => {
    renderSidebar(
      <LicensingSidebar activeNav="compare" collapsed onCollapsedChange={vi.fn()} />,
    );

    const marks = document.querySelectorAll("[data-sidebar-module-mark]");
    expect(marks).toHaveLength(3);
    marks.forEach((mark) => {
      expect(mark).toHaveAttribute("data-expanded", "false");
    });
    expect(getCompareNavLink()).toBeInTheDocument();
  });

  it("should render the app logo expanded with the sidebar", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const logo = document.querySelector("#app-logo");
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute("data-expanded", "true");
  });

  it("should collapse the app logo with the sidebar icon rail", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={vi.fn()}
      />,
    );

    expect(document.querySelector("#app-logo")).toHaveAttribute(
      "data-expanded",
      "false",
    );
  });

  it("should center the logo header when collapsed to match module icon alignment", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={vi.fn()}
      />,
    );

    const logoLink = screen.getByRole("link", { name: /^home$/i });
    expect(logoLink).toHaveClass("sidebar-nav-item-collapsed");
  });

  it("should lay out the logo like a nav item when expanded so it shares the icon column", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const logoLink = screen.getByRole("link", { name: /^home$/i });
    const compareLink = getCompareNavLink();
    expect(logoLink).toHaveClass("sidebar-nav-item-expanded");
    expect(logoLink.className).toContain("px-3");
    expect(compareLink.className).toContain("px-3");
  });

  it("should apply fluid width transition classes to the aside", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("complementary", { name: /primary/i })).toHaveClass(
      SIDEBAR_ASIDE_TRANSITION_CLASS,
    );
  });

  it("should call onCollapsedChange when the toggle button is clicked", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /expand sidebar/i }));
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("should link the brand logo to Home", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={vi.fn()}
      />,
    );

    const logoLink = screen.getByRole("link", { name: /^home$/i });
    expect(logoLink).toHaveAttribute("href", HOME_HREF);
    expect(logoLink.querySelector("#app-logo")).toBeInTheDocument();
  });

  it("should link Compare to /compare", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="home"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    expect(getCompareNavLink()).toHaveAttribute("href", COMPARE_HREF);
  });

  it("should expand on hover after the configured delay when collapsed", async () => {
    vi.useFakeTimers();
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.mouseEnter(screen.getByRole("complementary", { name: /primary/i }));

    await act(async () => {
      vi.advanceTimersByTime(SIDEBAR_HOVER_EXPAND_DELAY_MS);
    });

    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("should stay expanded when the pointer leaves", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.mouseLeave(screen.getByRole("complementary", { name: /primary/i }));

    expect(onCollapsedChange).not.toHaveBeenCalled();
    expect(document.querySelector("[data-sidebar-module-mark]")).toHaveAttribute(
      "data-expanded",
      "true",
    );
  });

  it("should expand when clicking a non-interactive sidebar area while collapsed", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.click(screen.getByRole("complementary", { name: /primary/i }));

    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("should collapse when clicking a non-interactive sidebar area while expanded", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.click(screen.getByRole("complementary", { name: /primary/i }));

    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it("should stay closed when the pointer remains over the rail after collapsing", async () => {
    vi.useFakeTimers();

    function Harness() {
      const [collapsed, setCollapsed] = useState(false);
      return (
        <LicensingSidebar
          activeNav="compare"
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      );
    }

    renderSidebar(<Harness />);

    fireEvent.click(screen.getByRole("button", { name: /collapse sidebar/i }));
    fireEvent.mouseEnter(screen.getByRole("complementary", { name: /primary/i }));

    await act(async () => {
      vi.advanceTimersByTime(SIDEBAR_HOVER_EXPAND_DELAY_MS);
    });

    expect(screen.getByRole("button", { name: /expand sidebar/i })).toBeInTheDocument();
  });

  it("should hover-expand again after the pointer leaves a rail that was clicked closed", async () => {
    vi.useFakeTimers();

    function Harness() {
      const [collapsed, setCollapsed] = useState(false);
      return (
        <LicensingSidebar
          activeNav="compare"
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      );
    }

    renderSidebar(<Harness />);
    const aside = screen.getByRole("complementary", { name: /primary/i });

    fireEvent.click(screen.getByRole("button", { name: /collapse sidebar/i }));
    fireEvent.mouseLeave(aside);

    await act(async () => {
      vi.advanceTimersByTime(SIDEBAR_COLLAPSE_TRANSITION_MS);
    });

    fireEvent.mouseEnter(aside);

    await act(async () => {
      vi.advanceTimersByTime(SIDEBAR_HOVER_EXPAND_DELAY_MS);
    });

    expect(screen.getByRole("button", { name: /collapse sidebar/i })).toBeInTheDocument();
  });

  it("should keep click-collapse hover suppress across sidebar remount", async () => {
    vi.useFakeTimers();

    function SidebarForNav({
      activeNav,
    }: {
      activeNav: "compare" | "advise";
    }) {
      const { collapsed, setCollapsed } = useSidebarCollapse();
      return (
        <LicensingSidebar
          key={activeNav}
          activeNav={activeNav}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      );
    }

    function Shell() {
      const [activeNav, setActiveNav] = useState<"compare" | "advise">(
        "compare",
      );
      return (
        <>
          <SidebarForNav activeNav={activeNav} />
          <button type="button" onClick={() => setActiveNav("advise")}>
            Go advise
          </button>
        </>
      );
    }

    render(
      <SidebarCollapseProvider>
        <Shell />
      </SidebarCollapseProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /expand sidebar/i }));
    fireEvent.click(screen.getByRole("button", { name: /collapse sidebar/i }));
    fireEvent.click(screen.getByRole("button", { name: /go advise/i }));

    fireEvent.mouseEnter(
      screen.getByRole("complementary", { name: /primary/i }),
    );

    await act(async () => {
      vi.advanceTimersByTime(SIDEBAR_HOVER_EXPAND_DELAY_MS);
    });

    expect(
      screen.getByRole("button", { name: /expand sidebar/i }),
    ).toBeInTheDocument();
  });

  it("should collapse when clicking the collapse toggle while expanded", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /collapse sidebar/i }));

    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it("should not collapse when clicking a module nav link while expanded", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    fireEvent.click(screen.getByRole("link", { name: /Advise/i }));

    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it("should not collapse when clicking a disabled coming-soon nav row while expanded", () => {
    const onCollapsedChange = vi.fn();
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    const item = moduleMark("Visualize").closest(".sidebar-nav-item");
    fireEvent.click(item as HTMLElement);

    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it("should mark the active page without a solid accent fill on the row", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const link = getCompareNavLink();
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveClass("sidebar-nav-item-active");
    expect(link).toHaveClass("rounded-[10px]");
    expect(link.className).not.toMatch(/bg-accent(?!-)/);
    expect(link.querySelector("[data-active-dot]")).not.toBeInTheDocument();
    expect(link.querySelector("[data-sidebar-module-mark]")).toHaveClass(
      "bg-[var(--module-compare)]",
      "text-[color:var(--module-compare-ink)]",
    );
  });

  it("should mark the active nav item without a line bracket", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const link = getCompareNavLink();
    expect(link).toHaveClass("sidebar-nav-item-active");
    expect(link).not.toHaveStyle({ "--nav-line": "var(--line-green)" });
    expect(link.querySelector("[data-nav-line]")).not.toBeInTheDocument();
    expect(link.children).toHaveLength(2);
  });

  it("should not paint a line bracket on inactive nav items", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const nav = screen.getByRole("navigation", { name: /product areas/i });
    const advise = within(nav).getByRole("link", { name: /^Advise$/i });
    expect(advise).not.toHaveClass("sidebar-nav-item-active");
    expect(advise).not.toHaveAttribute("style");
    const visualize = moduleMark("Visualize").closest(".sidebar-nav-item");
    expect(visualize).not.toHaveClass("sidebar-nav-item-active");
    expect(visualize).not.toHaveAttribute("style");
  });

  it("should accordion each module letter into its name when expanded", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const marks = document.querySelectorAll("[data-sidebar-module-mark]");
    expect(marks).toHaveLength(3);
    expect(marks[0]).toHaveAttribute("data-expanded", "true");
    expect(marks[0]).toHaveTextContent("Compare");
    expect(marks[0]).toHaveClass("bg-[var(--module-compare)]");
    expect(marks[1]).toHaveTextContent("Advise");
    expect(marks[1]).toHaveClass("bg-[var(--module-advise)]");
    expect(marks[2]).toHaveTextContent("Visualize");
    expect(marks[2]).toHaveClass("bg-[var(--module-visualize)]");
    expect(document.querySelector("[data-sidebar-module-icon]")).not.toBeInTheDocument();
    expect(document.querySelector("[data-sidebar-module-mark] img")).not.toBeInTheDocument();
  });

  it("should use the same soft active treatment for Advise", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="advise"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const link = screen.getByRole("link", { name: /Advise/i });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveClass("sidebar-nav-item-active");
    expect(link).not.toHaveAttribute("style");
    expect(link.querySelector("[data-active-dot]")).not.toBeInTheDocument();
    expect(link.querySelector("[data-sidebar-module-mark]")).toHaveClass(
      "bg-[var(--module-advise)]",
      "text-[color:var(--module-advise-ink)]",
    );
  });

  it("should render Visualize as disabled with a persistent neutral soon chip", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    expect(screen.queryByRole("link", { name: /Visualize/i })).not.toBeInTheDocument();

    const item = moduleMark("Visualize").closest(".sidebar-nav-item");
    expect(item).toBeInTheDocument();
    expect(item).toHaveClass("sidebar-nav-item-disabled");
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveAttribute("aria-label", "Visualize (coming soon)");
    expect(item).not.toHaveAttribute("href");

    const chip = within(item as HTMLElement).getByText("soon");
    expect(chip).toHaveClass("sidebar-nav-soon-chip");
    expect(chip.className).not.toMatch(/emerald|success|green/i);
    expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
  });

  it("should keep the Visualize mark on orange while coming soon", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const item = moduleMark("Visualize").closest(".sidebar-nav-item");
    const mark = item?.querySelector("[data-sidebar-module-mark]");
    expect(mark).toHaveClass("bg-[var(--module-visualize)]", "text-[color:var(--module-visualize-ink)]");
    expect(mark?.className).not.toMatch(/\bopacity-/);
  });

  it("should list Advise above Visualize", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const names = [...document.querySelectorAll("[data-sidebar-module-mark]")].map(
      (mark) => mark.textContent?.replace(/\s/g, ""),
    );
    expect(names).toEqual(["Compare", "Advise", "Visualize"]);
  });

  it("should mark Compare as the current page when activeNav is compare", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const link = getCompareNavLink();
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("should mark Advise as the current page when activeNav is advise", () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="advise"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    const link = screen.getByRole("link", { name: /Advise/i });
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("should render theme toggle after mount", async () => {
    renderSidebar(
      <LicensingSidebar
        activeNav="compare"
        collapsed={false}
        onCollapsedChange={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /switch to dark mode/i })).toBeInTheDocument();
    });
  });
});
