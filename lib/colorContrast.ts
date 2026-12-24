/** WCAG AA minimum for body text. */
export const MIN_TEXT_CONTRAST = 4.5;

type Rgb = [number, number, number];

/** Parses #rgb, #rrggbb or #rrggbbaa (alpha ignored). Returns null for anything else. */
export function parseHexColor(value: string): Rgb | null {
  const match = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (!match) return null;
  const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join("") : match[1];
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
}

function relativeLuminance([r, g, b]: Rgb): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio (1 to 21), or null when either color is not hex. */
export function contrastRatio(a: string, b: string): number | null {
  const first = parseHexColor(a);
  const second = parseHexColor(b);
  if (!first || !second) return null;
  const [light, dark] = [relativeLuminance(first), relativeLuminance(second)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** True for colors closer to black than white. Unmeasurable colors count as light. */
export function isDarkColor(value: string): boolean {
  const rgb = parseHexColor(value);
  return rgb ? relativeLuminance(rgb) < 0.18 : false;
}
