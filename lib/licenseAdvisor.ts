/**
 * Advise routing engine — pure, framework-free (safe for Client Components).
 * Behavior matches docs/assets/license-advisor/prototype.html.
 * Load YAML via lib/licenseAdvisorData.ts on the server, then call
 * configureLicenseAdvisorData() before resolve/classify/comparison helpers.
 */

// ── Types (design §4) ────────────────────────────────────────────────────────

export type Segment = "commercial" | "gov" | "edu" | "nonprofit";
export type Entry = "new" | "transition";
export type Scale = "le300" | "gt300" | "unsure";
export type BundleKey = "basic" | "standard" | "premium" | "e3" | "e5";
export type CurrentKey = BundleKey | "o365" | "unsure";
export type Intent = "save" | "gain" | "validate" | "consolidate";
export type Badge = "up" | "down" | "same" | "new" | "addon";
export type MoveBadge = Badge | "warn";
export type GainNeed = "desktop" | "security" | "advsec" | "compliance" | "addon" | "seats";
export type CellStatus = "included" | "partial" | "none";
export type ConflictSeverity = "hi" | "med" | "info";
export type ResolutionStep = "lowtier" | "e3" | "e5";

export interface E5Needs {
  identity: boolean;
  threat: boolean;
  compliance: boolean;
  phone: boolean;
  bi: boolean;
}

export interface Answers {
  segment: Segment;
  entry: Entry;
  scale?: Scale;
  needsSecurity?: boolean;
  securityUnsure?: boolean;
  needsDesktop?: boolean;
  e5: E5Needs;
  current: CurrentKey[];
  intent?: Intent;
  usesTop?: boolean;
  gain?: GainNeed;
}

export interface Factor {
  title: string;
  why: string;
}

export interface Component {
  name: string;
  why: string;
}

export interface ComparisonRow {
  service: string;
  fromLabel: string;
  toLabel: string;
  direction: "up" | "down" | "chg";
}

export interface Recommendation {
  bundle: string;
  key: BundleKey;
  badge: Badge;
  factors: Factor[];
  components: Component[];
  warnings: string[];
  alts: string[];
  fromKey?: CurrentKey | "new";
  restored?: ReadonlySet<string>;
  comparison?: ComparisonRow[];
  comingSoon?: boolean;
}

export interface CompositionCell {
  s: CellStatus;
  label: string;
  rank?: number;
}

export interface CompRow {
  category: string;
  service: string;
  cells: Record<BundleKey, CompositionCell>;
}

export interface ConflictFlag {
  severity: ConflictSeverity;
  text: string;
}

export interface LicenseNote {
  name: string;
  summary: string;
  tag: { cls: string; label: string };
  whyFlagged: string | null;
}

export type LowTierVerdict = "premium" | "p1addon" | "exception";
export type E3Verdict = "premium" | "keep" | "keepbig" | "addon";
export type E5Verdict = "keep" | "premium" | "e3" | "addon";

export interface ResolveWalkState {
  lowtier?: LowTierVerdict;
  e3?: E3Verdict;
  e5?: E5Verdict;
  e5base?: "premium" | "e3";
}

export interface ConsolidationMove {
  fromLabel: string;
  toLabel: string;
  fromKey?: CurrentKey | BundleKey | null;
  toKey?: BundleKey | null;
  badge: MoveBadge;
  factors: Factor[];
  components: Component[];
  restored?: ReadonlySet<string>;
}

export interface QuestionOption {
  value: string;
  label: string;
  desc?: string;
  crumb?: string;
  terminal?: string;
  next?: string;
  effect?: string;
}

export interface AdvisorQuestion {
  id: string;
  flow: string;
  type: "single" | "multi";
  gate?: boolean;
  title: string;
  hint?: string;
  help?: string | null;
  complianceCheck?: "ca" | "p2" | null;
  skip?: boolean;
  why: { intro: string; glossary: string[] };
  options: QuestionOption[];
  note?: string;
  effect?: string;
}

export interface ComplianceCallout {
  headline: string;
  rule: string;
  verify: string[];
}

export interface GlossaryEntry {
  term: string;
  def: string;
}

export interface BundleMeta {
  key: BundleKey;
  name: string;
  family: "business" | "enterprise";
  rank: number;
}

export interface LicenseAdvisorData {
  bundles: BundleMeta[];
  ranking: string[];
  rankingNote: string;
  advisories: { e3: string };
  componentWhy: Record<string, string>;
  glossary: Record<string, GlossaryEntry>;
  portalHelp: Record<string, string>;
  complianceCallouts: { ca: ComplianceCallout; p2: ComplianceCallout };
  questions: AdvisorQuestion[];
  composition: CompRow[];
  decisionDrivers: string[];
  bundleNames: Record<BundleKey, string>;
  bundleRanks: Record<BundleKey, number>;
}

// ── Constants / helpers ──────────────────────────────────────────────────────

const BUNDLE_KEYS: BundleKey[] = ["basic", "standard", "premium", "e3", "e5"];
const STATUS_RANK: Record<CellStatus, number> = { none: 0, partial: 1, included: 2 };
const BASELINE: Partial<Record<BundleKey, BundleKey>> = {
  standard: "basic",
  premium: "standard",
  e5: "e3",
};

const DISPLAY: Record<string, string> = {
  basic: "Business Basic",
  standard: "Business Standard",
  premium: "Business Premium",
  e3: "Microsoft 365 E3",
  e5: "Microsoft 365 E5",
  o365: "Office 365 (E1/E3/E5)",
};

/** Injected snapshot from the server loader (or tests). Required before resolve(). */
let configuredData: LicenseAdvisorData | null = null;

/** Provide YAML-backed data to the pure engine. Call from the server page / tests / client entry. */
export function configureLicenseAdvisorData(data: LicenseAdvisorData): void {
  configuredData = data;
}

export function resetLicenseAdvisorConfigForTests(): void {
  configuredData = null;
}

function data(): LicenseAdvisorData {
  if (!configuredData) {
    throw new Error(
      "License advisor data is not configured. Call configureLicenseAdvisorData() with loadLicenseAdvisorData() first.",
    );
  }
  return configuredData;
}

export function emptyE5Needs(): E5Needs {
  return { identity: false, threat: false, compliance: false, phone: false, bi: false };
}

function e5Categories(e5: E5Needs): (keyof E5Needs)[] {
  return (Object.keys(e5) as (keyof E5Needs)[]).filter((k) => e5[k]);
}

function asFactors(lines: string[]): Factor[] {
  return lines.map((title) => ({ title, why: "" }));
}

function isBundleKey(k: string | null | undefined): k is BundleKey {
  return !!k && (BUNDLE_KEYS as string[]).includes(k);
}

