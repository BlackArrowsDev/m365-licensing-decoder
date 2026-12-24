import type { ReactNode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MigrationComparisonPage } from "@/components/migration/MigrationComparisonPage";
import { SAME_PLAN_PROMPT_EYEBROW } from "@/components/migration/SamePlanComparisonPrompt";
import { SidebarCollapseProvider } from "@/components/SidebarCollapseProvider";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/migrate/e3/e3",
}));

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

function renderPage(ui: ReactNode) {
  return render(<SidebarCollapseProvider>{ui}</SidebarCollapseProvider>);
}

describe("MigrationComparisonPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should show the same-plan prompt and plan controls, and hide comparison sections", async () => {
    const ui = await MigrationComparisonPage({ fromId: "e3", toId: "e3" });
    renderPage(ui);

    expect(screen.getByText(SAME_PLAN_PROMPT_EYEBROW)).toBeInTheDocument();
    expect(screen.getByLabelText("Current plan")).toBeInTheDocument();
    expect(screen.getByLabelText("Compare to plan")).toBeInTheDocument();

    expect(
      screen.queryByText(/^RISK OF CHANGE · /i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Legend")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("licensing-research-editorial"),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Last updated/i)).toBeInTheDocument();
  });

  it("should hide the same-plan prompt and show comparison sections for different plans", async () => {
    const ui = await MigrationComparisonPage({
      fromId: "business-basic",
      toId: "e3",
    });
    renderPage(ui);

    expect(screen.queryByText(SAME_PLAN_PROMPT_EYEBROW)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Current plan")).toBeInTheDocument();
    expect(screen.getByText(/^RISK OF CHANGE · /i)).toBeInTheDocument();
    expect(screen.queryByText("Legend")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /filter rows/i })).toBeInTheDocument();
  });
});
