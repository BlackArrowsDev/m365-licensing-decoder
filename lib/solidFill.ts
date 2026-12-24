/**
 * Solid fill treatment: full-strength background, dark foreground ink.
 *
 * Sourced from the CalloutCard risk-tab tongues. Inclusion badges, savings
 * chips, and impact pills use these tokens so "solid" means one thing.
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

export const INCLUSION_FILL = {
  included: SOLID_FILL.success,
  partial: SOLID_FILL.warning,
  addon: SOLID_FILL.info,
  notIncluded: SOLID_FILL.notIncluded,
} as const;

/** Mix ratio that keeps Not Included receding while staying opaque and AA. */
export const MUTED_PILL_MIX_PERCENT = 20;

// Complete utility string so the Tailwind scanner emits the muted fill.
const MUTED_TILE_CLASS =
  "border border-[color-mix(in_srgb,var(--semantic-neutral)_20%,var(--surface))] bg-[color-mix(in_srgb,var(--semantic-neutral)_20%,var(--surface))] text-muted-foreground";

const DANGER_TILE = "border border-danger bg-danger text-ink-on-danger";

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
