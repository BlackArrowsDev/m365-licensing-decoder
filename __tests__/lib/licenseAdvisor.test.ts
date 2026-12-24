import { describe, it, expect, beforeAll } from "vitest";
import {
  classify,
  resolve,
  scanMixedConflicts,
  buildResolutionQueue,
  buildConsolidationMoves,
  buildComparison,
  configureLicenseAdvisorData,
  emptyE5Needs,
  type Answers,
  type E5Needs,
  type LicenseAdvisorData,
} from "@/lib/licenseAdvisor";
import { loadLicenseAdvisorData } from "@/lib/licenseAdvisorData";

function e5(partial: Partial<E5Needs> = {}): E5Needs {
  return { ...emptyE5Needs(), ...partial };
}

function baseNew(overrides: Partial<Answers> = {}): Answers {
  return {
    segment: "commercial",
    entry: "new",
    scale: "le300",
    e5: emptyE5Needs(),
    current: [],
    ...overrides,
  };
}

function baseTransition(overrides: Partial<Answers> = {}): Answers {
  return {
    segment: "commercial",
    entry: "transition",
    e5: emptyE5Needs(),
    current: [],
    ...overrides,
  };
}

describe("licenseAdvisor data loading", () => {
  let data: LicenseAdvisorData;

  beforeAll(() => {
    data = loadLicenseAdvisorData();
    configureLicenseAdvisorData(data);
  });

  it("should load composition covering all five bundle keys on every row", () => {
    const keys = ["basic", "standard", "premium", "e3", "e5"] as const;
    for (const row of data.composition) {
      for (const key of keys) {
        expect(row.cells[key], `${row.service} missing ${key}`).toBeDefined();
        expect(row.cells[key].s).toMatch(/^(included|partial|none)$/);
        expect(row.cells[key].label).toBeTruthy();
      }
    }
  });

  it("should resolve decision_drivers to real composition services", () => {
    const services = new Set(data.composition.map((r) => r.service));
    for (const driver of data.decisionDrivers) {
      expect(services.has(driver), `unknown driver: ${driver}`).toBe(true);
    }
  });

  it("should expose no skip affordance on the current-licenses question", () => {
    const current = data.questions.find((q) => q.id === "current");
    expect(current).toBeDefined();
    expect(current?.skip).toBe(false);
    expect(current?.type).toBe("multi");
  });

  it("should read cell-level rank overrides from YAML (endpoint / entra / info protection)", () => {
    const endpoint = data.composition.find((r) => r.service === "Endpoint protection");
    expect(endpoint?.cells.premium.rank).toBe(1.6);
    expect(endpoint?.cells.e3.rank).toBe(1.0);

    const entra = data.composition.find((r) => r.service === "Entra ID tier");
    expect(entra?.cells.e5.rank).toBe(3);

    const info = data.composition.find((r) => r.service === "Information protection");
    expect(info?.cells.e5.rank).toBe(3);
  });
});

describe("classify", () => {
  beforeAll(() => {
    configureLicenseAdvisorData(loadLicenseAdvisorData());
  });

  it("should return new for null, new, unsure, and o365 from keys", () => {
    expect(classify(null, "premium")).toBe("new");
    expect(classify("new", "premium")).toBe("new");
    expect(classify("unsure", "premium")).toBe("new");
    expect(classify("o365", "premium")).toBe("new");
  });

  it("should return same when from and to match", () => {
    expect(classify("premium", "premium")).toBe("same");
  });

  it("should never label Business Premium → E3 as an upgrade", () => {
    expect(classify("premium", "e3")).toBe("down");
  });

  it("should label E3 → Business Premium as an upgrade", () => {
    expect(classify("e3", "premium")).toBe("up");
  });

  it("should compare generic rank otherwise", () => {
    expect(classify("basic", "standard")).toBe("up");
    expect(classify("e5", "premium")).toBe("down");
  });
});

