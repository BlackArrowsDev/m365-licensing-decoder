import { MIN_TEXT_CONTRAST, contrastRatio, isDarkColor } from "./colorContrast";
import type { DesignMd } from "./designMd";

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

const DISPLAY_STYLES = ["display-lg", "display-xl", "display", "heading-lg", "display-md", "heading-md"];
const BODY_STYLES = ["body-md", "body", "body-lg", "body-sm"];

export interface Theme {
  name: string;
  isDark: boolean;
  light: Record<string, string>;
  dark: Record<string, string>;
  fonts: Record<string, string>;
  radii: Record<string, string>;
  warnings: string[];
}

/** Maps a DESIGN.md's tokens onto this app's brand layer. Identity colors (modules, lines) are left alone. */
export function buildTheme(design: DesignMd): Theme {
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
  if (!isDark && palette["--foreground"]) {
    palette["--sign-bg"] = palette["--foreground"];
    palette["--sign-fg"] = page;
  }
  checkText(palette, warnings);

  return {
    name: design.name,
    isDark,
    light: palette,
    dark: isDark ? palette : lightDesignInDarkMode(palette, warnings),
    fonts: buildFonts(design),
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

function lightDesignInDarkMode(palette: Record<string, string>, warnings: string[]): Record<string, string> {
  const accent = palette["--accent"];
  const ratio = accent ? contrastRatio(accent, DEFAULT_DARK_PAGE) : null;
  if (accent && (ratio === null || ratio >= MIN_UI_CONTRAST)) return { "--accent": accent };
  warnings.push("The brand accent is too dark for dark mode; dark mode keeps the default accent.");
  return {};
}

function buildFonts(design: DesignMd): Record<string, string> {
  const family = (styles: string[]) => styles.map((s) => design.typography[s]?.fontFamily).find(Boolean);
  const display = fontStack(family(DISPLAY_STYLES), "var(--font-inter-tight)");
  const body = fontStack(family(BODY_STYLES), "var(--font-inter)");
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