function nameOf(key: BundleKey): string {
  return data().bundleNames[key] ?? DISPLAY[key];
}

function e3Advisory(): string {
  return data().advisories.e3;
}

function componentWhy(name: string): string {
  return data().componentWhy[name] ?? "Add-on for a capability you use.";
}

// ── classify ─────────────────────────────────────────────────────────────────

export function classify(
  fromKey: CurrentKey | "new" | null | undefined,
  toKey: BundleKey,
): Badge {
  if (fromKey == null || fromKey === "new" || fromKey === "unsure" || fromKey === "o365") {
    return "new";
  }
  if (toKey === fromKey) return "same";
  // BP↔E3 is not a clean ladder; rank would mislabel it.
  if (fromKey === "premium" && toKey === "e3") return "down";
  if (fromKey === "e3" && toKey === "premium") return "up";

  const ranks = data().bundleRanks;
  const f = ranks[fromKey as BundleKey] ?? 0;
  const t = ranks[toKey] ?? 0;
  return t > f ? "up" : "down";
}

// ── Recommendation builder ───────────────────────────────────────────────────

function buildComponentsFromBundle(bundle: string): Component[] {
  const parts = bundle.split(" + ").map((p) => p.replace(/\s+\(fleet standard\)$/, "").trim());
  if (parts.length < 2) return [];
  return parts.map((p, i) =>
    i === 0
      ? { name: p, why: "Base license." }
      : { name: p, why: componentWhy(p) },
  );
}

function withComparison(
  rec: Recommendation,
  fromKey: CurrentKey | "new" | null | undefined,
): Recommendation {
  if (/\+/.test(rec.bundle)) return rec;
  const from =
    fromKey && isBundleKey(fromKey)
      ? fromKey
      : fromKey === "new" || !fromKey
        ? BASELINE[rec.key]
        : undefined;
  if (!from || !isBundleKey(from) || from === rec.key) return rec;
  const comparison = buildComparison(from, rec.key, rec.restored);
  if (!comparison.length) return rec;
  return { ...rec, comparison, fromKey: from };
}

function makeRec(opts: {
  key: BundleKey;
  fromKey: CurrentKey | "new";
  factors: Factor[] | string[];
  warnings?: string[];
  alts?: string[];
  titleOverride?: string;
  badgeOverride?: Badge;
  restored?: ReadonlySet<string>;
}): Recommendation {
  const factors = opts.factors.map((f) =>
    typeof f === "string" ? { title: f, why: "" } : f,
  );
  const bundle = opts.titleOverride ?? nameOf(opts.key);
  const badge = opts.badgeOverride ?? classify(opts.fromKey, opts.key);
  const components = buildComponentsFromBundle(bundle);
  const rec: Recommendation = {
    bundle,
    key: opts.key,
    badge,
    factors,
    components,
    warnings: opts.warnings ?? [],
    alts: opts.alts ?? [],
    fromKey: opts.fromKey,
    ...(opts.restored ? { restored: opts.restored } : {}),
  };
  return withComparison(rec, opts.fromKey);
}

export function currentTop(answers: Answers): CurrentKey {
  const real = answers.current.filter((v) => v !== "unsure" && v !== "o365");
  if (!real.length) return answers.current.includes("o365") ? "o365" : "unsure";
  const ranks = data().bundleRanks;
  return [...real].sort((a, b) => (ranks[b as BundleKey] ?? 0) - (ranks[a as BundleKey] ?? 0))[0];
}

// ── Add-on bridges ───────────────────────────────────────────────────────────

function e5OrBridgeBusiness(
  e5: E5Needs,
  fromKey: CurrentKey | "new",
): Recommendation {
  const cats = e5Categories(e5);
  const secSpine = cats.includes("identity") || cats.includes("threat");
  const compliance = cats.includes("compliance");
  const onlyAddon =
    !secSpine && !compliance && (cats.includes("phone") || cats.includes("bi"));

  if (onlyAddon) {
    const items = [
      cats.includes("phone") ? "Teams Phone" : null,
      cats.includes("bi") ? "Power BI Pro" : null,
    ].filter(Boolean) as string[];
    return makeRec({
      key: "premium",
      fromKey,
      factors: [
        "Security layer needed → Business Premium.",
        `${items.join(" and ")} ${items.length > 1 ? "are" : "is"} available as standalone add-on(s) at any tier. No need to jump to E5.`,
      ],
      alts: [`Business Premium + ${items.join(" + ")} (standalone add-on).`],
    });
  }
  if (secSpine && compliance) {
    return makeRec({
      key: "e5",
      fromKey,
      factors: [
        "Both advanced security/identity and advanced compliance are needed. That points to the full E5 layer.",
        "At this breadth, Microsoft 365 E5 is often simpler than stacking every Business Premium add-on.",
      ],
      alts: [
        "Alternative (≤300): Business Premium + Microsoft Defender Suite + Microsoft Purview Suite. Compare against E5 on price. The Purview Suite composition is a flagged bridge, not fully enumerated.",
      ],
      titleOverride: "Microsoft 365 E5",
    });
  }
  if (secSpine) {
    return makeRec({
      key: "premium",
      fromKey,
      factors: [
        "Advanced security / identity needed, but ≤300 seats → the Microsoft Defender Suite for Business Premium adds Entra ID P2, Defender for Identity, MDE P2, MDO P2, and full Defender for Cloud Apps on top of Business Premium.",
        "Cheaper than moving the whole tenant to E5.",
      ],
      alts: [
        "Business Premium + Microsoft Defender Suite for Business Premium (≤300 cap).",
        "Straight to E5 if you also expect advanced compliance or plan to exceed 300 seats.",
      ],
      titleOverride: "Business Premium + Defender Suite",
    });
  }
  return makeRec({
    key: "premium",
    fromKey,
    factors: [
      "Advanced compliance needed, ≤300 seats → the Microsoft Purview Suite for Business Premium adds E5-compliance-class Purview on top of Business Premium.",
    ],
    warnings: [
      "Purview Suite for Business Premium composition is a known bridge, not yet line-item enumerated. Treat as directional.",
    ],
    alts: [
      "Business Premium + Microsoft Purview Suite for Business Premium (≤300 cap).",
      "E5 if you also need advanced security/identity.",
    ],
    titleOverride: "Business Premium + Purview Suite",
  });
}

