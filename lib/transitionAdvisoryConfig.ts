import fs from "fs";
import path from "path";
import { parse } from "yaml";
import type { RiskLevel } from "./migrationPresentation";
import type { DiffStatus, FeatureDiff, ImpactSeverity, ImpactType } from "./types";

export type ResearchCalloutSeverity = "critical" | "warning" | "info";

export interface ResearchCallout {
  severity: ResearchCalloutSeverity;
  heading: string;
  body: string;
  bullets?: string[];
}

const DATA_FILE = path.join(process.cwd(), "data", "transition-advisories.yaml");
const FEATURE_IMPACTS_FILE = path.join(process.cwd(), "data", "feature-impacts.yaml");

const SEVERITIES: ResearchCalloutSeverity[] = ["critical", "warning", "info"];
const RISK_LEVELS: RiskLevel[] = ["low", "medium", "high"];

const DIFF_STATUSES: DiffStatus[] = [
  "gained",
  "lost",
  "upgraded",
  "downgraded",
  "changed",
  "unchanged",
];

interface YamlCallout {
  severity: string;
  heading: string;
  body: string;
  bullets?: string[];
}

interface YamlTransition {
  from: string;
  to: string;
  /** Why someone would make this move. Required for every curated pair. */
  goodFor: string;
  callouts: YamlCallout[];
}

interface YamlE3Rule {
  toPlanId: string;
  excludeFromPlanIds: string[];
  skipIfCalloutBodyContains: string;
  callout: YamlCallout;
}

interface YamlRiskOverlay {
  from: string;
  to: string;
  minScore?: number;
  forceLevel?: string;
  elevateLowToLevel?: string;
  /**
   * Curated risk-banner copy. Replaces the V1 heuristic message entirely
   * (field name is historical; it is not prepended).
   */
  messagePrefix?: string;
}

interface YamlBreakingCue {
  from: string;
  to: string;
  featureId: string;
  status: string;
  rowNote: string;
  /** Which audience is directly affected. Optional — falls back to null in RowCue. */
  impactType?: string;
  /** Severity of the impact. Optional — falls back to null in RowCue. */
  severity?: string;
  /** Plain-language impact description for end users. */
  userFacingNote?: string;
  /** Plain-language impact description for IT administrators. */
  adminFacingNote?: string;
  /** Plain-language impact description for compliance / legal stakeholders. */
  complianceFacingNote?: string;
  /**
   * True when this transition is counterintuitive — i.e. the destination plan is
   * nominally "higher" yet this capability is lost or degraded (e.g. Business Premium → E3).
   */
  regression?: boolean;
}

/**
 * Structured row-level impact data derived from a `breakingRowCues` YAML entry.
 * Passed from server → client as the value type of the `rowCueByFeatureAndStatus` lookup.
 */
export interface RowCue {
  /** Short summary for inline display (the original `rowNote` field). */
  rowNote: string;
  impactType: ImpactType | null;
  severity: ImpactSeverity | null;
  userFacingNote: string | null;
  adminFacingNote: string | null;
  complianceFacingNote: string | null;
  /** True when the destination plan is nominally higher yet this capability regresses. */
  isRegression: boolean;
}

interface YamlLicensingDiffSemantic {
  from: string;
  to: string;
  featureId: string;
  status: string;
}

interface TransitionAdvisoriesYamlFile {
  version: number;
  e3DefenderLandingRule?: YamlE3Rule;
  transitions: YamlTransition[];
  riskOverlays: YamlRiskOverlay[];
  breakingRowCues: YamlBreakingCue[];
  licensingDiffSemantics?: YamlLicensingDiffSemantic[];
}

export interface ParsedTransitionAdvisories {
  calloutsByPair: Map<string, ResearchCallout[]>;
  goodForByPair: Map<string, string>;
  e3DefenderLandingRule: YamlE3Rule | null;
  riskOverlays: YamlRiskOverlay[];
  breakingRowCues: YamlBreakingCue[];
  licensingDiffSemantics: YamlLicensingDiffSemantic[];
}

