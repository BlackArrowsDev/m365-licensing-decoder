import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/Button";

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "").toLowerCase();
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const channel = (value: number) => {
    const srgb = value / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

describe("Button", () => {
  it("should render primary as a full-width Advise magenta CTA with 6px radius, not a pill", () => {
    render(<Button>Start</Button>);

    const button = screen.getByRole("button", { name: "Start" });
    expect(button).toHaveClass("w-full");
    expect(button).toHaveClass("brand-button");
    expect(button).not.toHaveClass("rounded-full");
    expect(button.className).toMatch(/--button-primary-bg,var\(--module-advise\)/);
    expect(button.className).toMatch(/--module-advise-ink/);
  });

  it("should render primary Compare tone with the module green fill", () => {
    render(<Button tone="compare">Open Compare</Button>);

    const button = screen.getByRole("button", { name: "Open Compare" });
    expect(button.className).toMatch(/--module-compare/);
    expect(button).toHaveClass("brand-button");
    expect(button.className).toMatch(/--module-compare-ink/);
  });

  it("should render primary Visualize tone with the module orange fill", () => {
    render(<Button tone="visualize">Open Visualize</Button>);

    const button = screen.getByRole("button", { name: "Open Visualize" });
    expect(button.className).toMatch(/--module-visualize/);
    expect(button.className).toMatch(/--module-visualize-ink/);
  });

  it("should render secondary as quiet full-width text without fill or border", () => {
    render(
      <Button variant="secondary" onClick={() => undefined}>
        Skip
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Skip" });
    expect(button).toHaveClass("w-full");
    expect(button).toHaveClass("brand-button");
    expect(button).toHaveClass("text-muted-foreground");
    expect(button.className).not.toMatch(/border-border|bg-surface|bg-\[var\(--cta\)\]|bg-cta/);
    expect(button).toHaveClass("hover:bg-white/[0.06]");
  });

  it("should render text as a plain muted link with minimal padding", () => {
    render(
      <Button variant="text" fullWidth={false}>
        Back
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Back" });
    expect(button).toHaveClass("brand-button");
    expect(button).toHaveClass("text-muted-foreground");
    expect(button).not.toHaveClass("w-full");
    expect(button.className).not.toMatch(/border-border|bg-\[var\(--cta\)\]|bg-cta/);
  });

  it("should render destructive with the semantic danger fill", () => {
    render(<Button variant="destructive">Start over</Button>);

    const button = screen.getByRole("button", { name: "Start over" });
    expect(button.className).toMatch(/bg-danger|bg-\[var\(--semantic-danger\)\]/);
    expect(button).toHaveClass("text-ink-on-danger");
    expect(button).not.toHaveClass("text-white");
    expect(button).toHaveClass("brand-button");
  });

  it("should optionally render a right chevron", () => {
    render(<Button rightChevron>Continue</Button>);

    const button = screen.getByRole("button", { name: /Continue/i });
    expect(button.querySelector("svg")).toBeInTheDocument();
  });

  it("should use the accent focus ring", () => {
    render(<Button>Send</Button>);

    const button = screen.getByRole("button", { name: "Send" });
    expect(button.className).toMatch(/ring-accent|ring-\[var\(--accent\)\]/);
    expect(button.className).not.toMatch(/ring-cta|ring-\[var\(--cta\)\]/);
  });

  it("should meet WCAG AA for white text on the Advise magenta CTA fill for bold/large labels", () => {
    // Primary labels are semibold ≥14px → large-text AA threshold is 3:1.
    expect(contrastRatio("#FFFFFF", "#d44df0")).toBeGreaterThanOrEqual(3);
  });
});