function e5OrBridgeEnterprise(
  e5: E5Needs,
  fromKey: CurrentKey | "new",
): Recommendation {
  const cats = e5Categories(e5);
  const secSpine = cats.includes("identity") || cats.includes("threat");
  const compliance = cats.includes("compliance");
  const onlyAddon =
    !secSpine && !compliance && (cats.includes("phone") || cats.includes("bi"));

  if (onlyAddon) {
    const items = [
      cats.includes("phone") ? "Teams Phone" : null,
      cats.includes("bi") ? "Power BI Pro" : null,
    ].filter(Boolean) as string[];
    return makeRec({
      key: "e3",
      fromKey,
      factors: [
        "Over 300 seats → Enterprise. No advanced security/compliance selected.",
        `${items.join(" and ")} available as standalone add-on(s) on E3.`,
      ],
      warnings: [e3Advisory()],
      alts: [`E3 + ${items.join(" + ")} (standalone add-on).`],
    });
  }
  if (secSpine && compliance) {
    return makeRec({
      key: "e5",
      fromKey,
      factors: [
        "Over 300 seats with broad advanced security + compliance needs → Microsoft 365 E5 is the clean answer.",
      ],
      alts: [
        "Alternative: E3 + E5 Security add-on + E5 Compliance add-on (flagged bridge, not fully enumerated).",
      ],
    });
  }
  if (secSpine) {
    return makeRec({
      key: "e5",
      fromKey,
      factors: [
        "Advanced security / identity needed at >300 seats. E5 delivers MDE P2, MDO P2, Defender for Identity, Entra ID P2 cleanly.",
      ],
      alts: [
        "Alternative: E3 + E5 Security add-on (flagged bridge) if you want to keep an E3 base.",
      ],
    });
  }
  return makeRec({
    key: "e5",
    fromKey,
    factors: [
      "Advanced compliance needed at >300 seats → Microsoft 365 E5 (Purview E5 suite).",
    ],
    alts: ["Alternative: E3 + E5 Compliance add-on (flagged bridge)."],
  });
}

/** Public bridge selector used by tests and UI helpers. */
export function selectAddonBridge(
  e5: E5Needs,
  scale: Scale | undefined,
): Recommendation {
  return scale === "gt300"
    ? e5OrBridgeEnterprise(e5, "new")
    : e5OrBridgeBusiness(e5, "new");
}

// ── Net-new paths ────────────────────────────────────────────────────────────

function enterpriseNew(a: Answers): Recommendation {
  const cats = e5Categories(a.e5);
  if (cats.length === 0) {
    return makeRec({
      key: "e3",
      fromKey: "new",
      factors: [
        "Over 300 seats → Enterprise family; no advanced (E5-tier) capabilities selected → E3 is the baseline.",
      ],
      warnings: [e3Advisory()],
    });
  }
  return e5OrBridgeEnterprise(a.e5, "new");
}

function businessSecure(a: Answers): Recommendation {
  const cats = e5Categories(a.e5);
  if (cats.length === 0) {
    const factors = [
      "Security enforcement or device management is needed → Entra ID P1 + Intune + Defender → Business Premium floor.",
      "No E5-tier capabilities selected, so Business Premium is right-sized.",
    ];
    const alts: string[] = [];
    if (a.securityUnsure) {
      factors.push("Security need was 'not sure', so we default to the secure baseline.");
      const cheaper = a.needsDesktop
        ? "Business Standard (desktop Office apps, no security layer)"
        : "Business Basic (web and mobile Office, no security layer)";
      alts.push(
        `If you will never enforce Conditional Access, Intune, or Defender, a cheaper bundle fits: ${cheaper}.`,
      );
    }
    return makeRec({ key: "premium", fromKey: "new", factors, alts });
  }
  return e5OrBridgeBusiness(a.e5, "new");
}

// ── Transition paths ─────────────────────────────────────────────────────────

function resolveSave(a: Answers, top: CurrentKey): Recommendation {
  if (top === "e5") {
    if (a.usesTop) {
      return makeRec({
        key: "e5",
        fromKey: "e5",
        factors: [
          "You use E5-only capabilities → E5 is right-sized. No safe cheaper option keeps them.",
        ],
        badgeOverride: "same",
      });
    }
    if (a.scale === "gt300") {
      return makeRec({
        key: "e3",
        fromKey: "e5",
        factors: [
          "E5 features aren't in use and you're over 300 seats → step down to E3.",
        ],
        warnings: [
          "Downgrade losses: advanced compliance (Purview), PIM / Identity Protection, Teams Phone, Power BI Pro.",
          e3Advisory(),
        ],
        alts: [
          "E3 + E5 Security add-on if you want to keep endpoint/email protection.",
        ],
      });
    }
    return makeRec({
      key: "premium",
      fromKey: "e5",
      factors: [
        "E5 features aren't in use and you're ≤300 seats → Business Premium is far cheaper and still carries Conditional Access, Intune, and Defender for Business.",
      ],
      warnings: [
        "Downgrade losses (Enterprise→Business): Windows Enterprise edition → Windows Business; Exchange/SharePoint Plan 2 headroom (100 GB mailbox, 5 TB site) → Plan 1 tiers; advanced compliance, PIM, Teams Phone, Power BI Pro all drop.",
        "Endpoint protection improves vs the E3 path (Defender for Business over Defender for Endpoint Plan 1). Email is at parity; both carry Defender for Office 365 Plan 1.",
      ],
      alts: [
        "Add the Microsoft Defender Suite for Business Premium if you want to keep any E5-class security.",
      ],
    });
  }
  if (top === "premium") {
    if (a.usesTop) {
      return makeRec({
        key: "premium",
        fromKey: "premium",
        factors: [
          "You rely on Conditional Access / Intune / Defender → Business Premium is right-sized. No safe cheaper option keeps your controls.",
        ],
        badgeOverride: "same",
      });
    }
    const key: BundleKey = a.needsDesktop ? "standard" : "basic";
    return makeRec({
      key,
      fromKey: "premium",
      factors: [`Security layer isn't in use → step down to ${nameOf(key)}.`],
      warnings: [
        "Downgrade losses: Conditional Access + enforced MFA (Entra ID P1), Intune device management, Defender for Business (endpoint), Defender for Office 365 P1 (Safe Links/Attachments), AIP P1 labeling/DLP, Exchange archiving.",
        "This removes your ability to enforce sign-in and device policy. Confirm that's acceptable before downgrading.",
      ],
    });
  }
  if (top === "e3") {
    if (a.scale === "le300") {
      return makeRec({
        key: "premium",
        fromKey: "e3",
        factors: [
          "Under 300 seats → Business Premium costs less than E3 and is an endpoint security upgrade (adds Defender for Business over E3's Defender for Endpoint Plan 1). Email is at parity; both carry Defender for Office 365 Plan 1.",
        ],
        warnings: [
          "Trade-offs moving E3→Premium: lose Windows Enterprise edition (→ Windows Business), Exchange/SharePoint Plan 2 headroom (→ Plan 1), and Apps-for-enterprise manageability (GPO). Net security improves; enterprise app/OS features step down.",
        ],
        alts: [
          "Keep E3 only if you need Windows Enterprise edition, 100 GB mailboxes, or >300-seat headroom.",
        ],
      });
    }
    return makeRec({
      key: "e3",
      fromKey: "e3",
      factors: [
        "Over 300 seats keeps you in Enterprise; E3 is already the Enterprise floor. Little to save without dropping capability.",
      ],
      warnings: [
        "If you pay for E3 features you do not use (Windows Enterprise, Plan 2 headroom), there is no cheaper Enterprise base. Savings come from add-on trimming, not the base bundle.",
      ],
      badgeOverride: "same",
    });
  }
  if (top === "standard") {
    const down = a.needsDesktop === false;
    return makeRec({
      key: down ? "basic" : "standard",
      fromKey: "standard",
      factors: [
        "Business Standard is already near the floor. Drop to Basic only if desktop Office apps aren't needed.",
      ],
      alts: [
        "Business Basic if browser/mobile Office is enough (loses installed desktop apps).",
      ],
      badgeOverride: down ? "down" : "same",
    });
  }
  return makeRec({
    key: "basic",
    fromKey: "basic",
    factors: [
      "Business Basic is the least expensive commercial bundle. Nothing safe to trim below it.",
    ],
    badgeOverride: "same",
  });
}

