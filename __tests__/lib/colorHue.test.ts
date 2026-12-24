import { describe, it, expect } from "vitest";
import { hslToHex, hueDistance, toHsl } from "@/lib/colorHue";

describe("colorHue", () => {
  it("should read hue, saturation and lightness", () => {
    expect(toHsl("#ff0000")).toEqual({ hue: 0, saturation: 1, lightness: 0.5 });
    expect(toHsl("#808080")?.saturation).toBe(0);
  });

  it("should round-trip through hex", () => {
    for (const hex of ["#2563eb", "#cc785c", "#15803d"]) {
      expect(hslToHex(toHsl(hex)!)).toBe(hex);
    }
  });

  it("should measure the short way round the wheel", () => {
    expect(hueDistance("#ff0000", "#ff0040")).toBeCloseTo(15, 0);
  });
});
