/**
 * Delay before a collapsed sidebar expands on hover.
 * Matches Cursor's hover-to-open delay (menu and sidebar hovers use 100ms).
 */
export const SIDEBAR_HOVER_EXPAND_DELAY_MS = 100;

/**
 * Width animation for open and close.
 * Matches the Cursor agents sidebar: `transition-property: width`,
 * `--cursor-duration-normal` (150ms), `ease-out`.
 */
export const SIDEBAR_WIDTH_TRANSITION_MS = 150;

export const SIDEBAR_TRANSITION_EASING = "ease-out";

/** Close uses the same width timing. Hover-expand stays suppressed until it finishes. */
export const SIDEBAR_COLLAPSE_TRANSITION_MS = SIDEBAR_WIDTH_TRANSITION_MS;

/** Trailing letters dissolve in the last moments so the clip does not pop them off. */
export const SIDEBAR_COLLAPSE_SOFT_CLOSE_MS = 20;

/**
 * How far a module name dissolves before the pill edge cuts it.
 * Short enough that a closed circle's letter stays solid.
 */
export const SIDEBAR_MODULE_MARK_EDGE_FADE_PX = 12;

export function sidebarMotionTransition(property: string): string {
  return `${property} var(--sidebar-motion-duration) var(--sidebar-motion-easing)`;
}

/** Collapsed icon rail width in rem (Tailwind `w-16`). */
export const SIDEBAR_COLLAPSED_WIDTH_REM = 4;

/** Expanded sidebar width in rem (Tailwind `w-64`). */
export const SIDEBAR_EXPANDED_WIDTH_REM = 16;

/**
 * Left-anchored logo slot widths (px at default 40px logo height).
 * Slot clips the morph so recenter/jump cannot widen the rail — reusable for a
 * future mobile top bar or drawer header that mounts the same `AppLogo`.
 */
export const SIDEBAR_LOGO_SLOT_COLLAPSED_PX = 40;
export const SIDEBAR_LOGO_SLOT_EXPANDED_PX = 160;

export const SIDEBAR_ASIDE_TRANSITION_CLASS = "sidebar-width-transition";
export const SIDEBAR_MAIN_TRANSITION_CLASS = "sidebar-main-transition";
export const SIDEBAR_SKIP_LINK_TRANSITION_CLASS = "sidebar-skip-link-transition";
export const SIDEBAR_LABELS_VISIBLE_CLASS = "sidebar-labels-visible";
export const SIDEBAR_LABELS_HIDDEN_CLASS = "sidebar-labels-hidden";

export function skipLinkLeftClass(collapsed: boolean): string {
  return collapsed ? "left-[calc(4rem+1rem)]" : "left-[calc(16rem+1rem)]";
}

export function isSidebarVisuallyExpanded(collapsed: boolean): boolean {
  return !collapsed;
}

export function sidebarLogoSlotWidthPx(expanded: boolean): number {
  return expanded
    ? SIDEBAR_LOGO_SLOT_EXPANDED_PX
    : SIDEBAR_LOGO_SLOT_COLLAPSED_PX;
}

/** Collapsed module mark matches the logo slot: a 40px circle. */
export const SIDEBAR_MODULE_MARK_COLLAPSED_PX = 40;

/**
 * Shared expanded pill. Wide enough for "Visualize" at 24px in the display font,
 * short enough that the soon tile still fits the rail.
 */
export const SIDEBAR_MODULE_MARK_EXPANDED_PX = 140;