function resolveGain(a: Answers, top: CurrentKey): Recommendation {
  const g = a.gain;
  if (g === "desktop") {
    if (top === "basic") {
      return makeRec({
        key: "standard",
        fromKey: "basic",
        factors: ["Adding installed desktop Office apps → Business Standard."],
      });
    }
    const key: BundleKey = top === "unsure" ? "standard" : (top as BundleKey);
    return makeRec({
      key,
      fromKey: top === "unsure" ? "new" : top,
      factors: [`You already have desktop apps at ${DISPLAY[top] || "your tier"}.`],
      badgeOverride: "same",
    });
  }
  if (g === "security") {
    if (top === "basic" || top === "standard" || top === "o365" || top === "unsure") {
      return makeRec({
        key: "premium",
        fromKey: top === "unsure" ? "new" : top,
        factors: [
          "Adding security enforcement (Conditional Access, Intune, Defender, email protection) → Business Premium is the floor (adds Entra ID P1 + Intune Plan 1 + Defender for Business + Defender for Office 365 P1).",
        ],
      });
    }
    return makeRec({
      key: top as BundleKey,
      fromKey: top,
      factors: [`You already have the security layer at ${DISPLAY[top] || "your tier"}.`],
      badgeOverride: "same",
    });
  }
  if (g === "advsec") {
    if (top === "premium") {
      return makeRec({
        key: "e5",
        fromKey: "premium",
        factors: [
          "Advanced security & identity from Business Premium → the clean upgrade is E5 (MDE P2, MDO P2, Defender for Identity, Entra ID P2).",
          "≤300 seats? The Microsoft Defender Suite for Business Premium delivers the same spine at lower cost.",
        ],
        warnings: [
          "Do not move to E3 for more security. E3 is an endpoint downgrade here. It steps Defender for Business down to Defender for Endpoint Plan 1. Defender for Office 365 Plan 1 is unchanged; both carry it.",
        ],
        alts: [
          "Business Premium + Microsoft Defender Suite for Business Premium (≤300).",
          "Microsoft 365 E5 (any size).",
        ],
      });
    }
    if (top === "e3") {
      return makeRec({
        key: "e5",
        fromKey: "e3",
        factors: [
          "Advanced security from E3 → E5 (MDE P1→P2, MDO P1→P2, adds Defender for Identity + Entra ID P2). E5 upgrades Defender for Office 365 from Plan 1 to Plan 2, adding Threat Explorer, automated investigation and response, and attack simulation.",
        ],
        alts: ["E3 + E5 Security add-on (flagged bridge) to keep an E3 base."],
      });
    }
    if (top === "e5") {
      return makeRec({
        key: "e5",
        fromKey: "e5",
        factors: ["You already hold the advanced security layer in E5."],
        badgeOverride: "same",
      });
    }
    return makeRec({
      key: "premium",
      fromKey: top === "unsure" ? "new" : top,
      factors: [
        "First establish the security baseline (Business Premium), then layer the Defender Suite for advanced security.",
      ],
    });
  }
  if (g === "compliance") {
    if (top === "premium") {
      return makeRec({
        key: "e5",
        fromKey: "premium",
        factors: [
          "Advanced compliance from Business Premium → E5, or (≤300) the Microsoft Purview Suite for Business Premium.",
        ],
        warnings: [
          "Purview Suite for Business Premium is a flagged bridge, not fully enumerated.",
        ],
        alts: [
          "Business Premium + Microsoft Purview Suite (≤300).",
          "Microsoft 365 E5.",
        ],
      });
    }
    if (top === "e3") {
      return makeRec({
        key: "e5",
        fromKey: "e3",
        factors: [
          "Advanced compliance from E3 → E5 (Purview E5 suite; E3 carries only IP Standard).",
        ],
        alts: ["E3 + E5 Compliance add-on (flagged bridge)."],
      });
    }
    if (top === "e5") {
      return makeRec({
        key: "e5",
        fromKey: "e5",
        factors: ["Advanced compliance is already in E5."],
        badgeOverride: "same",
      });
    }
    return makeRec({
      key: "e5",
      fromKey: "new",
      factors: [
        "Advanced compliance lands at E5 (or Business Premium + Purview Suite if ≤300 and you also want the Premium base).",
      ],
    });
  }
  if (g === "addon") {
    return makeRec({
      key: top === "unsure" ? "premium" : (top as BundleKey),
      fromKey: top === "unsure" ? "new" : top,
      factors: [
        "Teams Phone and Power BI Pro are standalone add-ons at any tier. No bundle change needed.",
      ],
      alts: [
        `Keep ${DISPLAY[top] || "your current bundle"} and add Teams Phone and/or Power BI Pro.`,
      ],
      badgeOverride: "same",
    });
  }
  if (g === "seats") {
    if (top === "premium") {
      return makeRec({
        key: "e5",
        fromKey: "premium",
        factors: [
          "Growing past 300 seats forces the Enterprise family. To keep equivalent security when leaving Business Premium, the target is E5 (clean upgrade).",
        ],
        warnings: [
          "Plain E3 is an endpoint security DOWNGRADE from Business Premium (Defender for Business steps down to Defender for Endpoint Plan 1). Defender for Office 365 Plan 1 is unchanged. Don't move BP→E3 just for seat headroom.",
        ],
        alts: [
          "Microsoft 365 E5.",
          "E3 + E5 Security add-on if you must keep an E3 base (flagged bridge).",
        ],
      });
    }
    if (top === "basic" || top === "standard") {
      return makeRec({
        key: "e3",
        fromKey: top,
        factors: [
          "Growing past 300 seats forces Enterprise. Without advanced security needs, E3 is the baseline.",
        ],
        warnings: [e3Advisory()],
      });
    }
    return makeRec({
      key: top === "unsure" ? "e3" : (top as BundleKey),
      fromKey: top === "unsure" ? "new" : top,
      factors: ["Over 300 seats keeps you in Enterprise (E3/E5)."],
      badgeOverride: "same",
    });
  }
  return makeRec({ key: "premium", fromKey: "new", factors: ["Recommendation."] });
}

