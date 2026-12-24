import { describe, it, expect } from "vitest";
import { contrastRatio, isDarkColor, parseHexColor } from "@/lib/colorContrast";

describe("parseHexColor", () => {
  it("should read six- and three-digit hex", () => {
    expect(parseHexColor("#ff8000")).toEqual([255, 128, 0]);
    expect(parseHexColor("#F80")).toEqual([255, 136, 0]);
  });

  it("should ignore the alpha channel of eight-digit hex", () => {
    expect(parseHexColor("#00000080")).toEqual([0, 0, 0]);
  });

  it("should return null for colors it cannot measure", () => {
    expect(parseHexColor("rgba(0, 0, 0, 0.5)")).toBeNull();
    expect(parseHexColor("tomato")).toBeNull();
  });
});

describe("contrastRatio", () => {
  it("should give 21:1 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });

  it("should be symmetric", () => {
    expect(contrastRatio("#1d4ed8", "#f7f7f8")).toBeCloseTo(
      contrastRatio("#f7f7f8", "#1d4ed8") ?? 0,
      5,
    );
  });

  it("should return null when either color is not hex", () => {
    expect(contrastRatio("rgba(0,0,0,1)", "#ffffff")).toBeNull();
  });
});

describe("isDarkColor", () => {
  it("should call near-black dark and off-white light", () => {
    expect(isDarkColor("#101010")).toBe(true);
    expect(isDarkColor("#f7f7f8")).toBe(false);
  });

  it("should treat unmeasurable colors as light", () => {
    expect(isDarkColor("rgba(0,0,0,1)")).toBe(false);
  });
});
