import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_THEME_FONTS_MODULE } from "@/lib/designFonts";

const globalsCss = readFileSync(
  resolve(__dirname, "../../app/globals.css"),
  "utf8",
);
const tailwindConfig = readFileSync(
  resolve(__dirname, "../../tailwind.config.ts"),
  "utf8",
);

function blockBetween(source: string, startMarker: string, endMarker: string): string {
  const start = source.indexOf(startMarker);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = source.indexOf(endMarker, start + startMarker.length);
  expect(end).toBeGreaterThan(start);
  return source.slice(start, end);
}

function cssVar(block: string, name: string): string {
  const match = block.match(new RegExp(`${name}:\\s*([^;]+);`));
  expect(match, `expected ${name} in block`).toBeTruthy();
  return match![1].trim();
}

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

function mixHex(hex: string, surface: string, percent: number): string {
  const [colorR, colorG, colorB] = hexToRgb(hex);
  const [surfaceR, surfaceG, surfaceB] = hexToRgb(surface);
  const weight = percent / 100;
  const channel = (color: number, base: number) =>
    Math.round(weight * color + (1 - weight) * base);
  return `#${[channel(colorR, surfaceR), channel(colorG, surfaceG), channel(colorB, surfaceB)]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
}

const SOLID_FILL_PAIRS = [
  ["--ink-on-success", "--semantic-success"],
  ["--ink-on-warning", "--semantic-warning"],
  ["--ink-on-danger", "--semantic-danger"],
  ["--line-blue-ink", "--line-blue"],
  ["--line-purple-ink", "--line-purple"],
] as const;

const LINE_TOKENS = [
  ["--line-blue", "#0070F3", "--line-blue-ink", "#FFFFFF"],
  ["--line-orange", "#F96B1E", "--line-orange-ink", "#111111"],
  ["--line-lime", "#A3D930", "--line-lime-ink", "#111111"],
  ["--line-gray", "#A1A1AA", "--line-gray-ink", "#111111"],
  ["--line-brown", "#FF0080", "--line-brown-ink", "#111111"],
  ["--line-yellow", "#F9CB28", "--line-yellow-ink", "#111111"],
  ["--line-red", "#DC2626", "--line-red-ink", "#FFFFFF"],
  ["--line-green", "#15803D", "--line-green-ink", "#FFFFFF"],
  ["--line-purple", "#7928CA", "--line-purple-ink", "#FFFFFF"],
  ["--line-turquoise", "#29BC9B", "--line-turquoise-ink", "#111111"],
  ["--line-slate", "#71717A", "--line-slate-ink", "#FFFFFF"],
] as const;

const HEADER_TOKENS = {
  light: [["--header-bg", "#FFFFFF"], ["--header-fg", "#171717"], ["--header-muted", "#4D4D4D"]],
  dark: [["--header-bg", "#0A0A0A"], ["--header-fg", "#EDEDED"], ["--header-muted", "#A1A1A1"]],
} as const;

const INK_ON_TOKENS = [
  ["--ink-on-success", "#054536"],
  ["--ink-on-warning", "#6B2710"],
  ["--ink-on-danger", "#450A0A"],
] as const;

const STATUS_TEXT_TOKENS = [
  "--status-success-text",
  "--status-warning-text",
  "--status-danger-text",
  "--status-neutral-text",
] as const;

const EXPOSED_COLOR_TOKENS = [
  "line-blue",
  "line-blue-ink",
  "line-orange",
  "line-orange-ink",
  "line-lime",
  "line-lime-ink",
  "line-gray",
  "line-gray-ink",
  "line-brown",
  "line-brown-ink",
  "line-yellow",
  "line-yellow-ink",
  "line-red",
  "line-red-ink",
  "line-green",
  "line-green-ink",
  "line-purple",
  "line-purple-ink",
  "line-turquoise",
  "line-turquoise-ink",
  "line-slate",
  "line-slate-ink",
  "header-bg",
  "header-fg",
  "header-muted",
  "status-success-text",
  "status-warning-text",
  "status-danger-text",
  "status-neutral-text",
  "ink-on-success",
  "ink-on-warning",
  "ink-on-danger",
] as const;

const layoutTsx = readFileSync(resolve(__dirname, "../../app/layout.tsx"), "utf8");

describe("designTokens", () => {
  const rootBlock = blockBetween(globalsCss, ":root {", "\n.dark {");
  const darkBlock = blockBetween(globalsCss, "\n.dark {", "\n@theme inline {");
  const themeBlock = blockBetween(globalsCss, "@theme inline {", "\nbody {");

  it("should set .dark tokens to the default dark palette", () => {
    expect(cssVar(darkBlock, "--page")).toBe("#0A0A0A");
    expect(cssVar(darkBlock, "--surface")).toBe("#111111");
    expect(cssVar(darkBlock, "--border")).toBe("#2E2E2E");
    expect(cssVar(darkBlock, "--foreground")).toBe("#EDEDED");
    expect(cssVar(darkBlock, "--muted-foreground")).toBe("#A1A1A1");
    expect(cssVar(darkBlock, "--accent")).toBe("#3291FF");
    expect(cssVar(darkBlock, "--accent-text")).toBe("#52A8FF");
    expect(cssVar(darkBlock, "--button-primary-bg")).toBe("#EDEDED");
    expect(cssVar(darkBlock, "--button-primary-fg")).toBe("#0A0A0A");
    expect(cssVar(darkBlock, "--module-compare")).toBe("#EDEDED");
    expect(cssVar(darkBlock, "--card-shadow")).toBe("0 0 #0000");
  });

  it("should set :root tokens to the default light palette", () => {
    expect(cssVar(rootBlock, "--page")).toBe("#FAFAFA");
    expect(cssVar(rootBlock, "--surface")).toBe("#FFFFFF");
    expect(cssVar(rootBlock, "--border")).toBe("#EBEBEB");
    expect(cssVar(rootBlock, "--foreground")).toBe("#171717");
    expect(cssVar(rootBlock, "--muted-foreground")).toBe("#4D4D4D");
    expect(cssVar(rootBlock, "--accent")).toBe("#0761D1");
    expect(cssVar(rootBlock, "--accent-text")).toBe("#0761D1");
    expect(cssVar(rootBlock, "--cta")).toBe("var(--module-advise)");
    expect(cssVar(rootBlock, "--cta-hover")).toBe("var(--module-advise-hover)");
    expect(cssVar(rootBlock, "--button-primary-bg")).toBe("#171717");
    expect(cssVar(rootBlock, "--card-shadow")).toBe("0 1px 1px rgb(0 0 0 / 0.02), 0 2px 2px rgb(0 0 0 / 0.04)");
  });

  it("should define the status palette once, shared by both modes", () => {
    expect(cssVar(rootBlock, "--semantic-success")).toBe("#21c55e");
    expect(cssVar(rootBlock, "--semantic-warning")).toBe("#F19E39");
    expect(cssVar(rootBlock, "--semantic-danger")).toBe("#f87171");
    expect(cssVar(rootBlock, "--semantic-neutral")).toBe("#94a3b8");
    expect(darkBlock).not.toMatch(/--semantic-/);
  });

  it("should not define retired --risk-low-* tint tokens", () => {
    expect(globalsCss).not.toMatch(/--risk-low-/);
  });

  it("should omit retired brand and gradient tokens", () => {
    const retired = [
      "--brand-blue",
      "--brand-magenta",
      "--brand-orange",
      "--brand-stripe",
      "--gradient-magenta",
      "--gradient-violet",
      "--gradient-orange",
      "--gradient-coral",
    ];
    for (const name of retired) {
      expect(globalsCss).not.toContain(name);
      expect(tailwindConfig).not.toContain(name);
    }
  });

  it("should expose accent-text, cta, and module colors in @theme inline and tailwind.config.ts", () => {
    expect(themeBlock).toContain("--color-accent: var(--accent);");
    expect(themeBlock).toContain("--color-accent-text: var(--accent-text);");
    expect(themeBlock).toContain("--color-cta: var(--cta);");
    expect(themeBlock).toContain("--color-cta-hover: var(--cta-hover);");
    expect(themeBlock).toContain("--color-module-compare: var(--module-compare);");
    expect(themeBlock).toContain("--color-module-advise: var(--module-advise);");
    expect(themeBlock).toContain(
      "--color-module-visualize: var(--module-visualize);",
    );

    expect(tailwindConfig).toContain('accent: "var(--accent)"');
    expect(tailwindConfig).toContain('"accent-text": "var(--accent-text)"');
    expect(tailwindConfig).toContain('cta: "var(--cta)"');
    expect(tailwindConfig).toContain('"cta-hover": "var(--cta-hover)"');
    expect(tailwindConfig).toContain('"module-compare": "var(--module-compare)"');
    expect(tailwindConfig).toContain('"module-advise": "var(--module-advise)"');
    expect(tailwindConfig).toContain(
      '"module-visualize": "var(--module-visualize)"',
    );
  });

  it("should not use the soft indigo lavender accent anywhere in tokens", () => {
    expect(globalsCss).not.toContain("#5468FF");
    expect(globalsCss).not.toContain("#5468ff");
  });

  it("should meet WCAG AA contrast for text and fills in dark mode", () => {
    for (const background of [cssVar(darkBlock, "--page"), cssVar(darkBlock, "--surface")]) {
      for (const token of ["--foreground", "--muted-foreground", "--accent-text"]) {
        expect(contrastRatio(cssVar(darkBlock, token), background)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(
      contrastRatio(cssVar(darkBlock, "--button-primary-fg"), cssVar(darkBlock, "--button-primary-bg")),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("should use theme-aware sidebar nav hover backgrounds", () => {
    const hoverRule =
      ".sidebar-nav-item:hover:not(.sidebar-nav-item-disabled):not(.sidebar-nav-item-active)";
    const lightHoverBlock = blockBetween(
      globalsCss,
      `${hoverRule} {`,
      "\n}\n\n.dark .sidebar-nav-item:hover",
    );
    const darkHoverBlock = blockBetween(
      globalsCss,
      `.dark ${hoverRule} {`,
      "\n}\n\n.sidebar-nav-item:hover:not(.sidebar-nav-item-disabled) [data-nav-icon]",
    );

    expect(lightHoverBlock).toContain(
      "background-color: color-mix(in srgb, var(--foreground) 4%, var(--surface));",
    );
    expect(darkHoverBlock).toContain(
      "background-color: rgba(255, 255, 255, 0.04);",
    );
    expect(lightHoverBlock).not.toContain("rgba(255, 255, 255, 0.04)");
  });

  it("should not paint a bracket on the active nav item", () => {
    const activeBlock = blockBetween(
      globalsCss,
      ".sidebar-nav-item-active {",
      "\n}\n\n.dark .sidebar-nav-item-active",
    );
    expect(activeBlock).not.toContain("box-shadow");
    expect(activeBlock).not.toContain("var(--nav-line)");
    expect(globalsCss).not.toMatch(
      /\.sidebar-nav-item-active \[data-sidebar-module-icon\] \{/,
    );
  });

  it("should set the display font on headings from the base layer", () => {
    const baseBlock = blockBetween(globalsCss, "@layer base {", "\n}");
    expect(baseBlock).toContain("h1,");
    expect(baseBlock).toContain("h2,");
    expect(baseBlock).toContain("h3");
    expect(baseBlock).toContain("font-family: var(--font-display)");
    expect(baseBlock).not.toMatch(/font-size:/);
  });

  it("should highlight the active sidebar nav row", () => {
    const activeBlock = blockBetween(
      globalsCss,
      ".sidebar-nav-item-active {",
      "\n}\n\n.dark .sidebar-nav-item-active",
    );
    const darkActiveBlock = blockBetween(
      globalsCss,
      ".dark .sidebar-nav-item-active {",
      "\n}\n\n.sidebar-nav-item-active [data-nav-icon]",
    );

    expect(activeBlock).toContain(
      "background-color: color-mix(in srgb, var(--foreground) 8%, var(--surface));",
    );
    expect(darkActiveBlock).toContain(
      "background-color: rgba(255, 255, 255, 0.08);",
    );
    expect(activeBlock).not.toContain("box-shadow");
    expect(activeBlock).not.toContain("var(--nav-line)");
    expect(activeBlock).not.toContain("var(--brand-stripe)");
    expect(darkActiveBlock).not.toContain("var(--line-");
  });

  it("should run every nav highlight to the sidebar edges without rounded corners", () => {
    const item = blockBetween(globalsCss, ".sidebar-nav-item {", "\n}");
    expect(item).toContain("border-radius: 0");

    const expanded = blockBetween(
      globalsCss,
      ".sidebar-nav-item-expanded {",
      "\n}",
    );
    expect(expanded).toContain("margin-inline: -0.75rem");
    expect(expanded).toContain("padding-inline: 1.5rem");

    const collapsed = blockBetween(
      globalsCss,
      ".sidebar-nav-item-collapsed {",
      "\n}",
    );
    expect(collapsed).toContain("margin-inline: -0.5rem");
    expect(collapsed).toContain("padding-inline: 1.25rem");
    expect(globalsCss).not.toContain(
      ".sidebar-nav-item-expanded.sidebar-nav-item-active {",
    );
    expect(globalsCss).not.toContain(
      ".sidebar-nav-item-collapsed.sidebar-nav-item-active {",
    );
  });

  it("should pad document scroll by the stacked sticky header CSS variables", () => {
    expect(globalsCss).toMatch(
      /scroll-padding-top:\s*calc\(\s*var\(--site-header-height, 0px\) \+ var\(--comparison-table-header-height, 0px\)\s*\)/,
    );
    expect(globalsCss).not.toMatch(/scroll-padding-top:\s*\d+px/);
  });

  it("should meet WCAG AA contrast for text and fills in light mode", () => {
    for (const background of [cssVar(rootBlock, "--page"), cssVar(rootBlock, "--surface")]) {
      for (const token of ["--foreground", "--muted-foreground", "--accent-text", "--accent"]) {
        expect(contrastRatio(cssVar(rootBlock, token), background)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(
      contrastRatio(cssVar(rootBlock, "--button-primary-fg"), cssVar(rootBlock, "--button-primary-bg")),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("should define line and ink tokens once, shared by both modes", () => {
    for (const [line, lineHex, ink, inkHex] of LINE_TOKENS) {
      expect(cssVar(rootBlock, line)).toBe(lineHex);
      expect(cssVar(rootBlock, ink)).toBe(inkHex);
    }
    expect(darkBlock).not.toMatch(/--line-/);
  });

  it("should define header tokens per mode and solid-fill ink once", () => {
    for (const [name, hex] of HEADER_TOKENS.light) expect(cssVar(rootBlock, name)).toBe(hex);
    for (const [name, hex] of HEADER_TOKENS.dark) expect(cssVar(darkBlock, name)).toBe(hex);
    for (const [name, hex] of INK_ON_TOKENS) expect(cssVar(rootBlock, name)).toBe(hex);
  });

  it("should set status text tokens per theme", () => {
    expect(cssVar(darkBlock, "--status-success-text")).toBe("#21C55E");
    expect(cssVar(darkBlock, "--status-warning-text")).toBe("#F19E39");
    expect(cssVar(darkBlock, "--status-danger-text")).toBe("#F87171");
    expect(cssVar(darkBlock, "--status-neutral-text")).toBe("#94A3B8");
    expect(cssVar(rootBlock, "--status-success-text")).toBe("#15803D");
    expect(cssVar(rootBlock, "--status-warning-text")).toBe("#B45309");
    expect(cssVar(rootBlock, "--status-danger-text")).toBe("#DC2626");
    expect(cssVar(rootBlock, "--status-neutral-text")).toBe("#475569");
  });

  it("should give each module a fill, hover and readable ink", () => {
    for (const moduleKey of ["compare", "advise", "visualize"]) {
      expect(
        contrastRatio(cssVar(rootBlock, `--module-${moduleKey}-ink`), cssVar(rootBlock, `--module-${moduleKey}`)),
      ).toBeGreaterThanOrEqual(4.5);
      expect(cssVar(rootBlock, `--module-${moduleKey}-hover`)).toMatch(/^#/);
    }
    expect(
      contrastRatio(cssVar(darkBlock, "--module-compare-ink"), cssVar(darkBlock, "--module-compare")),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("should keep solid-fill ink at WCAG AA against its fill token", () => {
    for (const block of [rootBlock]) {
      for (const [ink, fill] of SOLID_FILL_PAIRS) {
        expect(contrastRatio(cssVar(block, ink), cssVar(block, fill))).toBeGreaterThanOrEqual(
          4.5,
        );
      }
      const mutedMix = mixHex(
        cssVar(block, "--semantic-neutral"),
        cssVar(block, "--surface"),
        20,
      );
      expect(
        contrastRatio(cssVar(block, "--muted-foreground"), mutedMix),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("should keep line ink at WCAG AA against its line color", () => {
    for (const block of [rootBlock]) {
      for (const [line, , ink] of LINE_TOKENS) {
        expect(
          contrastRatio(cssVar(block, ink), cssVar(block, line)),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("should keep status text and accent at WCAG AA on page and surface", () => {
    for (const block of [rootBlock, darkBlock]) {
      const page = cssVar(block, "--page");
      const surface = cssVar(block, "--surface");
      for (const token of STATUS_TEXT_TOKENS) {
        const text = cssVar(block, token);
        expect(contrastRatio(text, page)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(text, surface)).toBeGreaterThanOrEqual(4.5);
      }
      const accent = cssVar(block, "--accent");
      expect(contrastRatio(accent, page)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(accent, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("should expose line, sign, status, and ink tokens in @theme inline and tailwind.config.ts", () => {
    for (const name of EXPOSED_COLOR_TOKENS) {
      expect(themeBlock).toContain(`--color-${name}: var(--${name});`);
      expect(tailwindConfig).toContain(`"${name}": "var(--${name})"`);
    }
  });

  it("should route sans and display fonts through overridable brand variables", () => {
    expect(themeBlock).toContain("--font-sans: var(--brand-font-sans);");
    expect(themeBlock).toContain("--font-display: var(--brand-font-display);");
    expect(rootBlock).toContain("--brand-font-sans: var(--font-geist-sans);");
    expect(rootBlock).toContain("--brand-font-display: var(--font-geist-sans);");
  });

  it("should give every component token a default", () => {
    expect(cssVar(rootBlock, "--button-radius")).toBe("100px");
    expect(cssVar(rootBlock, "--button-min-height")).toBe("2.5rem");
    expect(cssVar(rootBlock, "--card-radius")).toBe("12px");
    expect(cssVar(rootBlock, "--mark-radius")).toBe("9999px");
    expect(cssVar(rootBlock, "--card-band-bg")).toBe("var(--card-bg)");
    expect(cssVar(rootBlock, "--header-border")).toBe("var(--border)");
    expect(cssVar(rootBlock, "--brand-fill")).toBe("var(--button-primary-bg)");
    expect(cssVar(rootBlock, "--display-weight")).toBe("600");
    expect(globalsCss).not.toMatch(/sign-rule|--sign-/);
  });

  it("should load theme fonts through app/themeFonts.ts, empty by default", () => {
    expect(layoutTsx).toContain("${themeFontVariables}");
    expect(readFileSync(resolve(__dirname, "../../app/themeFonts.ts"), "utf8")).toBe(DEFAULT_THEME_FONTS_MODULE);
  });

  it("should load Geist and Geist Mono", () => {
    expect(layoutTsx).toContain('variable: "--font-geist-sans"');
    expect(layoutTsx).toContain("Geist_Mono");
    expect(layoutTsx).not.toMatch(/\bInter\b|Inter_Tight/);
    expect(layoutTsx).toContain("${geistSans.variable}");
  });

});
