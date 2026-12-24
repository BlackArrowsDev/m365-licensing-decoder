import { describe, it, expect } from "vitest";
import { contrastRatio } from "@/lib/colorContrast";
import { hueDistance } from "@/lib/colorHue";
import { THEMED_LINES, pickLineColors } from "@/lib/designLineColors";
import { ADD_ON_LINES, CATEGORY_LINES, RESERVED_LINES } from "@/lib/lineIdentity";

const PAGE = "#faf9f5";

describe("pickLineColors", () => {
  it("should cover every line a category or add-on uses, and no reserved status line", () => {
    const used = [...Object.values(CATEGORY_LINES), ...Object.values(ADD_ON_LINES)].map((c) => c.line);
    for (const line of used) expect(THEMED_LINES).toContain(line);
    for (const line of RESERVED_LINES) expect(THEMED_LINES).not.toContain(line);
  });

  it("should use the design's own brand hues first", () => {
    const lines = pickLineColors({ primary: "#cc785c", ink: "#141413", "accent-teal": "#5db8a6" }, PAGE);
    expect(lines.blue.fill).toBe("#cc785c");
    expect(lines.yellow.fill).toBe("#5db8a6");
  });

  it("should fill the rest with clearly different hues in the brand's tone", () => {
    const lines = pickLineColors({ primary: "#cc785c", ink: "#141413" }, PAGE);
    const fills = THEMED_LINES.map((line) => lines[line].fill);
    expect(new Set(fills).size).toBe(THEMED_LINES.length);
    for (const [i, a] of fills.entries()) {
      for (const b of fills.slice(i + 1)) expect(hueDistance(a, b)).toBeGreaterThanOrEqual(30);
    }
  });

  it("should keep added colors away from the status red, amber and green", () => {
    const lines = pickLineColors({ primary: "#171717", ink: "#171717", "accent-red": "#ff4d4d", violet: "#7928ca" }, "#ffffff");
    const fills = THEMED_LINES.map((line) => lines[line].fill);
    expect(fills).not.toContain("#ff4d4d");
    for (const fill of fills) {
      for (const status of ["#ff0000", "#f5a623", "#21c55e"]) {
        expect(hueDistance(fill, status), `${fill} vs ${status}`).toBeGreaterThanOrEqual(15);
      }
    }
  });

  it("should give every line a readable letter color", () => {
    const lines = pickLineColors({ primary: "#00d992", ink: "#f2f2f2" }, "#101010");
    for (const line of THEMED_LINES) {
      expect(contrastRatio(lines[line].ink, lines[line].fill)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("should still build a palette for a monochrome brand", () => {
    const lines = pickLineColors({ primary: "#000000", ink: "#000000" }, "#ffffff");
    expect(new Set(THEMED_LINES.map((line) => lines[line].fill)).size).toBe(THEMED_LINES.length);
  });
});