describe("resolve — acceptance checks and harness", () => {
  beforeAll(() => {
    configureLicenseAdvisorData(loadLicenseAdvisorData());
  });

  it("should terminal comingSoon for gov / edu / nonprofit", () => {
    for (const segment of ["gov", "edu", "nonprofit"] as const) {
      const rec = resolve(baseNew({ segment }));
      expect(rec.comingSoon).toBe(true);
    }
  });

  it("S1: should recommend Business Premium for net-new SMB wanting security", () => {
    const rec = resolve(
      baseNew({
        needsSecurity: true,
        e5: e5(),
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.bundle).toBe("Business Premium");
    expect(rec.badge).toBe("new");
    expect(rec.comingSoon).toBeFalsy();
  });

  it("S2: should recommend Business Basic for micro web-only with no security", () => {
    const rec = resolve(
      baseNew({
        needsSecurity: false,
        needsDesktop: false,
      }),
    );
    expect(rec.key).toBe("basic");
    expect(rec.bundle).toBe("Business Basic");
  });

  it("S3: should recommend E5 (or BP + Defender Suite alt) when on Premium wanting more security", () => {
    const rec = resolve(
      baseTransition({
        current: ["premium"],
        intent: "gain",
        gain: "advsec",
      }),
    );
    expect(rec.key).toBe("e5");
    expect(rec.badge).toBe("up");
    expect(rec.warnings.some((w) => /E3 is an endpoint downgrade/i.test(w))).toBe(true);
    expect(rec.alts.some((a) => /Defender Suite/i.test(a))).toBe(true);
  });

  it("S4: should step E5 unused ≤300 save path down to Business Premium", () => {
    const rec = resolve(
      baseTransition({
        current: ["e5"],
        intent: "save",
        usesTop: false,
        scale: "le300",
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.badge).toBe("down");
    expect(rec.warnings.length).toBeGreaterThan(0);
  });

  it("S5: should route E3 >300 validating with advanced threat toward E5", () => {
    const rec = resolve(
      baseTransition({
        current: ["e3"],
        intent: "validate",
        scale: "gt300",
        e5: e5({ threat: true }),
      }),
    );
    expect(rec.key).toBe("e5");
    expect(rec.badge).toBe("up");
  });

  it("S6: should consolidate mixed estate with security onto Business Premium standard", () => {
    const rec = resolve(
      baseTransition({
        current: ["basic", "standard", "e3"],
        intent: "consolidate",
        needsSecurity: true,
        e5: e5(),
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.bundle).toMatch(/Business Premium/);
  });

  it("S7: should keep Business Premium when save path still uses the security layer", () => {
    const rec = resolve(
      baseTransition({
        current: ["premium"],
        intent: "save",
        usesTop: true,
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.badge).toBe("same");
  });

  it("S8: should fire Entra ID P1 gap first on a full mixed estate", () => {
    const flags = scanMixedConflicts(["basic", "standard", "premium", "e3", "e5"]);
    expect(flags[0]?.severity).toBe("hi");
    expect(flags[0]?.text).toMatch(/Entra ID P1 gap/i);
  });

  it("should surface Business Premium when validating E3 at ≤300 with no E5 needs", () => {
    const rec = resolve(
      baseTransition({
        current: ["e3"],
        intent: "validate",
        scale: "le300",
        e5: e5(),
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.badge).toBe("up");
  });

  it("should keep Teams Phone restored (not lost) for E5 → Business Premium + Teams Phone", () => {
    const moves = buildConsolidationMoves(
      ["e5"],
      { e5: "addon", e5base: "premium" },
      e5({ phone: true }),
    );
    const move = moves.find((m) => m.fromLabel.includes("E5"));
    expect(move).toBeDefined();
    expect(move?.badge).toBe("addon");
    expect(move?.toLabel).toMatch(/Teams Phone/);
    expect(move?.restored?.has("Teams Phone")).toBe(true);

    const comparison = buildComparison("e5", "premium", move?.restored);
    expect(comparison.some((r) => r.service === "Teams Phone" && r.direction === "down")).toBe(
      false,
    );
  });

  it("should name Standard/Basic alternative when net-new security is Not sure", () => {
    const rec = resolve(
      baseNew({
        needsSecurity: true,
        securityUnsure: true,
        needsDesktop: true,
        e5: e5(),
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.alts.some((a) => /Business Standard/i.test(a))).toBe(true);
  });

  it("should name Basic alternative when security unsure and web-only desktop", () => {
    const rec = resolve(
      baseNew({
        needsSecurity: true,
        securityUnsure: true,
        needsDesktop: false,
        e5: e5(),
      }),
    );
    expect(rec.key).toBe("premium");
    expect(rec.alts.some((a) => /Business Basic/i.test(a))).toBe(true);
  });

  it("should attach Teams Phone / Power BI Pro on net-new no-security addon probe", () => {
    const rec = resolve(
      baseNew({
        needsSecurity: false,
        needsDesktop: true,
        e5: e5({ phone: true, bi: true }),
      }),
    );
    expect(rec.key).toBe("standard");
    expect(rec.bundle).toBe("Business Standard + Teams Phone + Power BI Pro");
  });

  it("should recommend Business Standard for no-security with desktop apps and no add-ons", () => {
    const rec = resolve(
      baseNew({
        needsSecurity: false,
        needsDesktop: true,
      }),
    );
    expect(rec.key).toBe("standard");
    expect(rec.bundle).toBe("Business Standard");
  });

  it("should use structured factors (title/why) not flat reasons", () => {
    const rec = resolve(baseNew({ needsSecurity: true }));
    expect(rec.factors.length).toBeGreaterThan(0);
    expect(rec.factors[0]).toEqual(
      expect.objectContaining({ title: expect.any(String), why: expect.any(String) }),
    );
  });

  it("should include ranking note data for result screens", () => {
    const data = loadLicenseAdvisorData();
    expect(data.ranking).toEqual(["compliance", "security", "features", "price"]);
    expect(data.rankingNote).toMatch(/Compliance first/i);
  });
});

describe("mixed-estate engine", () => {
  beforeAll(() => {
    configureLicenseAdvisorData(loadLicenseAdvisorData());
  });

  it("should order resolution queue low-tier → e3 → e5", () => {
    expect(buildResolutionQueue(["basic", "e5", "e3", "standard"])).toEqual([
      "lowtier",
      "e3",
      "e5",
    ]);
  });

  it("should skip absent groups in the resolution queue", () => {
    expect(buildResolutionQueue(["premium", "e3"])).toEqual(["e3"]);
  });

  it("should emit consolidation moves with fromKey, toKey, badge, factors, components, restored", () => {
    const moves = buildConsolidationMoves(
      ["basic", "premium", "e3"],
      { lowtier: "premium", e3: "premium" },
      e5(),
    );
    expect(moves.length).toBeGreaterThanOrEqual(2);
    for (const move of moves) {
      expect(move.fromLabel).toBeTruthy();
      expect(move.toLabel).toBeTruthy();
      expect(["up", "down", "same", "addon", "warn"]).toContain(move.badge);
      expect(move.factors.length).toBeGreaterThan(0);
      expect(move.components.length).toBeGreaterThan(0);
    }
    const e3Move = moves.find((m) => m.fromKey === "e3");
    expect(e3Move?.toKey).toBe("premium");
    expect(e3Move?.badge).toBe("down");
  });

  it("should flag device-management gap after the P1 hard stop", () => {
    const flags = scanMixedConflicts(["basic", "premium"]);
    expect(flags[0]?.severity).toBe("hi");
    expect(flags.some((f) => f.severity === "med" && /Device management gap/i.test(f.text))).toBe(
      true,
    );
  });
});

describe("buildComparison", () => {
  beforeAll(() => {
    configureLicenseAdvisorData(loadLicenseAdvisorData());
  });

  it("should treat endpoint Premium → E3 as a loss via cell rank override", () => {
    const rows = buildComparison("premium", "e3");
    const endpoint = rows.find((r) => r.service === "Endpoint protection");
    expect(endpoint?.direction).toBe("down");
  });

  it("should skip comparison rows for restored workloads", () => {
    const rows = buildComparison("e5", "premium", new Set(["Teams Phone", "Power BI Pro"]));
    expect(rows.some((r) => r.service === "Teams Phone")).toBe(false);
    expect(rows.some((r) => r.service === "Power BI Pro")).toBe(false);
  });
});
