import type { CatalogSources } from "../lib/catalog";
import categories from "../data/categories.yaml";
import manifest from "../data/catalog-manifest.yaml";
import families from "../data/families.yaml";
import featureImpacts from "../data/feature-impacts.yaml";
import tiers from "../data/tiers.yaml";
import transitionAdvisories from "../data/transition-advisories.yaml";
import businessBasic from "../data/plans/business-basic.yaml";
import businessPremium from "../data/plans/business-premium.yaml";
import businessStandard from "../data/plans/business-standard.yaml";
import e1 from "../data/plans/e1.yaml";
import e3 from "../data/plans/e3.yaml";
import e5 from "../data/plans/e5.yaml";
import f1 from "../data/plans/f1.yaml";
import f3 from "../data/plans/f3.yaml";

/**
 * Catalog YAML bundled into the Worker as text (see the Text rule in
 * wrangler.jsonc). When you add a plan file under data/plans/, import it here
 * too; __tests__/worker/catalogSources.test.ts fails until you do.
 */
export const CATALOG_SOURCES: CatalogSources = {
  manifest,
  categories,
  families,
  tiers,
  featureImpacts,
  transitionAdvisories,
  plans: {
    "business-basic.yaml": businessBasic,
    "business-premium.yaml": businessPremium,
    "business-standard.yaml": businessStandard,
    "e1.yaml": e1,
    "e3.yaml": e3,
    "e5.yaml": e5,
    "f1.yaml": f1,
    "f3.yaml": f3,
  },
};
