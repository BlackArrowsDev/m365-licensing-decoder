import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADD_ON_LINES,
  ADD_ON_ORDER,
  CATEGORY_LINES,
  LINE_CLASSES,
  MODULE_LINES,
  MODULE_MARKS,
  RESERVED_LINES,
} from "@/lib/lineIdentity";
import { loadCategories, loadFrontlineAddOnCatalog } from "@/lib/plans";

const LINE_NAMES = [
  "blue",
  "orange",
  "lime",
  "gray",
  "brown",
  "yellow",
  "red",
  "green",
  "purple",
  "turquoise",
  "slate",
] as const;

const lineIdentitySource = readFileSync(
  resolve(__dirname, "../../lib/lineIdentity.ts"),
  "utf8",
);

describe("lineIdentity", () => {
  it("should write every line class string out in full", () => {
    expect(Object.keys(LINE_CLASSES)).toEqual([...LINE_NAMES]);
    for (const line of LINE_NAMES) {
      expect(LINE_CLASSES[line]).toEqual({
        fill: `bg-line-${line}`,
        ink: `text-line-${line}-ink`,
        text: `text-line-${line}`,
        border: `border-line-${line}`,
      });
      expect(lineIdentitySource).toContain(`"bg-line-${line}"`);
      expect(lineIdentitySource).toContain(`"text-line-${line}-ink"`);
      expect(lineIdentitySource).toContain(`"text-line-${line}"`);
      expect(lineIdentitySource).toContain(`"border-line-${line}"`);
    }
  });

  it("should contain no hex literals", () => {
    expect(lineIdentitySource).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
  });

  it("should map modules to green, purple, and orange", () => {
    expect(MODULE_LINES).toEqual({
      compare: "green",
      advise: "purple",
      visualize: "orange",
    });
  });

  it("should give sidebar module marks the letters C, A, and V", () => {
    expect(MODULE_MARKS.compare).toEqual({ line: "green", letter: "C" });
    expect(MODULE_MARKS.advise).toEqual({ line: "purple", letter: "A" });
    expect(MODULE_MARKS.visualize).toEqual({ line: "orange", letter: "V" });
  });

  it("should give every category and add-on a unique single letter", () => {
    const letters = [
      ...Object.values(CATEGORY_LINES).map((entry) => entry.letter),
      ...Object.values(ADD_ON_LINES).map((entry) => entry.letter),
    ];

    expect(letters.every((letter) => letter.length === 1)).toBe(true);
    expect(new Set(letters).size).toBe(letters.length);
  });

  it("should keep reserved lines off every category", () => {
    expect(RESERVED_LINES).toEqual(["red", "green", "orange", "gray", "slate"]);
    for (const entry of Object.values(CATEGORY_LINES)) {
      expect(RESERVED_LINES).not.toContain(entry.line);
    }
  });

  it("should map every category id from the catalog", () => {
    const catalogIds = loadCategories().map((category) => category.id).sort();
    expect(Object.keys(CATEGORY_LINES).sort()).toEqual(catalogIds);
  });

  it("should map every frontline add-on id from the catalog", () => {
    const catalogIds = loadFrontlineAddOnCatalog().addOns.map((addOn) => addOn.id);
    expect(Object.keys(ADD_ON_LINES).sort()).toEqual([...catalogIds].sort());
    expect(ADD_ON_ORDER).toEqual(["f5-security", "f5-compliance", "teams-phone-flw"]);
    expect(ADD_ON_LINES["f5-security"]).toEqual({ line: "purple", letter: "S" });
    expect(ADD_ON_LINES["f5-compliance"]).toEqual({ line: "turquoise", letter: "C" });
    expect(ADD_ON_LINES["teams-phone-flw"]).toEqual({ line: "brown", letter: "V" });
  });
});