function withValidateBadge(rec: Recommendation, fromKey: CurrentKey): Recommendation {
  const badge = rec.key === fromKey ? "same" : classify(fromKey, rec.key);
  return { ...rec, badge, fromKey };
}

function resolveValidate(a: Answers, top: CurrentKey): Recommendation {
  const cats = e5Categories(a.e5);
  if (top === "premium") {
    if (cats.length === 0) {
      return makeRec({
        key: "premium",
        fromKey: "premium",
        factors: ["No E5-tier needs → Business Premium is right-sized."],
        badgeOverride: "same",
      });
    }
    return withValidateBadge(e5OrBridgeBusiness(a.e5, "premium"), "premium");
  }
  if (top === "e3") {
    if (cats.length === 0) {
      if (a.scale === "le300") {
        return makeRec({
          key: "premium",
          fromKey: "e3",
          factors: [
            "No advanced needs surfaced and ≤300 seats → Business Premium is cheaper than E3 and an endpoint security upgrade (adds Defender for Business over E3's Defender for Endpoint Plan 1). Email is at parity; both carry Defender for Office 365 Plan 1.",
          ],
          warnings: [
            "Trade-offs E3→Premium: lose Windows Enterprise edition (→ Windows Business), Exchange/SharePoint Plan 2 headroom (→ Plan 1), and Apps-for-enterprise GPO management. Net security improves.",
            "E3 already includes Defender for Office 365 Plan 1, so email protection is at parity with Business Premium. The security improvement on this move is endpoint: Defender for Business adds EDR, automated investigation, attack disruption, and vulnerability management over Defender for Endpoint Plan 1.",
          ],
          alts: [
            "Keep E3 only if you need Windows Enterprise edition, 100 GB mailboxes, or >300-seat headroom.",
          ],
        });
      }
      return makeRec({
        key: "e3",
        fromKey: "e3",
        factors: [
          "No advanced needs surfaced and >300 seats → E3 is right-sized (Business Premium unavailable above 300).",
        ],
        warnings: [e3Advisory()],
        badgeOverride: "same",
      });
    }
    const bridged =
      a.scale === "le300"
        ? e5OrBridgeBusiness(a.e5, "e3")
        : e5OrBridgeEnterprise(a.e5, "e3");
    return withValidateBadge(bridged, "e3");
  }
  if (top === "e5") {
    const tgt = a.scale === "gt300" ? "E3" : "Business Premium";
    if (cats.length === 0) {
      return makeRec({
        key: "e5",
        fromKey: "e5",
        factors: ["You're on E5 but flagged no E5-tier needs → likely over-licensed."],
        warnings: [
          `If nothing here is used, you are paying for the full E5 layer without benefit. Consider ${tgt}. See the save money path.`,
        ],
        alts: ["Re-run with intent ‘Save money’ to size the step-down."],
        badgeOverride: "down",
      });
    }
    const broad =
      (cats.includes("identity") || cats.includes("threat")) && cats.includes("compliance");
    if (broad) {
      return makeRec({
        key: "e5",
        fromKey: "e5",
        factors: ["You use the broad E5 security + compliance layer → E5 is right-sized."],
        badgeOverride: "same",
      });
    }
    return makeRec({
      key: "e5",
      fromKey: "e5",
      factors: [
        "You use part of the E5 layer. E5 is defensible. A smaller base plus targeted add-ons may be cheaper. Confirm current pricing.",
      ],
      alts:
        a.scale === "gt300"
          ? ["E3 + E5 Security and/or E5 Compliance add-on (flagged bridge)."]
          : ["≤300: Business Premium + Defender Suite and/or Purview Suite."],
      badgeOverride: "same",
    });
  }
  if (top === "basic" || top === "standard") {
    if (a.needsSecurity) {
      return makeRec({
        key: "premium",
        fromKey: top,
        factors: [
          `You need security enforcement but hold ${nameOf(top)}, which has no Conditional Access / Intune / Defender → under-licensed. Move to Business Premium.`,
        ],
      });
    }
    const key: BundleKey = a.needsDesktop ? "standard" : "basic";
    if (key === top) {
      return makeRec({
        key: top,
        fromKey: top,
        factors: ["Your needs match your tier → right-sized."],
        badgeOverride: "same",
      });
    }
    return makeRec({
      key,
      fromKey: top,
      factors: [
        key === "standard"
          ? "You need desktop apps → Business Standard."
          : "Browser Office is enough → Basic would suffice.",
      ],
    });
  }
  return makeRec({
    key: "premium",
    fromKey: "new",
    factors: ["Establish current licensing to validate."],
  });
}

function consolidationMoves(a: Answers, targetName: string): string[] {
  const held = a.current.filter((v) => v !== "unsure");
  if (!held.length) return [];
  const dir: Record<string, string> = {
    basic: "upgrade",
    standard: "upgrade",
    o365: "upgrade",
    premium: "lateral",
    e3: "lateral/step-down (but security upgrade via Defender for Business)",
    e5: "step-down",
  };
  return [
    `Per-seat moves to ${targetName}: ${held
      .map((v) => {
        const n = v === "o365" ? "Office 365 E1/E3/E5" : nameOf(v as BundleKey);
        return `${n} → ${dir[v] || "review"}`;
      })
      .join("; ")}.`,
  ];
}

