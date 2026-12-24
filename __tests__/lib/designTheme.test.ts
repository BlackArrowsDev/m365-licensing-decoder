import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { parseDesignMd, type DesignMd } from "@/lib/designMd";
import { buildTheme, fontStack } from "@/lib/designTheme";
import { DEFAULT_THEME_CSS, renderThemeCss } from "@/lib/designThemeCss";

const light = parseDesignMd(
  readFileSync(path.join(process.cwd(), "__tests__/fixtures/example-light/DESIGN.md"), "utf8"),
);

const dark: DesignMd = {
  name: "Night Co",
  colors: {
    primary: "#22c55e",
    "on-primary": "#0b0b0b",
    ink: "#f2f2f2",
    mute: "#8b949e",
    hairline: "#3d3a39",
    canvas: "#101010",
    "surface-card": "#1a1a1a",
  },
  typography: {},
  rounded: {},
  spacing: {},
  components: {},
  attribution: {},
};

describe("buildTheme", () => {
  it("should map a light design onto the light palette", () => {
    const theme = buildTheme(light);
    expect(theme.isDark).toBe(false);
    expect(theme.light).toMatchObject({
      "--page": "#ffffff",
      "--surface": "#f8fafc",
      "--border": "#e2e8f0",
      "--foreground": "#0f172a",
      "--muted-foreground": "#475569",
      "--accent": "#2563eb",
      "--accent-text": "#1d4ed8",
      "--sign-bg": "#ffffff",
      "--sign-fg": "#0f172a",
    });
  });

  it("should keep the default dark palette for a light design but carry its brand fills", () => {
    const theme = buildTheme(light);
    expect(theme.dark).toMatchObject({
      "--accent": "#2563eb",
      "--button-primary-bg": "#2563eb",
      "--button-primary-fg": "#ffffff",
      "--module-compare": "#2563eb",
    });
    expect(theme.dark["--page"]).toBeUndefined();
    expect(theme.dark["--accent-text"]).toBeUndefined();
    expect(theme.dark["--sign-bg"]).toBeUndefined();
  });

  it("should leave brand fills that vanish on the dark page out of dark mode", () => {
    const navy = { ...light, colors: { ...light.colors, primary: "#1e1b4b" } };
    expect(buildTheme(navy).dark["--button-primary-bg"]).toBeUndefined();
  });

  it("should carry component shapes for both modes", () => {
    expect(buildTheme(light).shape).toMatchObject({ "--sign-rule-height": "0px", "--card-radius": "10px" });
  });

  it("should apply a dark design to both modes", () => {
    const theme = buildTheme(dark);
    expect(theme.isDark).toBe(true);
    expect(theme.light["--page"]).toBe("#101010");
    expect(theme.light["--surface"]).toBe("#1a1a1a");
    expect(theme.light["--muted-foreground"]).toBe("#8b949e");
    expect(theme.dark).toEqual(theme.light);
  });

  it("should fall back to the ink color for link text that fails contrast", () => {
    const theme = buildTheme({ ...light, colors: { ...light.colors, link: "#93c5fd", primary: "#93c5fd" } });
    expect(theme.light["--accent-text"]).toBe("#0f172a");
    expect(theme.warnings.join(" ")).toMatch(/accent/i);
  });

  it("should warn when body text fails contrast", () => {
    const theme = buildTheme({ ...light, colors: { ...light.colors, ink: "#cccccc" } });
    expect(theme.warnings.join(" ")).toMatch(/text/i);
  });

  it("should map rounded tokens onto the standard radius scale", () => {
    expect(buildTheme(light).radii).toEqual({
      "--radius-sm": "2px",
      "--radius-md": "4px",
      "--radius-lg": "10px",
      "--radius-xl": "14px",
      "--radius-2xl": "20px",
    });
  });

  it("should use the display and body font families", () => {
    const { fonts } = buildTheme(light);
    expect(fonts["--brand-font-display"]).toBe("Space Grotesk, var(--font-inter-tight), sans-serif");
    expect(fonts["--brand-font-sans"]).toBe("'IBM Plex Sans', var(--font-inter), sans-serif");
  });
});

describe("buildTheme with a font catalog", () => {
  const catalog = {
    "Space Grotesk": { weights: ["variable"], subsets: ["latin"] },
    "IBM Plex Sans": { weights: ["400", "700"], subsets: ["latin"] },
  };

  it("should choose fonts to load and put them ahead of the bundled fallback", () => {
    const theme = buildTheme(light, catalog);
    expect(theme.fontChoices).toEqual({ display: { family: "Space Grotesk" }, body: { family: "IBM Plex Sans" } });
    expect(theme.fonts["--brand-font-display"]).toBe(
      "Space Grotesk, var(--theme-font-display), var(--font-inter-tight), sans-serif",
    );
  });

  it("should not choose fonts without a catalog", () => {
    expect(buildTheme(light).fontChoices).toEqual({});
  });
});

describe("fontStack", () => {
  it("should drop generic and system families so the bundled font is the fallback", () => {
    expect(fontStack("Söhne, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif", "var(--font-inter)"))
      .toBe("Söhne, Roboto, var(--font-inter), sans-serif");
  });

  it("should return undefined when only generic families are listed", () => {
    expect(fontStack("system-ui, sans-serif", "var(--font-inter)")).toBeUndefined();
  });
});

describe("renderThemeCss", () => {
  it("should credit the source and keep its attribution lines", () => {
    const css = renderThemeCss(buildTheme(light), light);
    expect(css).toContain("Example Co");
    expect(css).toContain("analyzedBy: example.test");
    expect(css).toContain("source: https://example.test/design-md/example");
    expect(css).toContain("license: Example License");
    expect(css).toContain("not affiliated");
  });

  it("should write the palette under :root and .dark", () => {
    const css = renderThemeCss(buildTheme(dark), dark);
    expect(css).toMatch(/:root \{[^}]*--page: #101010;/);
    expect(css).toMatch(/\.dark \{[^}]*--page: #101010;/);
  });

  it("should scope a light design's palette to light mode so dark mode still switches", () => {
    const css = renderThemeCss(buildTheme(light), light);
    expect(css).toMatch(/:root:not\(\.dark\) \{[^}]*--page: #ffffff;/);
    expect(css).not.toMatch(/:root \{[^}]*--page:/);
    expect(css).toMatch(/:root \{[^}]*--brand-font-sans:/);
    expect(css).toMatch(/:root \{[^}]*--card-radius:/);
  });

  it("should never emit an undefined value", () => {
    expect(renderThemeCss(buildTheme(dark), dark)).not.toContain("undefined");
  });
});

describe("DEFAULT_THEME_CSS", () => {
  it("should override nothing", () => {
    expect(DEFAULT_THEME_CSS).not.toMatch(/--[a-z-]+:/);
  });
});
