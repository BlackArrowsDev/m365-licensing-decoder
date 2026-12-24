import { describe, it, expect } from "vitest";
import type { DesignMd } from "@/lib/designMd";
import { buildSkin } from "@/lib/designSkin";

const palette = {
  "--page": "#faf6f1",
  "--surface": "#ffffff",
  "--border": "#e0ded9",
  "--foreground": "#18191b",
  "--muted-foreground": "#6f6c6a",
};

const design: DesignMd = {
  name: "Skin Co",
  colors: {
    primary: "#c2410c",
    "on-primary": "#ffffff",
    "primary-deep": "#9a3412",
    "accent-blue": "#1d4ed8",
    canvas: "#faf6f1",
    ink: "#18191b",
    "surface-card": "#f3f2ee",
    "surface-dark": "#181818",
  },
  typography: {
    "display-xl": { fontFamily: "Brand Display", fontSize: "88px", fontWeight: 400, letterSpacing: "-1.76px" },
    button: { fontFamily: "Brand Sans", fontWeight: 500, letterSpacing: 0, textTransform: "uppercase" },
  },
  rounded: { sm: "6px", md: "8px", lg: "16px" },
  spacing: { lg: "24px" },
  components: {
    "button-primary": {
      backgroundColor: "{colors.primary}",
      textColor: "{colors.on-primary}",
      typography: "{typography.button}",
      rounded: "{rounded.md}",
      padding: "8px 12px",
    },
    "nav-bar": { backgroundColor: "{colors.canvas}", textColor: "{colors.ink}" },
    "feature-card": { backgroundColor: "{colors.surface-card}", rounded: "{rounded.lg}", padding: "32px" },
    "hero-band": { backgroundColor: "{colors.surface-dark}", textColor: "{colors.canvas}" },
  },
  attribution: {},
};

describe("buildSkin", () => {
  const skin = buildSkin(design, palette);

  it("should color the page header from the design's nav bar", () => {
    expect(skin.colors).toMatchObject({
      "--header-bg": "#faf6f1",
      "--header-fg": "#18191b",
      "--header-border": "#e0ded9",
    });
  });

  it("should style cards from the design's card component", () => {
    expect(skin.colors).toMatchObject({ "--card-bg": "#f3f2ee", "--card-band-bg": "#f3f2ee", "--card-band-fg": "#18191b" });
    expect(skin.shape).toMatchObject({ "--card-radius": "16px", "--card-padding": "32px", "--card-band-inset": "32px" });
  });

  it("should style buttons from the design's primary button", () => {
    expect(skin.colors).toMatchObject({
      "--button-primary-bg": "#c2410c",
      "--button-primary-fg": "#ffffff",
      "--button-primary-hover": "#9a3412",
      "--brand-fill": "#c2410c",
      "--brand-fill-ink": "#ffffff",
    });
    expect(skin.shape).toMatchObject({
      "--button-radius": "8px",
      "--button-padding": "8px 12px",
      "--button-weight": "500",
      "--button-tracking": "0em",
      "--button-transform": "uppercase",
    });
  });

  it("should fall back to ink for a primary button that would vanish on the page", () => {
    const pale = { ...design, colors: { ...design.colors, primary: "#f7f5f0" } };
    expect(buildSkin(pale, palette).colors["--button-primary-bg"]).toBe("#18191b");
  });

  it("should give buttons a height when the design pads them only sideways", () => {
    const flat = { ...design, components: { ...design.components, "button-primary": { padding: "0px 12px" } } };
    expect(buildSkin(flat, palette).shape["--button-min-height"]).toBe("2.5rem");
  });

  it("should use the button's own height when the design gives one", () => {
    const tall = { ...design, components: { ...design.components, "button-primary": { height: "44px" } } };
    expect(buildSkin(tall, palette).shape["--button-min-height"]).toBe("44px");
  });

  it("should take display type weight, tracking and a capped size", () => {
    expect(skin.shape).toMatchObject({
      "--display-weight": "400",
      "--display-tracking": "-0.02em",
      "--hero-title-size": "clamp(1.875rem, 4.5vw, 64px)",
    });
  });

  it("should scale tracking to the font size and cap it so small headings stay legible", () => {
    const tight = {
      ...design,
      typography: { ...design.typography, "display-xl": { fontSize: "68.92px", letterSpacing: "-4.13px" } },
    };
    expect(buildSkin(tight, palette).shape["--display-tracking"]).toBe("-0.04em");
  });

  it("should give module marks the design's corners and brand colors", () => {
    expect(skin.shape["--mark-radius"]).toBe("8px");
    expect(skin.colors["--module-compare"]).toBe("#c2410c");
    expect(skin.colors["--module-advise"]).toBe("#1d4ed8");
    expect(skin.colors["--module-advise-ink"]).toBe("#ffffff");
  });

  it("should recolor the category lines and leave status lines alone", () => {
    expect(skin.colors["--line-blue"]).toBe("#c2410c");
    expect(skin.colors["--line-yellow"]).toBe("#1d4ed8");
    expect(skin.colors["--line-turquoise-ink"]).toMatch(/^#/);
    for (const line of ["red", "green", "orange", "gray", "slate"]) {
      expect(skin.colors[`--line-${line}`]).toBeUndefined();
    }
  });

  it("should keep circular marks for a design with pill buttons", () => {
    const pill = { ...design, rounded: { ...design.rounded, pill: "100px" } };
    pill.components = { ...design.components, "button-primary": { rounded: "{rounded.pill}" } };
    expect(buildSkin(pill, palette).shape["--mark-radius"]).toBeUndefined();
  });

  it("should add a hero panel only when the hero differs from the page", () => {
    expect(skin.colors).toMatchObject({ "--hero-bg": "#181818", "--hero-fg": "#faf6f1", "--hero-muted": "#faf6f1" });
    const plain = { ...design, components: { ...design.components, "hero-band": { backgroundColor: "{colors.canvas}" } } };
    expect(buildSkin(plain, palette).colors["--hero-bg"]).toBeUndefined();
  });

  it("should skip card padding too large for a compact card", () => {
    const roomy = { ...design, components: { ...design.components, "feature-card": { padding: "96px" } } };
    expect(buildSkin(roomy, palette).shape["--card-padding"]).toBeUndefined();
  });
});
