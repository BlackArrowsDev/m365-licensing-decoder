import { describe, it, expect } from "vitest";
import { inkFor, pickModuleColors } from "@/lib/designModuleColors";

const PAGE = "#ffffff";

describe("pickModuleColors", () => {
  it("should give compare the primary with the design's on-primary text", () => {
    const result = pickModuleColors({ primary: "#2563eb", "on-primary": "#ffffff" }, PAGE);
    expect(result.compare).toEqual({ fill: "#2563eb", ink: "#ffffff" });
  });

  it("should pick clearly different brand hues for advise and visualize", () => {
    const result = pickModuleColors(
      {
        primary: "#2563eb",
        "primary-deep": "#1d4ed8",
        ruby: "#be123c",
        "accent-green": "#15803d",
      },
      PAGE,
    );
    expect(result.advise.fill).toBe("#15803d");
    expect(result.visualize.fill).toBe("#be123c");
  });

  it("should accept a mid-tone brand hue that carries readable letters", () => {
    const result = pickModuleColors(
      { primary: "#cc785c", "accent-teal": "#5db8a6", "accent-amber": "#e8a55a" },
      "#faf9f5",
    );
    expect(result.advise).toEqual({ fill: "#5db8a6", ink: "#111111" });
  });

  it("should not reuse a hue close to one already chosen", () => {
    const result = pickModuleColors({ primary: "#cc785c", "accent-amber": "#e8a55a" }, "#faf9f5");
    expect(result.advise.fill).toBe("#cc785c");
  });

  it("should use the ink color when the primary would vanish on the page", () => {
    const result = pickModuleColors({ primary: "#f7f5f0", ink: "#111111" }, PAGE);
    expect(result.compare).toEqual({ fill: "#111111", ink: "#ffffff" });
  });

  it("should never borrow the design's status colors", () => {
    const result = pickModuleColors(
      { primary: "#2563eb", success: "#15803d", "error-strong": "#b91c1c", "warning-fg": "#a16207" },
      PAGE,
    );
    expect(result.advise.fill).toBe("#2563eb");
  });

  it("should skip neutrals and colors that vanish on the page", () => {
    const result = pickModuleColors(
      { primary: "#2563eb", ink: "#111111", hairline: "#e5e7eb", "accent-peach": "#ffb199" },
      PAGE,
    );
    expect(result.advise.fill).toBe("#2563eb");
    expect(result.visualize.fill).toBe("#2563eb");
  });
});

describe("inkFor", () => {
  it("should keep a preferred ink that reads on the fill", () => {
    expect(inkFor("#2563eb", "#ffffff")).toBe("#ffffff");
  });

  it("should switch to dark text on a light fill", () => {
    expect(inkFor("#facc15", "#ffffff")).toBe("#111111");
  });
});
