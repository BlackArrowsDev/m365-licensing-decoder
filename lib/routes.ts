/** Default plan pair when opening Compare. */
export const DEFAULT_MIGRATION_FROM_ID = "business-basic" as const;
export const DEFAULT_MIGRATION_TO_ID = "e3" as const;

export const DEFAULT_MIGRATION_PATH =
  `/migrate/${DEFAULT_MIGRATION_FROM_ID}/${DEFAULT_MIGRATION_TO_ID}` as const;

/** App navigation targets (sidebar + landing). */
export const HOME_HREF = "/" as const;
export const COMPARE_HREF = "/compare" as const;
export const ADVISE_HREF = "/advise" as const;
export const VISUALIZE_HREF = "/visualize" as const;

/** Former slug before the Visualize module rename (commit 506db08). */
export const LEGACY_PLAN_VISUALIZER_HREF = "/plan-visualizer" as const;

/** Edge redirects for static hosting (`public/_redirects`, applied by Workers static assets). */
export const STATIC_LEGACY_REDIRECTS = [
  { from: LEGACY_PLAN_VISUALIZER_HREF, to: VISUALIZE_HREF, status: 308 },
] as const;
