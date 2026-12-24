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
  ["--line-blue", "#1D4ED8", "--line-blue-ink", "#FFFFFF"],
  ["--line-orange", "#F96B1E", "--line-orange-ink", "#111111"],
  ["--line-lime", "#6CC24A", "--line-lime-ink", "#111111"],
  ["--line-gray", "#A1A1AA", "--line-gray-ink", "#111111"],
  ["--line-brown", "#8F6030", "--line-brown-ink", "#FFFFFF"],
  ["--line-yellow", "#FACC15", "--line-yellow-ink", "#111111"],
  ["--line-red", "#DC2626", "--line-red-ink", "#FFFFFF"],
  ["--line-green", "#15803D", "--line-green-ink", "#FFFFFF"],
  ["--line-purple", "#B43AB0", "--line-purple-ink", "#FFFFFF"],
  ["--line-turquoise", "#0AA8CC", "--line-turquoise-ink", "#111111"],
  ["--line-slate", "#71717A", "--line-slate-ink", "#FFFFFF"],
] as const;

const SIGN_TOKENS = [
  ["--sign-bg", "#000000"],
  ["--sign-fg", "#FFFFFF"],
  ["--sign-muted", "#A1A1AA"],
] as const;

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
  "sign-bg",
  "sign-fg",
  "sign-muted",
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

  it("should set .dark tokens to the source-of-truth dark palette", () => {
    expect(cssVar(darkBlock, "--page")).toBe("#111111");
    expect(cssVar(darkBlock, "--surface")).toBe("#1F1F1F");
    expect(cssVar(darkBlock, "--border")).toBe("#2A2A2A");
    expect(cssVar(darkBlock, "--foreground")).toBe("#F1F2F4");
    expect(cssVar(darkBlock, "--muted-foreground")).toBe("#A1A1AA");
    expect(cssVar(darkBlock, "--accent")).toBe("#4D8BFF");
    expect(cssVar(darkBlock, "--accent-text")).toBe("#4D8BFF");
    expect(cssVar(darkBlock, "--cta")).toBe("var(--module-advise)");
    expect(cssVar(darkBlock, "--cta-hover")).toBe("var(--module-advise-hover)");
    expect(cssVar(darkBlock, "--module-compare")).toBe("var(--line-green)");
    expect(cssVar(darkBlock, "--module-advise")).toBe("var(--line-purple)");
    expect(cssVar(darkBlock, "--module-visualize")).toBe("var(--line-orange)");
    expect(cssVar(darkBlock, "--card-shadow")).toBe("0 0 #0000");
  });

  it("should set :root tokens to the derived light palette", () => {
    expect(cssVar(rootBlock, "--page")).toBe("#F7F7F8");
    expect(cssVar(rootBlock, "--surface")).toBe("#FFFFFF");
    expect(cssVar(rootBlock, "--border")).toBe("#E4E4E7");
    expect(cssVar(rootBlock, "--foreground")).toBe("#111111");
    expect(cssVar(rootBlock, "--muted-foreground")).toBe("#5C5C66");
    expect(cssVar(rootBlock, "--accent")).toBe("#1D4ED8");
    expect(cssVar(rootBlock, "--accent-text")).toBe("#1D4ED8");
    expect(cssVar(rootBlock, "--cta")).toBe("var(--module-advise)");
    expect(cssVar(rootBlock, "--cta-hover")).toBe("var(--module-advise-hover)");
    expect(cssVar(rootBlock, "--card-shadow")).toBe(
      "0 1px 2px 0 rgb(17 17 17 / 0.06)",
    );
  });

  it("should keep the risk/status semantic palette in both themes (warning = brand orange)", () => {
    for (const block of [rootBlock, darkBlock]) {
      expect(cssVar(block, "--semantic-success")).toBe("#21c55e");
      expect(cssVar(block, "--semantic-warning")).toBe("#F19E39");
      expect(cssVar(block, "--semantic-danger")).toBe("#f87171");
      expect(cssVar(block, "--semantic-neutral")).toBe("#94a3b8");
    }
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

  it("should meet WCAG AA contrast for text and fills in dark theme", () => {
    const page = "#111111";
    const surface = "#1F1F1F";
    const foreground = "#F1F2F4";
    const muted = "#A1A1AA";
    const accentText = "#4D8BFF";

    expect(contrastRatio(foreground, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(foreground, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(accentText, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(accentText, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FFFFFF", "#1D4ED8")).toBeGreaterThanOrEqual(4.5);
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

  it("should meet WCAG AA contrast for text and fills in light theme", () => {
    const page = "#F7F7F8";
    const surface = "#FFFFFF";
    const foreground = "#111111";
    const muted = "#5C5C66";
    const accent = "#1D4ED8";
    const nearWhite = "#F1F2F4";

    expect(contrastRatio(foreground, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(accent, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(foreground, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(accent, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(nearWhite, accent)).toBeGreaterThanOrEqual(4.5);
  });

  it("should define the same line and ink tokens in both themes", () => {
    for (const block of [rootBlock, darkBlock]) {
      for (const [line, lineHex, ink, inkHex] of LINE_TOKENS) {
        expect(cssVar(block, line)).toBe(lineHex);
        expect(cssVar(block, ink)).toBe(inkHex);
      }
    }
  });

  it("should define sign and solid-fill ink tokens in both themes", () => {
    for (const block of [rootBlock, darkBlock]) {
      for (const [name, hex] of [...SIGN_TOKENS, ...INK_ON_TOKENS]) {
        expect(cssVar(block, name)).toBe(hex);
      }
    }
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

  it("should point module fills and hovers at line tokens in both themes", () => {
    for (const block of [rootBlock, darkBlock]) {
      expect(cssVar(block, "--module-compare")).toBe("var(--line-green)");
      expect(cssVar(block, "--module-advise")).toBe("var(--line-purple)");
      expect(cssVar(block, "--module-visualize")).toBe("var(--line-orange)");
      expect(cssVar(block, "--module-compare-hover")).toBe(
        "color-mix(in srgb, var(--line-green) 92%, #000)",
      );
      expect(cssVar(block, "--module-advise-hover")).toBe(
        "color-mix(in srgb, var(--line-purple) 92%, #000)",
      );
      expect(cssVar(block, "--module-visualize-hover")).toBe(
        "color-mix(in srgb, var(--line-orange) 92%, #000)",
      );
    }
  });

  it("should keep solid-fill ink at WCAG AA against its fill token", () => {
    for (const block of [rootBlock, darkBlock]) {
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
    for (const block of [rootBlock, darkBlock]) {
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
    expect(rootBlock).toContain("--brand-font-sans: var(--font-inter);");
    expect(rootBlock).toContain("--brand-font-display: var(--font-inter-tight);");
    expect(themeBlock).not.toContain("--font-geist-sans");
  });

  it("should give every component token a default that keeps the default look", () => {
    expect(cssVar(rootBlock, "--sign-rule-height")).toBe("2px");
    expect(cssVar(rootBlock, "--button-radius")).toBe("6px");
    expect(cssVar(rootBlock, "--card-radius")).toBe("8px");
    expect(cssVar(rootBlock, "--mark-radius")).toBe("9999px");
    expect(cssVar(rootBlock, "--card-band-bg")).toBe("var(--sign-bg)");
    expect(cssVar(rootBlock, "--brand-fill")).toBe("var(--sign-bg)");
    expect(cssVar(rootBlock, "--module-compare-ink")).toBe("var(--line-green-ink)");
  });

  it("should load theme fonts through app/themeFonts.ts, empty by default", () => {
    expect(layoutTsx).toContain("${themeFontVariables}");
    expect(readFileSync(resolve(__dirname, "../../app/themeFonts.ts"), "utf8")).toBe(DEFAULT_THEME_FONTS_MODULE);
  });

  it("should load Inter and Inter Tight and drop Geist sans", () => {
    expect(layoutTsx).toContain('variable: "--font-inter"');
    expect(layoutTsx).toContain('variable: "--font-inter-tight"');
    expect(layoutTsx).toMatch(/weight:\s*\["600",\s*"700",\s*"800"\]/);
    expect(layoutTsx).toContain("Inter_Tight");
    expect(layoutTsx).not.toMatch(/\bGeist\b/);
    expect(layoutTsx).toContain("Geist_Mono");
    expect(layoutTsx).not.toContain("Fredoka");
    expect(layoutTsx).toContain("${inter.variable}");
    expect(layoutTsx).toContain("${interTight.variable}");
  });
});
