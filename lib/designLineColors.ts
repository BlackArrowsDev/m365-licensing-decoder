import { contrastRatio } from "./colorContrast";
import { hslToHex, hueDistance, toHsl } from "./colorHue";
import { candidateFills, inkFor, visibleFill, type ModuleColor } from "./designModuleColors";
import type { LineName } from "./lineIdentity";

/**
 * Category lines in the order they are most used, so the most visible
 * categories get the design's own colors first.
 */
export const THEMED_LINES: LineName[] = ["blue", "yellow", "lime", "brown", "purple", "turquoise"];

/** Category colors must stay clearly apart from each other. */
const MIN_LINE_HUE_GAP = 30;
const HUE_STEPS = 24;
const SATURATION_RANGE = [0.45, 0.75] as const;
const LIGHTNESS_RANGE = [0.4, 0.55] as const;
const FALLBACK_SEED = "#3b6fd6";
/** Danger red, warning amber and success green: categories must not look like status. */
const STATUS_HUES = ["#ff0000", "#f5a623", "#21c55e"];
const MIN_STATUS_HUE_GAP = 24;

/**
 * Category line colors for a design: its own distinct brand hues first, then
 * hues spread around the wheel at the primary's saturation and lightness, so
 * the extra colors still feel like the brand. Status lines (red, green,
 * orange, gray, slate) are not themed.
 */
export function pickLineColors(colors: Record<string, string>, page: string): Record<string, ModuleColor> {
  const primary = visibleFill(colors.primary, page, colors.ink);
  const chosen: string[] = [];
  for (const value of [primary, ...candidateFills(colors, page)]) {
    if (chosen.length === THEMED_LINES.length) break;
    const isBrandPrimary = value === primary;
    if (!isUsable(value, page) || !isDistinct(value, chosen)) continue;
    if (isBrandPrimary || !looksLikeStatus(value)) chosen.push(value);
  }
  const candidates = wheelAround(chosen[0] ?? FALLBACK_SEED).filter((value) => !looksLikeStatus(value));
  while (chosen.length < THEMED_LINES.length) chosen.push(farthestHue(candidates, chosen));
  return Object.fromEntries(THEMED_LINES.map((line, i) => [line, { fill: chosen[i], ink: inkFor(chosen[i]) }]));
}

function isUsable(value: string, page: string): boolean {
  const hsl = toHsl(value);
  return Boolean(hsl && hsl.saturation >= SATURATION_RANGE[0] / 2 && (contrastRatio(value, page) ?? 0) > 1);
}

function looksLikeStatus(value: string): boolean {
  return STATUS_HUES.some((status) => hueDistance(status, value) < MIN_STATUS_HUE_GAP);
}

function isDistinct(value: string, chosen: string[]): boolean {
  return chosen.every((c) => hueDistance(c, value) >= MIN_LINE_HUE_GAP);
}

/** Hues around the wheel at the seed's (clamped) saturation and lightness. */
function wheelAround(seed: string): string[] {
  const base = toHsl(seed) ?? toHsl(FALLBACK_SEED)!;
  const saturation = clamp(base.saturation, SATURATION_RANGE);
  const lightness = clamp(base.lightness, LIGHTNESS_RANGE);
  return Array.from({ length: HUE_STEPS }, (_, k) =>
    hslToHex({ hue: (base.hue + (k * 360) / HUE_STEPS) % 360, saturation, lightness }),
  );
}

/** The candidate whose hue is farthest from every color already chosen. */
function farthestHue(candidates: string[], chosen: string[]): string {
  const gap = (value: string) => Math.min(360, ...chosen.map((c) => hueDistance(c, value)));
  return candidates.reduce((best, value) => (gap(value) > gap(best) ? value : best));
}

function clamp(value: number, [min, max]: readonly [number, number]): number {
  return Math.min(Math.max(value, min), max);
}
