export const APP_DISPLAY_NAME = "Microsoft Licensing Decoder";

/** Bump when replacing files under public/brand/ so browsers pick up new art. */
export const BRAND_ASSETS_VERSION = "4";

function brandAsset(path: string): string {
  return `${path}?v=${BRAND_ASSETS_VERSION}`;
}

/** Wordmark at the left of the top nav. */
export const APP_LOGO_LABEL = "Licensing Decoder";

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
