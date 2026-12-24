import fs from "fs";
import path from "path";
import { parse } from "yaml";
import type { CatalogSources } from "./catalog";
import type { FrontlineAddOnCatalog } from "./frontlineAddOns";
import type { CatalogManifest, Plan, Category, Family, Tier } from "./types";

export type { CatalogManifest, CatalogPricingMeta } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const PLANS_DIR = path.join(DATA_DIR, "plans");
const CATALOG_MANIFEST_PATH = path.join(DATA_DIR, "catalog-manifest.yaml");
const FRONTLINE_ADD_ONS_PATH = path.join(DATA_DIR, "frontline-add-ons.yaml");

export function loadCatalogManifest(): CatalogManifest {
  const content = fs.readFileSync(CATALOG_MANIFEST_PATH, "utf-8");
  return parse(content) as CatalogManifest;
}

export function loadFrontlineAddOnCatalog(): FrontlineAddOnCatalog {
  const content = fs.readFileSync(FRONTLINE_ADD_ONS_PATH, "utf-8");
  return parse(content) as FrontlineAddOnCatalog;
}

/** Long locale date for ISO `YYYY-MM-DD` interpreted as UTC midnight (reproducible across builds). */
export function formatCatalogLastUpdated(isoDate: string, locale = "en-US"): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function loadAllPlans(): Plan[] {
  const files = fs.readdirSync(PLANS_DIR).filter((f) => f.endsWith(".yaml"));
  return files.map((file) => {
    const content = fs.readFileSync(path.join(PLANS_DIR, file), "utf-8");
    return parse(content) as Plan;
  });
}

export function loadPlan(id: string): Plan | undefined {
  return loadAllPlans().find((p) => p.id === id);
}

export function loadCategories(): Category[] {
  const content = fs.readFileSync(path.join(DATA_DIR, "categories.yaml"), "utf-8");
  return parse(content) as Category[];
}

export function loadFamilies(): Family[] {
  const content = fs.readFileSync(path.join(DATA_DIR, "families.yaml"), "utf-8");
  return parse(content) as Family[];
}

export function loadTiers(): Tier[] {
  const content = fs.readFileSync(path.join(DATA_DIR, "tiers.yaml"), "utf-8");
  return parse(content) as Tier[];
}

/** Raw YAML for every catalog file, for `parseCatalog` in Node (tests, scripts). */
export function loadCatalogSources(): CatalogSources {
  const read = (file: string) => fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
  const planFiles = fs.readdirSync(PLANS_DIR).filter((f) => f.endsWith(".yaml"));
  return {
    manifest: read("catalog-manifest.yaml"),
    categories: read("categories.yaml"),
    families: read("families.yaml"),
    tiers: read("tiers.yaml"),
    featureImpacts: read("feature-impacts.yaml"),
    transitionAdvisories: read("transition-advisories.yaml"),
    plans: Object.fromEntries(planFiles.map((f) => [f, read(path.join("plans", f))])),
  };
}