// ── Feature-impacts YAML types ────────────────────────────────────────────

interface FeatureImpactEntry {
  severity?: string;
  impactType?: string;
  userFacingNote?: string;
  adminFacingNote?: string;
  complianceFacingNote?: string;
}

interface FeatureImpactRecord {
  "when-lost"?: FeatureImpactEntry;
  "when-downgraded"?: FeatureImpactEntry;
}

interface FeatureImpactsYaml {
  version: number;
  features: Record<string, FeatureImpactRecord>;
}

// ── Caches ────────────────────────────────────────────────────────────────

/** Production/test: parse once per worker. Tests reset via {@link resetTransitionAdvisoryCacheForTests}. */
let advisoryCache: ParsedTransitionAdvisories | null = null;
let featureImpactsCache: FeatureImpactsYaml | null = null;

function pairKey(from: string, to: string): string {
  return `${from}|${to}`;
}

function normalizeCallout(c: YamlCallout): ResearchCallout {
  const severity = c.severity as ResearchCalloutSeverity;
  return {
    severity,
    heading: c.heading,
    body: c.body,
    bullets: c.bullets?.length ? c.bullets : undefined,
  };
}

function parseFile(): ParsedTransitionAdvisories {
  const raw = parse(fs.readFileSync(DATA_FILE, "utf-8")) as TransitionAdvisoriesYamlFile;
  const calloutsByPair = new Map<string, ResearchCallout[]>();
  const goodForByPair = new Map<string, string>();

  for (const t of raw.transitions ?? []) {
    const k = pairKey(t.from, t.to);
    const existing = calloutsByPair.get(k) ?? [];
    calloutsByPair.set(k, [
      ...existing,
      ...(t.callouts ?? []).map(normalizeCallout),
    ]);
    const goodFor = t.goodFor?.trim();
    if (goodFor) {
      goodForByPair.set(k, goodFor);
    }
  }

  return {
    calloutsByPair,
    goodForByPair,
    e3DefenderLandingRule: raw.e3DefenderLandingRule ?? null,
    riskOverlays: raw.riskOverlays ?? [],
    breakingRowCues: raw.breakingRowCues ?? [],
    licensingDiffSemantics: raw.licensingDiffSemantics ?? [],
  };
}

/**
 * Apply `licensingDiffSemantics` from transition advisories so high-impact plan
 * boundaries (e.g. Business Premium → E3) match research-backed status, not
 * only limit arithmetic.
 */
export function applyLicensingDiffAdjustments(
  fromPlanId: string,
  toPlanId: string,
  features: FeatureDiff[],
): FeatureDiff[] {
  const { licensingDiffSemantics } = getParsedTransitionAdvisories();
  if (!licensingDiffSemantics.length) return features;

  const overrides = new Map<string, DiffStatus>();
  for (const s of licensingDiffSemantics) {
    if (s.from === fromPlanId && s.to === toPlanId) {
      overrides.set(s.featureId, s.status as DiffStatus);
    }
  }
  if (!overrides.size) return features;

  return features.map((fd) => {
    const next = overrides.get(fd.feature.id);
    if (!next) return fd;
    return { ...fd, status: next };
  });
}

/**
 * Parses `data/transition-advisories.yaml`.
 * In **development**, re-reads the file on every call so edits (e.g. `licensingDiffSemantics`)
 * apply without restarting `next dev` (a module-level cache would stay stale until restart).
 * In production and test, uses a module cache.
 */
export function getParsedTransitionAdvisories(): ParsedTransitionAdvisories {
  if (process.env.NODE_ENV === "development") {
    return parseFile();
  }
  if (!advisoryCache) {
    advisoryCache = parseFile();
  }
  return advisoryCache;
}

/** Test helper — clears cached YAML parse. */
export function resetTransitionAdvisoryCacheForTests(): void {
  advisoryCache = null;
  featureImpactsCache = null;
}