function resolveConsolidate(a: Answers, _top: CurrentKey): Recommendation {
  const big = a.scale === "gt300";
  let target: BundleKey;
  let factors: string[];

  if (!a.needsSecurity) {
    target = big ? "e3" : "standard";
    factors = [
      big
        ? "Over 300 seats → Enterprise family; no policy enforcement needed → E3 as the standard (Business family unavailable >300)."
        : "Main workforce needs Office + mail + files, no policy enforcement → Business Standard as the standard.",
    ];
  } else {
    const cats = e5Categories(a.e5);
    if (cats.length === 0) {
      target = big ? "e3" : "premium";
      factors = [
        big
          ? "Security enforcement needed, over 300 seats → E3 is the Enterprise floor (Business Premium unavailable >300)."
          : "Security enforcement needed, no E5-tier needs → Business Premium as the standard.",
      ];
    } else {
      const bridged = big
        ? e5OrBridgeEnterprise(a.e5, "new")
        : e5OrBridgeBusiness(a.e5, "new");
      const reasons = [
        "Consolidating the mixed estate onto one standard for the main workforce.",
        ...bridged.factors.map((f) => f.title),
      ];
      return {
        ...bridged,
        badge: "new",
        factors: asFactors(reasons),
        warnings: [
          ...(bridged.warnings ?? []),
          "Frontline and deskless roles (F-tier) are out of scope. Split them out rather than forcing onto the standard.",
        ],
        alts: [...(bridged.alts ?? []), ...consolidationMoves(a, bridged.bundle)],
        bundle: `${bridged.bundle}  (fleet standard)`,
      };
    }
  }

  return {
    ...makeRec({
      key: target,
      fromKey: "new",
      factors,
      warnings: [
        "Frontline and deskless roles (F-tier) are out of scope. Split them out rather than forcing onto the standard.",
      ],
      alts: consolidationMoves(a, nameOf(target)),
    }),
    badge: "new",
  };
}

// ── resolve ──────────────────────────────────────────────────────────────────

export function resolve(a: Answers): Recommendation {
  if (a.segment === "gov" || a.segment === "edu" || a.segment === "nonprofit") {
    return {
      bundle: "",
      key: "premium",
      badge: "new",
      factors: [],
      components: [],
      warnings: [],
      alts: [],
      comingSoon: true,
    };
  }

  if (a.entry === "new") {
    if (a.scale === "gt300") return enterpriseNew(a);
    if (a.needsSecurity === false) {
      const key: BundleKey = a.needsDesktop ? "standard" : "basic";
      const addons: string[] = [];
      if (a.e5?.phone) addons.push("Teams Phone");
      if (a.e5?.bi) addons.push("Power BI Pro");
      const factors = [
        a.needsDesktop
          ? "Installed desktop Office apps are needed → Standard over Basic."
          : "Browser and mobile Office is enough and no security enforcement is needed → Basic.",
        "No Conditional Access, device management, or Defender need, so the Business Premium security layer isn't required.",
      ];
      const title = addons.length ? `${nameOf(key)} + ${addons.join(" + ")}` : undefined;
      const alts = addons.length
        ? []
        : [
            "Need cloud calling or org-wide analytics later? Teams Phone and Power BI Pro are standalone add-ons on any tier.",
          ];
      return makeRec({
        key,
        fromKey: "new",
        factors,
        alts,
        titleOverride: title,
      });
    }
    return businessSecure(a);
  }

  const top = currentTop(a);
  if (a.intent === "save") return resolveSave(a, top);
  if (a.intent === "gain") return resolveGain(a, top);
  if (a.intent === "validate") return resolveValidate(a, top);
  if (a.intent === "consolidate") return resolveConsolidate(a, top);
  return makeRec({ key: "premium", fromKey: "new", factors: ["Fallback recommendation."] });
}

// ── Composition / comparison ─────────────────────────────────────────────────

function cellStrength(cell: CompositionCell): number {
  return cell.rank !== undefined ? cell.rank : STATUS_RANK[cell.s];
}

export function buildComparison(
  fromKey: BundleKey,
  toKey: BundleKey,
  restored?: ReadonlySet<string>,
): ComparisonRow[] {
  const drivers = new Set(data().decisionDrivers);
  const rows: ComparisonRow[] = [];
  for (const row of data().composition) {
    if (!drivers.has(row.service)) continue;
    if (restored?.has(row.service)) continue;
    const f = row.cells[fromKey];
    const t = row.cells[toKey];
    if (!f || !t) continue;
    const fr = cellStrength(f);
    const tr = cellStrength(t);
    let direction: "up" | "down" | "chg" | "same" = "same";
    if (tr > fr) direction = "up";
    else if (tr < fr) direction = "down";
    else if (f.label !== t.label && f.s !== "none" && t.s !== "none") direction = "chg";
    if (direction === "same") continue;
    rows.push({
      service: row.service,
      fromLabel: f.s === "none" ? "not included" : f.label,
      toLabel: t.s === "none" ? "dropped" : t.label,
      direction,
    });
  }
  return rows;
}

// ── Mixed-estate conflict scan ───────────────────────────────────────────────

function namesJoin(keys: string[]): string {
  return keys.map((k) => DISPLAY[k] ?? k).join(" / ");
}

type HeldKey = Exclude<CurrentKey, "unsure">;

export function scanMixedConflicts(current: CurrentKey[]): ConflictFlag[] {
  const set = current.filter((v): v is HeldKey => v !== "unsure");
  const has = (k: HeldKey) => set.includes(k);
  const p1 = (["premium", "e3", "e5"] as const).filter(has);
  const noP1 = (["basic", "standard", "o365"] as const).filter(has);
  const flags: ConflictFlag[] = [];

  if (p1.length && noP1.length) {
    flags.push({
      severity: "hi",
      text: `Entra ID P1 gap. ${namesJoin(p1)} include Entra ID P1. ${namesJoin(noP1)} do not. If Conditional Access or enforced MFA applies tenant-wide, every targeted user needs Entra ID P1. ${namesJoin(noP1)} users without it are a licensing violation. Fix before relying on those policies.`,
    });
    flags.push({
      severity: "med",
      text: `Device management gap. ${namesJoin(noP1)} carry only Basic Mobility & Security, not Microsoft Intune. Those users' devices can't be governed by the same Intune compliance/configuration policies as your Premium/E-tier users.`,
    });
  }
  if (has("e5") && set.some((x) => ["basic", "standard", "premium", "e3", "o365"].includes(x))) {
    flags.push({
      severity: "med",
      text: `E5 protections don't cover everyone. Defender for Identity, Identity Protection/PIM, and the full Purview suite apply only to E5-licensed users. Non-E5 users sit outside those controls even though the tenant "has" E5.`,
    });
  }
  if (has("e3") && has("e5")) {
    flags.push({
      severity: "med",
      text: `Uneven email protection. E3 carries Defender for Office 365 Plan 1 and E5 carries Plan 2, so E3 users lack the Plan 2 investigation and automation layer (Threat Explorer, automated investigation and response, attack simulation).`,
    });
  }
  if (
    (["basic", "standard", "premium"] as const).some(has) &&
    (["e3", "e5"] as const).some(has)
  ) {
    flags.push({
      severity: "info",
      text: `Family mix note. Running Business and Enterprise licenses in one tenant is allowed, but the 300-seat cap still applies to the Business licenses (Basic + Standard + Premium) combined.`,
    });
  }
  return flags;
}

