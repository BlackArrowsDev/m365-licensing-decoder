import type { ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LicensingAppShell } from "@/components/LicensingAppShell";
import { APP_DISPLAY_NAME } from "@/lib/appBrand";
import type { SiteNavKey } from "@/lib/pagePath";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn(), resolvedTheme: "light" }),
}));

function renderShell(activeNav: SiteNavKey = "compare") {
  return render(
    <LicensingAppShell activeNav={activeNav}>
      <div>content</div>
    </LicensingAppShell>,
  );
}

describe("LicensingAppShell", () => {
  it("should render the top nav above the page content with no sidebar", () => {
    const { container } = renderShell();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: APP_DISPLAY_NAME })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("content");
    expect(container.querySelector("aside")).toBeNull();
    expect(container.querySelector(".pl-16, .pl-64")).toBeNull();
  });

  it("should not repeat the module name above the content", () => {
    renderShell();

    expect(screen.queryByLabelText("Current page")).not.toBeInTheDocument();
  });

  it("should open the report-issue dialog from the top nav", () => {
    renderShell();

    fireEvent.click(screen.getByRole("button", { name: /report an issue/i }));

    expect(screen.getByRole("dialog", { name: /report an issue/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^the issue$/i)).toBeInTheDocument();
  });
});