/**
 * Loads `data/feature-impacts.yaml` — the SKU-component-centric impact library.
 * Cached after first read (like the advisory cache).
 * In development, re-reads on every call so edits apply without a restart.
 */
function getFeatureImpacts(): FeatureImpactsYaml {
  if (process.env.NODE_ENV === "development") {
    return parse(fs.readFileSync(FEATURE_IMPACTS_FILE, "utf-8")) as FeatureImpactsYaml;
  }
  if (!featureImpactsCache) {
    featureImpactsCache = parse(
      fs.readFileSync(FEATURE_IMPACTS_FILE, "utf-8"),
    ) as FeatureImpactsYaml;
  }
  return featureImpactsCache;
}

/**
 * Convert a feature-impacts entry into a base RowCue.
 * `rowNote` is empty — the inline callout label comes from the generic status copy
 * unless a `breakingRowCues` override provides a transition-specific note.
 */
function featureImpactEntryToRowCue(entry: FeatureImpactEntry): RowCue {
  return {
    rowNote: "",
    impactType: toImpactType(entry.impactType),
    severity: toImpactSeverity(entry.severity),
    userFacingNote: entry.userFacingNote?.trim() || null,
    adminFacingNote: entry.adminFacingNote?.trim() || null,
    complianceFacingNote: entry.complianceFacingNote?.trim() || null,
    isRegression: false,
  };
}

/**
 * Merge a transition-specific `breakingRowCues` entry ON TOP of a base RowCue
 * from `feature-impacts.yaml`. The override wins for:
 *   - `rowNote` (transition-specific short label)
 *   - `isRegression` (counterintuitive regression flag)
 *   - Any stakeholder note, severity, or impactType the cue explicitly provides
 * The base fills in any fields the cue leaves unset.
 */
function mergeRowCue(base: RowCue | undefined, cue: YamlBreakingCue): RowCue {
  return {
    rowNote: cue.rowNote?.trim() || base?.rowNote || "",
    isRegression: cue.regression === true || (base?.isRegression ?? false),
    severity: toImpactSeverity(cue.severity) ?? base?.severity ?? null,
    impactType: toImpactType(cue.impactType) ?? base?.impactType ?? null,
    userFacingNote: cue.userFacingNote?.trim() || base?.userFacingNote || null,
    adminFacingNote: cue.adminFacingNote?.trim() || base?.adminFacingNote || null,
    complianceFacingNote:
      cue.complianceFacingNote?.trim() || base?.complianceFacingNote || null,
  };
}

/** Key for {@link buildRowCueLookup} maps — safe for client components (no fs). */
export function rowCueLookupKey(featureId: string, status: string): string {
  return `${featureId}|${status}`;
}

const IMPACT_TYPES = new Set<ImpactType>(["user", "admin", "compliance", "mixed"]);
const IMPACT_SEVERITIES = new Set<ImpactSeverity>(["critical", "high", "medium", "low"]);

function toImpactType(s: string | undefined): ImpactType | null {
  return s && IMPACT_TYPES.has(s as ImpactType) ? (s as ImpactType) : null;
}

function toImpactSeverity(s: string | undefined): ImpactSeverity | null {
  return s && IMPACT_SEVERITIES.has(s as ImpactSeverity) ? (s as ImpactSeverity) : null;
}

/**
 * Row-level impact cues for a plan pair — call from server code only; pass
 * result into client tables as `rowCueByFeatureAndStatus`.
 *
 * Two-layer merge:
 *  1. Base layer — `data/feature-impacts.yaml`: generic when-lost / when-downgraded
 *     text authored once per feature, keyed to the underlying SKU component.
 *     Covers every feature across every plan pair automatically.
 *  2. Override layer — `data/transition-advisories.yaml` `breakingRowCues`:
 *     transition-specific context (isRegression flag, custom rowNote, severity
 *     upgrades). Merged on top; the cue wins for any field it provides explicitly.
 */
