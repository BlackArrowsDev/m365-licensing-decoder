import { parseHexColor } from "./colorContrast";

export interface Hsl {
  hue: number;
  saturation: number;
  lightness: number;
}

/** Hue (0–360), saturation and lightness (0–1) of a hex color, or null. */
export function toHsl(value: string): Hsl | null {
  const rgb = parseHexColor(value);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  if (delta === 0) return { hue: 0, saturation: 0, lightness };
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  const hue =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { hue: (hue * 60 + 360) % 360, saturation, lightness };
}

/** #rrggbb for an HSL color. */
export function hslToHex({ hue, saturation, lightness }: Hsl): string {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - chroma / 2;
  const sector = Math.floor(((hue % 360) + 360) % 360 / 60);
  const [r, g, b] = [
    [chroma, x, 0], [x, chroma, 0], [0, chroma, x], [0, x, chroma], [x, 0, chroma], [chroma, 0, x],
  ][sector];
  return `#${[r, g, b].map((c) => Math.round((c + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** Shortest distance between two hues on the color wheel, in degrees. */
export function hueDistance(a: string, b: string): number {
  const first = toHsl(a);
  const second = toHsl(b);
  if (!first || !second) return 0;
  const gap = Math.abs(first.hue - second.hue) % 360;
  return Math.min(gap, 360 - gap);
}
