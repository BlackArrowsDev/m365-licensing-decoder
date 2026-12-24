import { MIN_TEXT_CONTRAST, contrastRatio, isDarkColor } from "./colorContrast";
import { THEMED_LINES } from "./designLineColors";
import { BODY_FONT_VAR, DISPLAY_FONT_VAR, chooseFont, type FontChoice, type GoogleFontCatalog } from "./designFonts";
import type { DesignMd } from "./designMd";
import { DISPLAY_STYLES, buildSkin } from "./designSkin";

/** Default dark page in app/globals.css; a light design's accent must stay visible on it. */
const DEFAULT_DARK_PAGE = "#111111";
const MIN_UI_CONTRAST = 3;

const SAFE_COLOR = /^(#[0-9a-f]{3,8}|(rgba?|hsla?|oklch|oklab)\([^;{}()]*\))$/i;
const SAFE_LENGTH = /^\d+(\.\d+)?(px|rem|em)$/;
const GENERIC_FONTS = new Set([
  "system-ui", "-apple-system", "blinkmacsystemfont", "segoe ui", "sans-serif", "serif",
  "monospace", "ui-sans-serif", "ui-serif", "ui-monospace", "cursive", "fantasy",
]);

/** Design token → ordered candidate keys in DESIGN.md `colors`. First present one wins. */
const COLOR_SOURCES: Record<string, string[]> = {
  "--page": ["canvas", "surface", "background"],
  "--surface": ["surface-card", "surface", "canvas-soft", "surface-soft", "canvas"],
  "--border": ["hairline", "hairline-soft", "border"],
  "--foreground": ["ink"],
  "--muted-foreground": ["body", "ink-muted", "mute", "muted", "ink-soft", "ink-subtle"],
  "--accent": ["primary"],
};

const RADIUS_SOURCES: Record<string, string> = {
  "--radius-sm": "sm", "--radius-md": "md", "--radius-lg": "lg", "--radius-xl": "xl", "--radius-2xl": "xxl",
};

const BODY_STYLES = ["body-md", "body", "body-lg", "body-sm"];

export interface Theme {
  name: string;
  isDark: boolean;
  light: Record<string, string>;
  dark: Record<string, string>;
  fonts: Record<string, string>;
  /** Fonts app/themeFonts.ts loads with next/font/google (empty without a font catalog). */
  fontChoices: { display?: FontChoice; body?: FontChoice };
  radii: Record<string, string>;
  /** Component sizes and type (buttons, cards, marks); the same in both modes. */
  shape: Record<string, string>;
  warnings: string[];
}

/** Brand fills a light design may carry into dark mode, each with the tokens that travel with it. */
const DARK_MODE_FILLS: Record<string, string[]> = {
  "--accent": [],
  "--button-primary-bg": ["--button-primary-fg", "--button-primary-hover", "--brand-fill", "--brand-fill-ink"],
  "--module-compare": ["--module-compare-hover", "--module-compare-ink"],
  "--module-advise": ["--module-advise-hover", "--module-advise-ink"],
  "--module-visualize": ["--module-visualize-hover", "--module-visualize-ink"],
  ...Object.fromEntries(THEMED_LINES.map((line) => [`--line-${line}`, [`--line-${line}-ink`]])),
};

/**
 * Maps a DESIGN.md onto this app: palette, fonts, radii and component tokens.
 * Pass next/font's Google Fonts catalog to also choose fonts to load.
 */
export function buildTheme(design: DesignMd, fontCatalog?: GoogleFontCatalog): Theme {
  const warnings: string[] = [];
  const pick = (keys: string[]) => keys.map((k) => design.colors[k]).find((v) => v && SAFE_COLOR.test(v));

  const palette: Record<string, string> = {};
  for (const [token, keys] of Object.entries(COLOR_SOURCES)) {
    const value = pick(keys);
    if (value) palette[token] = value;
  }
  const page = palette["--page"] ?? "#ffffff";
  const isDark = isDarkColor(page);

  const accentText = readableAccent(pick(["link", "primary"]), palette, warnings);
  if (accentText) palette["--accent-text"] = accentText;
  checkText(palette, warnings);
  const skin = buildSkin(design, palette);
  const light = { ...palette, ...skin.colors };
  const fontChoices = fontCatalog ? chooseFonts(design, fontCatalog) : {};

  return {
    name: design.name,
    isDark,
    light,
    dark: isDark ? light : lightDesignInDarkMode(light, warnings),
    fonts: buildFonts(design, fontChoices),
    fontChoices,
    shape: skin.shape,
    radii: Object.fromEntries(
      Object.entries(RADIUS_SOURCES)
        .map(([token, key]) => [token, design.rounded[key]])
        .filter(([, v]) => v && SAFE_LENGTH.test(v)),
    ),
    warnings,
  };
}

function readableAccent(candidate: string | undefined, palette: Record<string, string>, warnings: string[]) {
  const page = palette["--page"] ?? "#ffffff";
  const ratio = candidate ? contrastRatio(candidate, page) : null;
  if (candidate && (ratio === null || ratio >= MIN_TEXT_CONTRAST)) return candidate;
  warnings.push(`Accent link color ${candidate} is hard to read on ${page}; links use the text color instead.`);
  return palette["--foreground"];
}

function checkText(palette: Record<string, string>, warnings: string[]) {
  const page = palette["--page"] ?? "#ffffff";
  for (const [token, label] of [["--foreground", "Body text"], ["--muted-foreground", "Secondary text"]]) {
    const ratio = palette[token] ? contrastRatio(palette[token], page) : null;
    if (ratio !== null && ratio < MIN_TEXT_CONTRAST) {
      warnings.push(`${label} ${palette[token]} on ${page} is ${ratio.toFixed(1)}:1, below the ${MIN_TEXT_CONTRAST}:1 WCAG AA minimum.`);
    }
  }
}

/**
 * Dark mode keeps the app's dark palette and borrows only brand fills that
 * stand out on it, each with its text color and hover.
 */
function lightDesignInDarkMode(light: Record<string, string>, warnings: string[]): Record<string, string> {
  const dark: Record<string, string> = {};
  for (const [token, companions] of Object.entries(DARK_MODE_FILLS)) {
    const fill = light[token];
    if (!fill) continue;
    const ratio = contrastRatio(fill, DEFAULT_DARK_PAGE);
    if (ratio !== null && ratio < MIN_UI_CONTRAST) continue;
    for (const key of [token, ...companions]) if (light[key]) dark[key] = light[key];
  }
  if (!dark["--accent"]) warnings.push("The brand accent is too dark for dark mode; dark mode keeps the default accent.");
  return dark;
}

function chooseFonts(design: DesignMd, catalog: GoogleFontCatalog) {
  const display = chooseFont(familyFor(design, DISPLAY_STYLES), catalog);
  const body = chooseFont(familyFor(design, BODY_STYLES), catalog);
  return { ...(display ? { display } : {}), ...(body ? { body } : {}) };
}

function familyFor(design: DesignMd, styles: string[]): string | undefined {
  return styles.map((s) => design.typography[s]?.fontFamily).find(Boolean);
}

function buildFonts(design: DesignMd, choices: Theme["fontChoices"]): Record<string, string> {
  const loaded = (choice: FontChoice | undefined, variable: string, bundled: string) =>
    choice ? `var(${variable}), ${bundled}` : bundled;
  const display = fontStack(
    familyFor(design, DISPLAY_STYLES),
    loaded(choices.display, DISPLAY_FONT_VAR, "var(--font-geist-sans)"),
  );
  const body = fontStack(familyFor(design, BODY_STYLES), loaded(choices.body, BODY_FONT_VAR, "var(--font-geist-sans)"));
  return {
    ...(display ? { "--brand-font-display": display } : {}),
    ...(body ? { "--brand-font-sans": body } : {}),
  };
}

/**
 * Keeps the design's named families, then falls back to the font this app
 * already loads. Brand fonts only render where the visitor has them installed
 * or you add them (see docs/developer/theming.md).
 */
export function fontStack(families: string | undefined, bundled: string): string | undefined {
  const named = (families ?? "")
    .split(",")
    .map((f) => f.replace(/[;{}]/g, "").trim())
    .filter((f) => f && !GENERIC_FONTS.has(f.replace(/["']/g, "").toLowerCase()));
  return named.length ? [...named, bundled, "sans-serif"].join(", ") : undefined;
}
