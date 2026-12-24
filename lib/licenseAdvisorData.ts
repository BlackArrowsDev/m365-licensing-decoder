/**
 * Server-only loader for data/license-advisor.yaml.
 * Do not import this from Client Components — pass the result as props instead.
 */
import fs from "fs";
import path from "path";
import { parse } from "yaml";
import type {
  AdvisorQuestion,
  BundleKey,
  BundleMeta,
  CellStatus,
  CompRow,
  CompositionCell,
  ComplianceCallout,
  GlossaryEntry,
  LicenseAdvisorData,
  QuestionOption,
} from "@/lib/licenseAdvisor";

const DATA_FILE = path.join(process.cwd(), "data", "license-advisor.yaml");
const BUNDLE_KEYS: BundleKey[] = ["basic", "standard", "premium", "e3", "e5"];

let cached: LicenseAdvisorData | null = null;

interface RawYaml {
  bundles: BundleMeta[];
  ranking: string[];
  ranking_note: string;
  advisories: { e3: string };
  component_why: Record<string, string>;
  glossary: Record<string, GlossaryEntry>;
  portal_help: Record<string, string>;
  compliance_callouts: { ca: ComplianceCallout; p2: ComplianceCallout };
  questions: Array<{
    id: string;
    flow: string;
    type: "single" | "multi";
    gate?: boolean;
    title: string;
    hint?: string;
    help?: string | null;
    compliance_check?: "ca" | "p2" | null;
    skip?: boolean;
    why: { intro: string; glossary: string[] };
    options: QuestionOption[];
    note?: string;
    effect?: string;
  }>;
  composition: Array<{
    category: string;
    service: string;
    cells: Record<string, { s: string; label: string; rank?: number }>;
  }>;
  decision_drivers: string[];
}

function fail(msg: string): never {
  throw new Error(`license-advisor.yaml: ${msg}`);
}

function validateAndNormalize(raw: RawYaml): LicenseAdvisorData {
  if (!raw.bundles?.length) fail("missing bundles");
  if (!raw.composition?.length) fail("missing composition");
  if (!raw.decision_drivers?.length) fail("missing decision_drivers");
  if (!raw.questions?.length) fail("missing questions");
  if (!raw.advisories?.e3) fail("missing advisories.e3");
  if (!raw.compliance_callouts?.ca || !raw.compliance_callouts?.p2) {
    fail("missing compliance_callouts");
  }
  if (!raw.glossary) fail("missing glossary");
  if (!raw.ranking_note) fail("missing ranking_note");

  const bundleNames = {} as Record<BundleKey, string>;
  const bundleRanks = {} as Record<BundleKey, number>;
  for (const b of raw.bundles) {
    if (!BUNDLE_KEYS.includes(b.key)) fail(`unknown bundle key ${b.key}`);
    bundleNames[b.key] = b.name;
    bundleRanks[b.key] = b.rank;
  }
  for (const key of BUNDLE_KEYS) {
    if (!(key in bundleNames)) fail(`bundles missing ${key}`);
  }

  const composition: CompRow[] = raw.composition.map((row) => {
    const cells = {} as Record<BundleKey, CompositionCell>;
    for (const key of BUNDLE_KEYS) {
      const cell = row.cells?.[key];
      if (!cell) fail(`composition "${row.service}" missing cell for ${key}`);
      if (!["included", "partial", "none"].includes(cell.s)) {
        fail(`composition "${row.service}".${key} has invalid status ${cell.s}`);
      }
      if (cell.label == null || cell.label === "") {
        fail(`composition "${row.service}".${key} missing label`);
      }
      cells[key] = {
        s: cell.s as CellStatus,
        label: cell.label,
        ...(cell.rank !== undefined ? { rank: cell.rank } : {}),
      };
    }
    return { category: row.category, service: row.service, cells };
  });

  const services = new Set(composition.map((r) => r.service));
  for (const driver of raw.decision_drivers) {
    if (!services.has(driver)) fail(`decision_drivers references unknown service "${driver}"`);
  }

  const questions: AdvisorQuestion[] = raw.questions.map((q) => {
    for (const term of q.why?.glossary ?? []) {
      if (!raw.glossary[term]) fail(`question "${q.id}" glossary references unknown term "${term}"`);
    }
    return {
      id: q.id,
      flow: q.flow,
      type: q.type,
      gate: q.gate,
      title: q.title,
      hint: q.hint,
      help: q.help,
      complianceCheck: q.compliance_check ?? null,
      skip: q.skip,
      why: q.why,
      options: q.options,
      note: q.note,
      effect: q.effect,
    };
  });

  return {
    bundles: raw.bundles,
    ranking: raw.ranking,
    rankingNote: raw.ranking_note,
    advisories: raw.advisories,
    componentWhy: raw.component_why ?? {},
    glossary: raw.glossary,
    portalHelp: raw.portal_help ?? {},
    complianceCallouts: raw.compliance_callouts,
    questions,
    composition,
    decisionDrivers: raw.decision_drivers,
    bundleNames,
    bundleRanks,
  };
}

export function loadLicenseAdvisorData(): LicenseAdvisorData {
  if (cached) return cached;
  const content = fs.readFileSync(DATA_FILE, "utf-8");
  const raw = parse(content) as RawYaml;
  cached = validateAndNormalize(raw);
  return cached;
}

/** Test helper — clears the module cache so a re-load re-reads disk. */
export function resetLicenseAdvisorCacheForTests(): void {
  cached = null;
}