export function licenseNotes(current: CurrentKey[]): LicenseNote[] {
  const set = current.filter((v) => v !== "unsure");
  const p1 = set.some((x) => ["premium", "e3", "e5"].includes(x));
  const notes: LicenseNote[] = [];
  for (const v of set) {
    if (v === "basic") {
      notes.push({
        name: DISPLAY.basic,
        summary:
          "Web/mobile Office only, no security layer. Fine for light or shared-device users outside your policies.",
        tag: p1
          ? { cls: "t-down", label: "likely under-licensed" }
          : { cls: "t-warn", label: "web / light users only" },
        whyFlagged: p1
          ? "Your tenant can enforce Conditional Access, which requires Entra ID P1 for every covered user. Basic has no P1. If a policy targets these users, they are out of compliance. If it does not, they are unprotected."
          : null,
      });
    } else if (v === "standard") {
      notes.push({
        name: DISPLAY.standard,
        summary: "Desktop Office, but no security layer (no CA, Intune, or Defender).",
        tag: p1
          ? { cls: "t-down", label: "likely under-licensed" }
          : { cls: "t-warn", label: "no security layer" },
        whyFlagged: p1
          ? "Same Entra ID P1 gap as Basic. Conditional Access needs P1 per user. Standard does not include it."
          : null,
      });
    } else if (v === "premium") {
      notes.push({
        name: DISPLAY.premium,
        summary:
          "Full SMB security baseline: Entra ID P1, Intune, Defender for Business, Defender for Office 365 P1.",
        tag: { cls: "t-same", label: "baseline, usually right-sized" },
        whyFlagged: null,
      });
    } else if (v === "e3") {
      notes.push({
        name: DISPLAY.e3,
        summary: "Enterprise apps + Windows Enterprise, and Entra ID P1 + Intune.",
        tag: { cls: "t-warn", label: "verify over-spend or gap" },
        whyFlagged:
          "E3 includes Defender for Endpoint Plan 1 and Defender for Office 365 Plan 1. Versus Business Premium the remaining security gap is endpoint-only: Defender for Business adds EDR-class coverage over Defender for Endpoint Plan 1. Under 300 seats E3 often costs more than Business Premium, and it earns its price at 300+ seats or for Windows Enterprise edition / 100 GB mailboxes.",
      });
    } else if (v === "e5") {
      notes.push({
        name: DISPLAY.e5,
        summary: "Top tier. Advanced security, identity governance, compliance, and voice.",
        tag: { cls: "t-warn", label: "verify usage" },
        whyFlagged:
          "The E5 premium is the advanced layer (PIM, Purview suite, Defender P2, Teams Phone). If these users are not using it, the seats are over-licensed.",
      });
    } else if (v === "o365") {
      notes.push({
        name: DISPLAY.o365,
        summary: "Office 365 apps and services only. No Microsoft 365 security or management layer.",
        tag: { cls: "t-warn", label: "no security layer" },
        whyFlagged: p1
          ? "No Entra ID P1, Intune, or Defender. Same Conditional Access compliance gap as Basic/Standard if policies target these users."
          : "Resolves toward a Microsoft 365 bundle if these users need any security or management.",
      });
    }
  }
  return notes;
}

export function lowTierPresent(current: CurrentKey[]): CurrentKey[] {
  return current.filter((v) => ["basic", "standard", "o365"].includes(v));
}

export function buildResolutionQueue(current: CurrentKey[]): ResolutionStep[] {
  const set = current.filter((v) => v !== "unsure");
  const queue: ResolutionStep[] = [];
  if (lowTierPresent(set).length) queue.push("lowtier");
  if (set.includes("e3")) queue.push("e3");
  if (set.includes("e5")) queue.push("e5");
  return queue;
}

// ── Consolidation move builders ──────────────────────────────────────────────

function move(
  fromLabel: string,
  toLabel: string,
  badge: MoveBadge,
  factors: Factor[],
  components: Component[],
  fromKey?: CurrentKey | BundleKey | null,
  toKey?: BundleKey | null,
  restored?: ReadonlySet<string>,
): ConsolidationMove {
  return {
    fromLabel,
    toLabel,
    badge,
    factors,
    components,
    fromKey: fromKey ?? null,
    toKey: toKey ?? null,
    ...(restored ? { restored } : {}),
  };
}

