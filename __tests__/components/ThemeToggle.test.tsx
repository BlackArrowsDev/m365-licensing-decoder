import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeToggle } from "@/components/ThemeToggle";

const mockSetTheme = vi.fn();

const themeState = vi.hoisted(() => ({
  resolvedTheme: "light" as "light" | "dark",
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    theme: themeState.resolvedTheme,
    setTheme: mockSetTheme,
    resolvedTheme: themeState.resolvedTheme,
  }),
}));

describe("ThemeToggle", () => {
  beforeEach(() => {
    mockSetTheme.mockClear();
    themeState.resolvedTheme = "light";
  });

  it("should render a visible moon icon instead of an empty placeholder", () => {
    const { container } = render(<ThemeToggle />);

    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelector(".border-transparent")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /switch to dark mode/i })).toHaveClass(
      "border-border",
    );
  });

  it("should switch to dark mode when clicked in light mode", async () => {
    themeState.resolvedTheme = "light";
    render(<ThemeToggle />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /switch to dark mode/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /switch to dark mode/i }));

    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it("should switch to light mode when clicked in dark mode", async () => {
    themeState.resolvedTheme = "dark";
    render(<ThemeToggle />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /switch to light mode/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /switch to light mode/i }));

    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });
});