export function buildRowCueLookup(
  fromPlanId: string,
  toPlanId: string,
): Record<string, RowCue> {
  const out: Record<string, RowCue> = {};

  // ── Layer 1: feature-level base entries ───────────────────────────────────
  const featureImpacts = getFeatureImpacts();
  for (const [featureId, record] of Object.entries(featureImpacts.features ?? {})) {
    if (record["when-lost"]) {
      out[rowCueLookupKey(featureId, "lost")] = featureImpactEntryToRowCue(
        record["when-lost"],
      );
    }
    if (record["when-downgraded"]) {
      out[rowCueLookupKey(featureId, "downgraded")] = featureImpactEntryToRowCue(
        record["when-downgraded"],
      );
    }
  }

  // ── Layer 2: transition-specific overrides ────────────────────────────────
  const { breakingRowCues } = getParsedTransitionAdvisories();
  for (const c of breakingRowCues) {
    if (c.from === fromPlanId && c.to === toPlanId) {
      const key = rowCueLookupKey(c.featureId, c.status);
      out[key] = mergeRowCue(out[key], c);
    }
  }

  return out;
}

export function validateTransitionAdvisoriesData(planIds: Set<string>): string[] {
  const errors: string[] = [];
  let raw: TransitionAdvisoriesYamlFile;

  try {
    raw = parse(fs.readFileSync(DATA_FILE, "utf-8")) as TransitionAdvisoriesYamlFile;
  } catch (e) {
    errors.push(
      `transition-advisories: failed to read or parse YAML — ${e instanceof Error ? e.message : String(e)}`,
    );
    return errors;
  }

  if (typeof raw.version !== "number") {
    errors.push("transition-advisories: missing numeric version");
  }

  const seenPairs = new Set<string>();

  for (const t of raw.transitions ?? []) {
    if (!t.from || !t.to) {
      errors.push("transition-advisories: transition missing from or to");
      continue;
    }
    if (!planIds.has(t.from))
      errors.push(
        `transition-advisories: unknown plan id "${t.from}" (transitions → ${t.to})`,
      );
    if (!planIds.has(t.to))
      errors.push(
        `transition-advisories: unknown plan id "${t.to}" (transitions ← ${t.from})`,
      );
    const k = pairKey(t.from, t.to);
    if (seenPairs.has(k)) errors.push(`transition-advisories: duplicate transition ${k}`);
    seenPairs.add(k);
    if (!t.callouts?.length) {
      errors.push(`transition-advisories: no callouts for ${k}`);
      continue;
    }
    if (!t.goodFor?.trim()) {
      errors.push(`transition-advisories: missing goodFor for ${k}`);
    }
    for (const c of t.callouts) {
      if (!SEVERITIES.includes(c.severity as ResearchCalloutSeverity)) {
        errors.push(
          `transition-advisories: invalid severity "${c.severity}" for ${k}`,
        );
      }
      if (!c.heading?.trim()) errors.push(`transition-advisories: callout missing heading for ${k}`);
      if (!c.body?.trim()) errors.push(`transition-advisories: callout missing body for ${k}`);
    }
  }

  const rule = raw.e3DefenderLandingRule;
  if (rule) {
    if (!rule.toPlanId) errors.push("transition-advisories: e3DefenderLandingRule missing toPlanId");
    for (const id of rule.excludeFromPlanIds ?? []) {
      if (!planIds.has(id))
        errors.push(
          `transition-advisories: e3DefenderLandingRule.excludeFromPlanIds unknown "${id}"`,
        );
    }
    if (!rule.skipIfCalloutBodyContains?.trim()) {
      errors.push("transition-advisories: e3DefenderLandingRule missing skipIfCalloutBodyContains");
    }
    if (!rule.callout?.body?.trim()) {
      errors.push("transition-advisories: e3DefenderLandingRule.callout missing body");
    }
    if (
      rule.callout?.severity &&
      !SEVERITIES.includes(rule.callout.severity as ResearchCalloutSeverity)
    ) {
      errors.push(
        `transition-advisories: e3DefenderLandingRule invalid severity "${rule.callout.severity}"`,
      );
    }
  }

  for (const o of raw.riskOverlays ?? []) {
    if (!planIds.has(o.from))
      errors.push(`transition-advisories: riskOverlays unknown from "${o.from}"`);
    if (!planIds.has(o.to))
      errors.push(`transition-advisories: riskOverlays unknown to "${o.to}"`);
    const has =
      o.minScore !== undefined ||
      !!o.forceLevel ||
      !!o.elevateLowToLevel ||
      !!o.messagePrefix?.trim();
    if (!has) {
      errors.push(`transition-advisories: riskOverlays entry ${pairKey(o.from, o.to)} has no effect fields`);
    }
    if (o.forceLevel && !RISK_LEVELS.includes(o.forceLevel as RiskLevel)) {
      errors.push(
        `transition-advisories: invalid forceLevel "${o.forceLevel}" for ${pairKey(o.from, o.to)}`,
      );
    }
    if (o.elevateLowToLevel && !RISK_LEVELS.includes(o.elevateLowToLevel as RiskLevel)) {
      errors.push(
        `transition-advisories: invalid elevateLowToLevel "${o.elevateLowToLevel}" for ${pairKey(o.from, o.to)}`,
      );
    }
  }

  const cueKeys = new Set<string>();
  for (const cue of raw.breakingRowCues ?? []) {
    if (!planIds.has(cue.from))
      errors.push(`transition-advisories: breakingRowCues unknown from "${cue.from}"`);
    if (!planIds.has(cue.to))
      errors.push(`transition-advisories: breakingRowCues unknown to "${cue.to}"`);
    if (!cue.featureId?.trim())
      errors.push("transition-advisories: breakingRowCues missing featureId");
    if (!DIFF_STATUSES.includes(cue.status as DiffStatus)) {
      errors.push(
        `transition-advisories: breakingRowCues invalid status "${cue.status}" for ${cue.featureId}`,
      );
    }
    if (!cue.rowNote?.trim())
      errors.push(`transition-advisories: breakingRowCues missing rowNote for ${cue.featureId}`);
    if (cue.severity && !IMPACT_SEVERITIES.has(cue.severity as ImpactSeverity)) {
      errors.push(
        `transition-advisories: breakingRowCues invalid severity "${cue.severity}" for ${cue.featureId}`,
      );
    }
    if (cue.impactType && !IMPACT_TYPES.has(cue.impactType as ImpactType)) {
      errors.push(
        `transition-advisories: breakingRowCues invalid impactType "${cue.impactType}" for ${cue.featureId}`,
      );
    }
    const ck = `${cue.from}|${cue.to}|${cue.featureId}|${cue.status}`;
    if (cueKeys.has(ck)) errors.push(`transition-advisories: duplicate breakingRowCue ${ck}`);
    cueKeys.add(ck);
  }

  const semanticsKeys = new Set<string>();
  for (const s of raw.licensingDiffSemantics ?? []) {
    if (!planIds.has(s.from))
      errors.push(`transition-advisories: licensingDiffSemantics unknown from "${s.from}"`);
    if (!planIds.has(s.to))
      errors.push(`transition-advisories: licensingDiffSemantics unknown to "${s.to}"`);
    if (!s.featureId?.trim())
      errors.push("transition-advisories: licensingDiffSemantics missing featureId");
    if (!DIFF_STATUSES.includes(s.status as DiffStatus)) {
      errors.push(
        `transition-advisories: licensingDiffSemantics invalid status "${s.status}" for ${s.featureId}`,
      );
    }
    const sk = `${s.from}|${s.to}|${s.featureId}`;
    if (semanticsKeys.has(sk))
      errors.push(`transition-advisories: duplicate licensingDiffSemantics ${sk}`);
    semanticsKeys.add(sk);
  }

  return errors;
}
