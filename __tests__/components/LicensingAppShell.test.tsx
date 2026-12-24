import type { ReactNode } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { LicensingAppShell } from "@/components/LicensingAppShell";
import { SidebarCollapseProvider } from "@/components/SidebarCollapseProvider";
import { APP_DISPLAY_NAME } from "@/lib/appBrand";
import { COMPARE_TITLE } from "@/lib/pagePath";
import {
  SIDEBAR_HOVER_EXPAND_DELAY_MS,
  SIDEBAR_MAIN_TRANSITION_CLASS,} from "@/lib/sidebarExpand";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    theme: "light",
    setTheme: vi.fn(),
    resolvedTheme: "light",
  }),
}));

function renderShell(activeNav: "compare" | "advise" | "visualize" | "home" = "compare") {
  return render(
    <SidebarCollapseProvider>
      <LicensingAppShell activeNav={activeNav}>
        <div>content</div>
      </LicensingAppShell>
    </SidebarCollapseProvider>,
  );
}

describe("LicensingAppShell", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should use collapsed main padding by default", () => {
    const { container } = renderShell();

    expect(container.querySelector(".pl-16")).toBeInTheDocument();
    expect(container.querySelector(".pl-64")).not.toBeInTheDocument();
  });

  it("should render the unified site header and page title", () => {
    renderShell();

    expect(screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME })).toBeInTheDocument();
    expect(screen.getByLabelText("Current page")).toHaveTextContent(COMPARE_TITLE);
  });

  it("should keep one width timing while collapsed and expanded", () => {
    const { container } = renderShell();

    expect(container.querySelector(".sidebar-motion-collapse")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /expand sidebar/i }));

    expect(container.querySelector(".sidebar-motion-collapse")).not.toBeInTheDocument();
  });

  it("should apply fluid padding transition to the main content area", () => {
    const { container } = renderShell();

    expect(container.querySelector(`.${SIDEBAR_MAIN_TRANSITION_CLASS}`)).toBeInTheDocument();
  });

  it("should expand main padding when the sidebar is pinned open", () => {
    const { container } = renderShell();

    fireEvent.click(screen.getByRole("button", { name: /expand sidebar/i }));

    expect(container.querySelector(".pl-64")).toBeInTheDocument();
    expect(container.querySelector(".pl-16")).not.toBeInTheDocument();
  });

  it("should keep the sidebar expanded when the shell remounts for another module", () => {
    const { container, rerender } = render(
      <SidebarCollapseProvider>
        <LicensingAppShell activeNav="compare">
          <div>compare</div>
        </LicensingAppShell>
      </SidebarCollapseProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /expand sidebar/i }));
    expect(container.querySelector(".pl-64")).toBeInTheDocument();

    rerender(
      <SidebarCollapseProvider>
        <LicensingAppShell activeNav="advise">
          <div>advise</div>
        </LicensingAppShell>
      </SidebarCollapseProvider>,
    );

    expect(container.querySelector(".pl-64")).toBeInTheDocument();
    expect(container.querySelector(".pl-16")).not.toBeInTheDocument();
  });

  it("should open the report-issue dialog from the shared shell trigger", () => {
    renderShell();

    fireEvent.click(screen.getByRole("button", { name: /report an issue/i }));

    expect(screen.getByRole("dialog", { name: /report an issue/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^the issue$/i)).toBeInTheDocument();
  });

  it("should expand main padding during a hover preview", async () => {
    vi.useFakeTimers();
    const { container } = renderShell();

    fireEvent.mouseEnter(screen.getByRole("complementary", { name: /primary/i }));

    await act(async () => {
      vi.advanceTimersByTime(SIDEBAR_HOVER_EXPAND_DELAY_MS);
    });

    expect(container.querySelector(".pl-64")).toBeInTheDocument();
    expect(document.querySelector("[data-sidebar-module-mark]")).toHaveAttribute(
      "data-expanded",
      "true",
    );
  });
});
