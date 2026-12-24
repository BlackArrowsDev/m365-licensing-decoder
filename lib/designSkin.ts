import { MIN_TEXT_CONTRAST, contrastRatio } from "./colorContrast";
import type { DesignMd, DesignTypeStyle } from "./designMd";
import { pickLineColors } from "./designLineColors";
import { MODULE_KEYS, inkFor, pickModuleColors, visibleFill } from "./designModuleColors";
import { findComponent, type ResolvedComponent } from "./designRefs";

/**
 * Component tokens: how the header, cards, buttons and marks look.
 * `shape` holds sizes and type that apply in both color modes; `colors` holds
 * the component colors for the design's own mode.
 */
export interface Skin {
  shape: Record<string, string>;
  colors: Record<string, string>;
}

/** Component names in DESIGN.md files, most specific first. */
export const COMPONENTS = {
  header: ["top-nav", "nav-bar", "navigation", "header", "nav"],
  card: ["feature-card", "card-feature", "product-card", "pricing-card", "pricing-tier-card", "card"],
  button: ["button-primary", "button-cta", "cta-button", "button"],
  hero: ["hero-band", "hero"],
};

const SAFE_COLOR = /^(#[0-9a-f]{3,8}|(rgba?|hsla?|oklch|oklab)\([^;{}()]*\))$/i;
const SAFE_LENGTHS = /^(\d+(\.\d+)?(px|rem|em)|0)( (\d+(\.\d+)?(px|rem|em)|0)){0,3}$/;
const SAFE_SHADOW = /^[a-z0-9#.,()%\s-]+$/i;
const MAX_CARD_PADDING_PX = 40;
const MAX_HERO_TITLE_PX = 64;
/** A radius this large on a button means pill-shaped. */
const PILL_RADIUS_PX = 32;
const DEFAULT_BUTTON_HEIGHT = "2.5rem";
const MIN_TRACKING_EM = -0.04;
const MAX_TRACKING_EM = 0.12;
const HOVER_KEYS = ["primary-hover", "primary-active", "primary-deep", "primary-press"];
/** Typography styles that describe headlines, most likely first. */
export const DISPLAY_STYLES = ["display-lg", "display-xl", "display", "heading-lg", "display-md", "heading-md"];

/** Maps DESIGN.md components onto the app's component tokens. */
export function buildSkin(design: DesignMd, palette: Record<string, string>): Skin {
  const page = palette["--page"] ?? "#ffffff";
  const display = DISPLAY_STYLES.map((s) => design.typography[s]).find(Boolean);
  const button = findComponent(design, COMPONENTS.button);
  const card = findComponent(design, COMPONENTS.card);
  return {
    shape: {
      ...typeTokens("display", display),
      ...heroTitleSize(display),
      ...buttonShape(design, button),
      ...cardShape(design, card),
      ...markShape(design, button),
      ...length("--grid-gap", design.spacing.lg),
    },
    colors: {
      ...headerColors(design, palette),
      ...cardColors(card, palette),
      ...buttonColors(design, button, page),
      ...heroColors(design, page),
      ...moduleColors(design, page),
      ...lineColors(design, page),
    },
  };
}

function typeTokens(prefix: string, style: DesignTypeStyle | undefined): Record<string, string> {
  if (!style) return {};
  const weight = String(style.fontWeight ?? "");
  const tracking = emTracking(style);
  const transform = String(style.textTransform ?? "");
  return {
    ...(/^\d{3}$/.test(weight) ? { [`--${prefix}-weight`]: weight } : {}),
    ...(tracking ? { [`--${prefix}-tracking`]: tracking } : {}),
    ...(/^(uppercase|lowercase|capitalize|none)$/.test(transform) ? { [`--${prefix}-transform`]: transform } : {}),
  };
}

/**
 * Letter spacing in em, so it scales with the text it lands on. A design's
 * -4px on 69px headlines would crush a 24px title; capped for legibility.
 */
function emTracking(style: DesignTypeStyle): string | undefined {
  const raw = String(style.letterSpacing ?? "").trim();
  const value = parseFloat(raw);
  if (!Number.isFinite(value)) return undefined;
  const size = parseFloat(String(style.fontSize ?? ""));
  let em: number | undefined;
  if (raw.endsWith("em")) em = value;
  else if (value === 0) em = 0;
  else if (raw.endsWith("px") && size > 0) em = value / size;
  if (em === undefined) return undefined;
  const capped = Math.min(Math.max(em, MIN_TRACKING_EM), MAX_TRACKING_EM);
  return `${Number(capped.toFixed(3))}em`;
}

function heroTitleSize(display: DesignTypeStyle | undefined): Record<string, string> {
  const px = parseFloat(String(display?.fontSize ?? ""));
  if (!Number.isFinite(px) || px <= 0) return {};
  return { "--hero-title-size": `clamp(1.875rem, 4.5vw, ${Math.min(Math.round(px), MAX_HERO_TITLE_PX)}px)` };
}

function buttonShape(design: DesignMd, button: ResolvedComponent | undefined): Record<string, string> {
  const radius = button?.radius ?? design.rounded.md;
  return {
    ...length("--button-radius", radius),
    ...length("--button-padding", button?.padding),
    ...buttonHeight(button),
    ...typeTokens("button", button?.typography),
    "--button-font": "var(--brand-font-sans)",
  };
}

/** Buttons need a height when the design only pads them sideways ("0px 12px"). */
function buttonHeight(button: ResolvedComponent | undefined): Record<string, string> {
  if (button?.height) return length("--button-min-height", button.height);
  const vertical = parseFloat(button?.padding?.split(" ")[0] ?? "");
  return vertical === 0 ? { "--button-min-height": DEFAULT_BUTTON_HEIGHT } : {};
}

function cardShape(design: DesignMd, card: ResolvedComponent | undefined): Record<string, string> {
  const padding = card?.padding?.split(" ")[0];
  const isTidyPadding = padding !== undefined && parseFloat(padding) <= MAX_CARD_PADDING_PX;
  return {
    ...length("--card-radius", card?.radius ?? design.rounded.lg),
    ...(isTidyPadding ? length("--card-padding", padding) : {}),
    ...(isTidyPadding ? length("--card-band-inset", padding) : {}),
    ...(card?.shadow && SAFE_SHADOW.test(card.shadow) ? { "--card-shadow": card.shadow } : {}),
  };
}

/** Identity marks follow the design's corner style; pill-shaped brands keep circles. */
function markShape(design: DesignMd, button: ResolvedComponent | undefined): Record<string, string> {
  if (parseFloat(button?.radius ?? "") >= PILL_RADIUS_PX) return {};
  return length("--mark-radius", design.rounded.md ?? design.rounded.sm);
}

function headerColors(design: DesignMd, palette: Record<string, string>): Record<string, string> {
  const header = findComponent(design, COMPONENTS.header);
  const background = color(header?.background) ?? palette["--page"];
  const text = readable(color(header?.text), background) ?? palette["--foreground"];
  if (!background || !text) return {};
  return {
    "--header-bg": background,
    "--header-fg": text,
    "--header-muted": readable(palette["--muted-foreground"], background) ?? text,
    "--header-border": palette["--border"] ?? "transparent",
  };
}

function cardColors(card: ResolvedComponent | undefined, palette: Record<string, string>): Record<string, string> {
  const background = color(card?.background) ?? palette["--surface"];
  const text = readable(color(card?.text), background) ?? palette["--foreground"];
  return {
    ...(background ? { "--card-bg": background, "--card-band-bg": background } : {}),
    ...(text ? { "--card-band-fg": text } : {}),
    ...(color(card?.borderColor) ? { "--card-border": card!.borderColor! } : {}),
  };
}

function buttonColors(design: DesignMd, button: ResolvedComponent | undefined, page: string): Record<string, string> {
  const declared = color(button?.background) ?? color(design.colors.primary);
  if (!declared) return {};
  const background = visibleFill(declared, page, design.colors.ink);
  const hover = HOVER_KEYS.map((k) => color(design.colors[k])).find(Boolean);
  const ink = inkFor(background, color(button?.text) ?? design.colors["on-primary"]);
  return {
    "--button-primary-bg": background,
    "--button-primary-fg": ink,
    "--button-primary-hover": hover ?? `color-mix(in srgb, ${background} 88%, black)`,
    "--brand-fill": background,
    "--brand-fill-ink": ink,
  };
}

/** A hero band only stands out when its background differs from the page. */
function heroColors(design: DesignMd, page: string): Record<string, string> {
  const hero = findComponent(design, COMPONENTS.hero);
  const background = color(hero?.background);
  if (!background || background.toLowerCase() === page.toLowerCase()) return {};
  const text = readable(color(hero?.text), background) ?? inkFor(background);
  return {
    "--hero-bg": background,
    "--hero-fg": text,
    "--hero-muted": text,
    "--hero-padding": "clamp(1.5rem, 4vw, 3.5rem)",
  };
}

function moduleColors(design: DesignMd, page: string): Record<string, string> {
  const picked = pickModuleColors(design.colors, page);
  return Object.fromEntries(
    MODULE_KEYS.flatMap((key) => [
      [`--module-${key}`, picked[key].fill],
      [`--module-${key}-hover`, `color-mix(in srgb, ${picked[key].fill} 88%, black)`],
      [`--module-${key}-ink`, picked[key].ink],
    ]),
  );
}

/** Category colors (table row bars and letter badges) in the design's palette. */
function lineColors(design: DesignMd, page: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(pickLineColors(design.colors, page)).flatMap(([line, { fill, ink }]) => [
      [`--line-${line}`, fill],
      [`--line-${line}-ink`, ink],
    ]),
  );
}

function color(value: string | undefined): string | undefined {
  return value && SAFE_COLOR.test(value) ? value : undefined;
}

function readable(text: string | undefined, background: string | undefined): string | undefined {
  if (!text || !background) return undefined;
  const ratio = contrastRatio(text, background);
  return ratio === null || ratio >= MIN_TEXT_CONTRAST ? text : undefined;
}

function length(token: string, value: string | undefined): Record<string, string> {
  return value && SAFE_LENGTHS.test(value) ? { [token]: value } : {};
}
