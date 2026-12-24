import { describe, it, expect } from "vitest";
import type { DesignMd } from "@/lib/designMd";
import { findComponent, resolveTokenRefs, resolveTypography } from "@/lib/designRefs";

const design: DesignMd = {
  name: "Refs Co",
  colors: { primary: "#ff3c00", "on-primary": "#ffffff", ink: "#18191b" },
  typography: { button: { fontFamily: "Brand Sans", fontWeight: 500 } },
  rounded: { md: "8px" },
  spacing: { sm: "12px", lg: "24px" },
  components: {
    "button-primary": {
      backgroundColor: "{colors.primary}",
      textColor: "{colors.on-primary}",
      typography: "{typography.button}",
      rounded: "{rounded.md}",
      padding: "{spacing.sm} {spacing.lg}",
    },
    "nav-bar": { backgroundColor: "{colors.missing}" },
  },
  attribution: {},
};

describe("resolveTokenRefs", () => {
  it("should replace every reference in a value", () => {
    expect(resolveTokenRefs(design, "{spacing.sm} {spacing.lg}")).toBe("12px 24px");
  });

  it("should pass plain values through", () => {
    expect(resolveTokenRefs(design, "8px 12px")).toBe("8px 12px");
  });

  it("should return undefined when a reference is not defined", () => {
    expect(resolveTokenRefs(design, "{colors.missing}")).toBeUndefined();
  });
});

describe("resolveTypography", () => {
  it("should look up a typography reference", () => {
    expect(resolveTypography(design, "{typography.button}")).toEqual({ fontFamily: "Brand Sans", fontWeight: 500 });
  });
});

describe("findComponent", () => {
  it("should resolve the first component that exists", () => {
    expect(findComponent(design, ["button-cta", "button-primary"])).toEqual({
      background: "#ff3c00",
      text: "#ffffff",
      borderColor: undefined,
      radius: "8px",
      padding: "12px 24px",
      height: undefined,
      shadow: undefined,
      typography: { fontFamily: "Brand Sans", fontWeight: 500 },
    });
  });

  it("should leave unresolvable values out", () => {
    expect(findComponent(design, ["nav-bar"])?.background).toBeUndefined();
  });

  it("should return undefined when no component matches", () => {
    expect(findComponent(design, ["hero-band"])).toBeUndefined();
  });
});
