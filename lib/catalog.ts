import { parse } from "yaml";
import type {
  CatalogManifest,
  Category,
  Family,
  ImpactSeverity,
  ImpactType,
  Plan,
  Tier,
} from "./types";

/** Impact copy for one direction of change on a feature (see data/feature-impacts.yaml). */
export interface FeatureImpactEntry {
  severity: ImpactSeverity;
  impactType: ImpactType;
  userFacingNote?: string;
  adminFacingNote?: string;
  complianceFacingNote?: string;
}

export interface FeatureImpacts {
  "when-lost"?: FeatureImpactEntry;
  "when-downgraded"?: FeatureImpactEntry;
}

export interface TransitionCallout {
  severity: string;
  heading: string;
  body: string;
  bullets?: string[];
}

/** Per-pair guidance from data/transition-advisories.yaml. */
export interface TransitionAdvisory {
  from: string;
  to: string;
  goodFor?: string;
  callouts?: TransitionCallout[];
}

/**
 * Pair-specific impact override from `breakingRowCues` in
 * data/transition-advisories.yaml. Fields that are set replace the generic
 * feature-impact note for that plan pair and diff status.
 */
export interface BreakingRowCue {
  from: string;
  to: string;
  featureId: string;
  status: string;
  rowNote?: string;
  severity?: ImpactSeverity;
  impactType?: ImpactType;
  userFacingNote?: string;
  adminFacingNote?: string;
  complianceFacingNote?: string;
  regression?: boolean;
}

/** Everything under data/ that the API and MCP server answer from. */
export interface Catalog {
  manifest: CatalogManifest;
  plans: Plan[];
  categories: Category[];
  families: Family[];
  tiers: Tier[];
  featureImpacts: Record<string, FeatureImpacts>;
  transitions: TransitionAdvisory[];
  /** Merged on top of featureImpacts for one plan pair and diff status. */
  breakingRowCues: BreakingRowCue[];
}

/** Raw YAML text for each catalog file. Plans are keyed by file name. */
export interface CatalogSources {
  manifest: string;
  categories: string;
  families: string;
  tiers: string;
  featureImpacts: string;
  transitionAdvisories: string;
  plans: Record<string, string>;
}

/**
 * Parses catalog YAML from any source (filesystem in Node, bundled text in a
 * Worker) so both runtimes answer from identical data.
 */
export function parseCatalog(sources: CatalogSources): Catalog {
  const impacts = parse(sources.featureImpacts) as {
    features?: Record<string, FeatureImpacts>;
  };
  const advisories = parse(sources.transitionAdvisories) as {
    transitions?: TransitionAdvisory[];
    breakingRowCues?: BreakingRowCue[];
  };
  const plans = Object.keys(sources.plans)
    .sort()
    .map((file) => parse(sources.plans[file]) as Plan);

  return {
    manifest: parse(sources.manifest) as CatalogManifest,
    plans,
    categories: parse(sources.categories) as Category[],
    families: parse(sources.families) as Family[],
    tiers: parse(sources.tiers) as Tier[],
    featureImpacts: impacts.features ?? {},
    transitions: advisories.transitions ?? [],
    breakingRowCues: advisories.breakingRowCues ?? [],
  };
}
