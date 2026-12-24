export const APP_DISPLAY_NAME = "Microsoft Licensing Decoder";

/** Bump when replacing files under public/brand/ so browsers pick up new art. */
export const BRAND_ASSETS_VERSION = "4";

function brandAsset(path: string): string {
  return `${path}?v=${BRAND_ASSETS_VERSION}`;
}

/** Short mark shown in the collapsed sidebar logo plate. */
export const APP_LOGO_MARK = "LD";

/** Label shown in the expanded sidebar logo plate. */
export const APP_LOGO_LABEL = "Licensing Decoder";

/** Sidebar nav icons (black-backed 16:10 art). */
export const SIDEBAR_COMPARE_ICON_SRC = brandAsset("/brand/sidebar-compare.png");
export const SIDEBAR_ADVISE_ICON_SRC = brandAsset("/brand/sidebar-advise.png");
export const SIDEBAR_VISUALIZE_ICON_SRC = brandAsset(
  "/brand/sidebar-visualize.png",
);

/** Landing module card artwork. */
export const MODULE_CARD_COMPARE_SRC = brandAsset(
  "/brand/modules/card-compare.png",
);
export const MODULE_CARD_ADVISE_SRC = brandAsset(
  "/brand/modules/card-advise.png",
);
/** Coming-soon Visualize art (neutral). */
export const MODULE_CARD_VISUALIZE_SRC = brandAsset(
  "/brand/modules/card-visualize.png",
);
/** Live Visualize art — use when the module ships. */
export const MODULE_CARD_VISUALIZE_LIVE_SRC = brandAsset(
  "/brand/modules/card-visualize-orange.png",
);
