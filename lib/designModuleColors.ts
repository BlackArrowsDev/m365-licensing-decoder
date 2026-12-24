import { MIN_TEXT_CONTRAST, contrastRatio, parseHexColor } from "./colorContrast";

export type ModuleKey = "compare" | "advise" | "visualize";
export const MODULE_KEYS: ModuleKey[] = ["compare", "advise", "visualize"];

export interface ModuleColor {
  fill: string;
  ink: string;
}

/**
 * A mark is identified by its letter, so the letter must read on the fill
 * (4.5:1). The fill itself only has to stay visibly apart from the page.
 */
const MIN_FILL_CONTRAST = 1.8;
const MIN_SATURATION = 0.3;
const MIN_HUE_GAP = 40;
const LIGHT_INK = "#ffffff";
const DARK_INK = "#111111";
/** Brand color keys most likely to be a deliberate second or third brand hue. */
const PREFERRED_KEY = /^(secondary|tertiary|accent|brand|highlight)/;

/**
 * Gives each module its own brand color: Compare gets the primary, Advise and
 * Visualize get the next clearly different hues in the palette. A brand with a
 * single hue uses its primary for all three; the letters still tell them apart.
 */
export function pickModuleColors(
  colors: Record<string, string>,
  page: string,
): Record<ModuleKey, ModuleColor> {
  const primary = visibleFill(colors.primary, page, colors.ink);
  const chosen = [primary];
  for (const value of candidateFills(colors, page)) {
    if (chosen.length === MODULE_KEYS.length) break;
    if (chosen.every((c) => hueDistance(c, value) >= MIN_HUE_GAP)) chosen.push(value);
  }
  return Object.fromEntries(
    MODULE_KEYS.map((key, i) => {
      const fill = chosen[i] ?? primary;
      return [key, { fill, ink: inkFor(fill, fill === primary ? colors["on-primary"] : undefined) }];
    }),
  ) as Record<ModuleKey, ModuleColor>;
}

/**
 * The fill if it stands apart from the page, else the fallback (usually ink).
 * Some brands use a near-white "primary" that would vanish on a light page.
 */
export function visibleFill(fill: string, page: string, fallback: string): string {
  const ratio = contrastRatio(fill, page);
  return ratio !== null && ratio < MIN_FILL_CONTRAST ? fallback : fill;
}

/** Text color for a fill: the design's own if it reads, else black or white. */
export function inkFor(fill: string, preferred?: string): string {
  if (preferred && (contrastRatio(preferred, fill) ?? 0) >= MIN_TEXT_CONTRAST) return preferred;
  return (contrastRatio(LIGHT_INK, fill) ?? 0) >= (contrastRatio(DARK_INK, fill) ?? 0) ? LIGHT_INK : DARK_INK;
}

function candidateFills(colors: Record<string, string>, page: string): string[] {
  const entries = Object.entries(colors).filter(([key]) => key !== "primary");
  const ordered = [
    ...entries.filter(([key]) => PREFERRED_KEY.test(key)),
    ...entries.filter(([key]) => !PREFERRED_KEY.test(key)),
  ];
  return ordered
    .map(([, value]) => value)
    .filter((value) => isVividFill(value, page));
}

function isVividFill(value: string, page: string): boolean {
  const hsl = toHsl(value);
  if (!hsl || hsl.saturation < MIN_SATURATION) return false;
  if ((contrastRatio(value, page) ?? 0) < MIN_FILL_CONTRAST) return false;
  return (contrastRatio(inkFor(value), value) ?? 0) >= MIN_TEXT_CONTRAST;
}

function hueDistance(a: string, b: string): number {
  const first = toHsl(a);
  const second = toHsl(b);
  if (!first || !second) return 0;
  const gap = Math.abs(first.hue - second.hue) % 360;
  return Math.min(gap, 360 - gap);
}

function toHsl(value: string): { hue: number; saturation: number } | null {
  const rgb = parseHexColor(value);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return { hue: 0, saturation: 0 };
  const lightness = (max + min) / 2;
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  const hue =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { hue: (hue * 60 + 360) % 360, saturation };
}
