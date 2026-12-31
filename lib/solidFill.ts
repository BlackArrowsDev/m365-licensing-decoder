/**
 * Solid fill treatment: full-strength background, readable foreground ink.
 *
 * The CalloutCard severity label, inclusion badges, savings
 * chips, and impact pills use these tokens so "solid" means one thing.
 * Included / Partial / Risk labels and impact tags follow the theme fill.
 */

export const SOLID_FILL_LABEL = {
  success: "var(--ink-on-success)",
  warning: "var(--ink-on-warning)",
  danger: "var(--ink-on-danger)",
} as const;

export const SOLID_FILL_FOREGROUND = {
  ...SOLID_FILL_LABEL,
  info: "var(--line-blue-ink)",
  muted: "var(--muted-foreground)",
} as const;

export const SOLID_FILL = {
  success: "var(--semantic-success)",
  warning: "var(--semantic-warning)",
  calloutWarning: "var(--semantic-warning)",
  danger: "var(--semantic-danger)",
  info: "var(--line-blue)",
  critical: "var(--semantic-danger)",
  purple: "var(--semantic-neutral)",
  advise: "var(--line-purple)",
  notIncluded: "var(--semantic-neutral)",
} as const;

/** Border mix that keeps Partial visible without tinting the text fill. */
export const PARTIAL_BORDER_MIX_PERCENT = 40;

export const INCLUSION_FILL = {
  included: "var(--brand-fill)",
  partial: "var(--surface)",
  addon: SOLID_FILL.info,
  notIncluded: SOLID_FILL.notIncluded,
} as const;

export const PARTIAL_BORDER =
  `color-mix(in srgb, var(--foreground) ${PARTIAL_BORDER_MIX_PERCENT}%, var(--border))`;

/** Mix ratio that keeps Not Included receding while staying opaque and AA. */
export const MUTED_PILL_MIX_PERCENT = 20;

// Complete utility string so the Tailwind scanner emits the muted fill.
const MUTED_TILE_CLASS =
  "border border-[color-mix(in_srgb,var(--semantic-neutral)_20%,var(--surface))] bg-[color-mix(in_srgb,var(--semantic-neutral)_20%,var(--surface))] text-muted-foreground";

const INCLUDED_TILE_CLASS =
  "border border-[var(--brand-fill)] bg-[var(--brand-fill)] text-[color:var(--brand-fill-ink)]";

const PARTIAL_TILE_CLASS =
  "border border-[color-mix(in_srgb,var(--foreground)_40%,var(--border))] bg-surface text-foreground";

const QUIET_TILE_CLASS = "border border-border bg-surface text-foreground";

const DANGER_TILE = "border border-danger bg-danger text-ink-on-danger";

export const THEME_PILL = {
  included: INCLUDED_TILE_CLASS,
  partial: PARTIAL_TILE_CLASS,
  quiet: QUIET_TILE_CLASS,
} as const;

export const CALLOUT_SEVERITY = {
  low: { border: "var(--border)", label: THEME_PILL.quiet },
  warning: { border: PARTIAL_BORDER, label: THEME_PILL.partial },
  high: { border: "var(--brand-fill)", label: THEME_PILL.included },
} as const;

export const SOLID_PILL = {
  success: "border border-success bg-success text-ink-on-success",
  warning: "border border-warning bg-warning text-ink-on-warning",
  danger: DANGER_TILE,
  info: "border border-line-blue bg-line-blue text-line-blue-ink",
  muted: MUTED_TILE_CLASS,
  critical: DANGER_TILE,
  accent: MUTED_TILE_CLASS,
  purple: MUTED_TILE_CLASS,
  advise: "border border-line-purple bg-line-purple text-line-purple-ink",
} as const;

/** Impact severity, kind, and regression tags follow the theme fills. */
export const IMPACT_PILL = {
  critical: THEME_PILL.included,
  high: THEME_PILL.partial,
  medium: THEME_PILL.quiet,
  low: SOLID_PILL.muted,
  breaking: THEME_PILL.included,
  downgrade: THEME_PILL.partial,
  regression: THEME_PILL.partial,
} as const;