export function buildConsolidationMoves(
  current: CurrentKey[],
  walk: ResolveWalkState,
  e5: E5Needs,
): ConsolidationMove[] {
  const set = current.filter((v) => v !== "unsure");
  const low = lowTierPresent(set);
  const moves: ConsolidationMove[] = [];

  if (walk.lowtier === "premium") {
    const lfk: BundleKey | null =
      low.indexOf("basic") >= 0
        ? "basic"
        : low.indexOf("standard") >= 0
          ? "standard"
          : null;
    moves.push(
      move(
        low.map((v) => DISPLAY[v]).join(" + "),
        "Business Premium",
        "up",
        [
          {
            title: "No sign-in or device control today",
            why: "These plans can't run Conditional Access, Intune, or Defender.",
          },
        ],
        [
          {
            name: "Business Premium",
            why: "Lowest tier with Entra ID P1, Intune, and Defender.",
          },
        ],
        lfk,
        "premium",
      ),
    );
  } else if (walk.lowtier === "p1addon") {
    moves.push(
      move(
        low.map((v) => DISPLAY[v]).join(" + "),
        "Keep current plan + Entra ID P1 add-on",
        "addon",
        [
          {
            title: "MFA enforcement needed, not device management",
            why: "Only the sign-in gap needs closing.",
          },
        ],
        [
          { name: "Current plan", why: "Kept." },
          { name: "Entra ID P1 add-on", why: componentWhy("Entra ID P1 add-on") },
        ],
      ),
    );
  } else if (walk.lowtier === "exception") {
    moves.push(
      move(
        low.map((v) => DISPLAY[v]).join(" + "),
        "Keep as shared / kiosk accounts",
        "warn",
        [
          {
            title: "Shared or kiosk accounts only",
            why: "Not everyday staff.",
          },
        ],
        [
          {
            name: "Current plan",
            why: "Kept, excluded from Conditional Access. Keep the list short.",
          },
        ],
      ),
    );
  }

  if (set.includes("premium")) {
    moves.push(
      move(
        DISPLAY.premium,
        DISPLAY.premium,
        "same",
        [
          {
            title: "Security layer in use",
            why: "Conditional Access, Intune, and Defender are all used.",
          },
        ],
        [{ name: "Business Premium", why: "Right-sized. No change." }],
        "premium",
        "premium",
      ),
    );
  }

  if (walk.e3 === "keep") {
    moves.push(
      move(
        DISPLAY.e3,
        DISPLAY.e3,
        "same",
        [
          {
            title: "Enterprise features needed",
            why: "Windows Enterprise edition or 100 GB mailboxes.",
          },
        ],
        [{ name: "Microsoft 365 E3", why: "Kept. No change." }],
        "e3",
        "e3",
      ),
    );
  } else if (walk.e3 === "premium") {
    moves.push(
      move(
        DISPLAY.e3,
        "Business Premium",
        "down",
        [
          {
            title: "Under 300 seats",
            why: "Business Premium is available and costs less than E3.",
          },
          {
            title: "No Enterprise-only needs",
            why: "You don't need Windows Enterprise or 100 GB mailboxes.",
          },
        ],
        [
          {
            name: "Business Premium",
            why: "Adds Defender for Business endpoint coverage over E3's Defender for Endpoint Plan 1. Email is at parity; both carry Defender for Office 365 Plan 1.",
          },
        ],
        "e3",
        "premium",
      ),
    );
  } else if (walk.e3 === "keepbig") {
    moves.push(
      move(
        DISPLAY.e3,
        DISPLAY.e3,
        "same",
        [
          {
            title: "Over 300 seats",
            why: "Business Premium is unavailable above 300.",
          },
        ],
        [{ name: "Microsoft 365 E3", why: "The Enterprise floor. No change." }],
        "e3",
        "e3",
      ),
    );
  } else if (walk.e3 === "addon") {
    moves.push(
      move(
        DISPLAY.e3,
        "Microsoft 365 E3 + E5 Security add-on",
        "addon",
        [
          {
            title: "Advanced security or compliance needed",
            why: "E3's endpoint and email protection are Plan 1; the E5 Security add-on raises both to Plan 2 (MDE P2, MDO P2 with Threat Explorer and automated investigation).",
          },
        ],
        [
          { name: "Microsoft 365 E3", why: "Kept as the base." },
          { name: "E5 Security add-on", why: componentWhy("E5 Security add-on") },
        ],
        "e3",
        "e3",
      ),
    );
  }

  if (walk.e5 === "keep") {
    moves.push(
      move(
        DISPLAY.e5,
        DISPLAY.e5,
        "same",
        [
          {
            title: "Advanced security and compliance both in use",
            why: "You use the full E5 layer.",
          },
        ],
        [{ name: "Microsoft 365 E5", why: "Right-sized. No change." }],
        "e5",
        "e5",
      ),
    );
  } else if (walk.e5 === "premium") {
    moves.push(
      move(
        DISPLAY.e5,
        "Business Premium",
        "down",
        [
          {
            title: "E5 features not in use",
            why: "You're paying for advanced security, compliance, and Power BI you don't use.",
          },
          {
            title: "Under 300 seats",
            why: "Business Premium is the cheaper base.",
          },
        ],
        [
          {
            name: "Business Premium",
            why: "Keeps Conditional Access, Intune, and Defender for less.",
          },
        ],
        "e5",
        "premium",
      ),
    );
  } else if (walk.e5 === "e3") {
    moves.push(
      move(
        DISPLAY.e5,
        "Microsoft 365 E3",
        "down",
        [
          {
            title: "E5 features not in use",
            why: "The advanced layer is going unused.",
          },
          {
            title: "Over 300 seats",
            why: "Business Premium is unavailable, so E3 is the floor.",
          },
        ],
        [
          {
            name: "Microsoft 365 E3",
            why: "The Enterprise base without the E5 layer.",
          },
        ],
        "e5",
        "e3",
      ),
    );
  } else if (walk.e5 === "addon") {
    const base = walk.e5base === "premium" ? "Business Premium" : "Microsoft 365 E3";
    const toKey: BundleKey = walk.e5base === "premium" ? "premium" : "e3";
    const secSpine = e5.identity || e5.threat;
    const parts: string[] = [];
    if (secSpine) {
      parts.push(walk.e5base === "premium" ? "Defender Suite" : "E5 Security add-on");
    }
    if (e5.compliance) {
      parts.push(walk.e5base === "premium" ? "Purview Suite" : "E5 Compliance add-on");
    }
    if (e5.phone) parts.push("Teams Phone");
    if (e5.bi) parts.push("Power BI Pro");

    const restored = new Set<string>();
    if (e5.phone) restored.add("Teams Phone");
    if (e5.bi) restored.add("Power BI Pro");
    if (secSpine) {
      for (const x of [
        "Endpoint protection",
        "Email/collab protection",
        "Defender for Identity",
        "Defender for Cloud Apps",
        "Entra ID tier",
      ]) {
        restored.add(x);
      }
    }
    if (e5.compliance) {
      restored.add("Compliance / eDiscovery");
      restored.add("Information protection");
    }

    const factors: Factor[] = [];
    if (e5.phone) {
      factors.push({
        title: "Teams Phone is in use",
        why: "Standalone add-on at any tier, no full E5 needed.",
      });
    }
    if (e5.bi) {
      factors.push({
        title: "Power BI Pro is in use",
        why: "Standalone add-on, no full E5 needed.",
      });
    }
    if (secSpine) {
      factors.push({
        title: "Advanced security is in use",
        why: "Covered by an add-on, not the full E5 base.",
      });
    }
    if (e5.compliance) {
      factors.push({
        title: "Advanced compliance is in use",
        why: "Covered by an add-on, not the full E5 base.",
      });
    }
    factors.push({
      title: "The rest of E5 is unused",
      why: "So the full E5 base isn't worth its price.",
    });
    factors.push(
      walk.e5base === "premium"
        ? { title: "Under 300 seats", why: "Business Premium is the cheaper base." }
        : { title: "Over 300 seats", why: "E3 is the base above 300." },
    );

    const components: Component[] = [
      {
        name: base,
        why:
          walk.e5base === "premium"
            ? "Base license. Covers your day-to-day security."
            : "Enterprise base license.",
      },
    ];
    for (const p of parts) {
      components.push({ name: p, why: componentWhy(p) });
    }

    moves.push(
      move(
        DISPLAY.e5,
        `${base} + ${parts.join(" + ")}`,
        "addon",
        factors,
        components,
        "e5",
        toKey,
        restored,
      ),
    );
  }

  return moves;
}
