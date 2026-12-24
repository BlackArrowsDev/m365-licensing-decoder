/**
 * Validated 2026-07-16 — July 2026 Intune redistribution.
 *
 * Microsoft Learn (What's new / advanced capabilities): EMS E3 (included with
 * Microsoft 365 E3) receives Remote Help, Advanced Analytics, and Intune Plan 2
 * (Tunnel for MAM, FOTA, specialty devices). E5 receives those plus EPM, Cloud
 * PKI, Enterprise App Management, and Security Copilot.
 *
 * Source: learn.microsoft.com/intune/whats-new (Advanced Intune capabilities
 * are being added to Microsoft 365 E3 and E5).
 */
import { describe, it, expect, beforeEach } from "vitest";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import { computeDiff } from "@/lib/diff";
import { getResearchCallouts } from "@/lib/transitionResearch";
import {
  buildRowCueLookup,
  rowCueLookupKey,
  resetTransitionAdvisoryCacheForTests,
} from "@/lib/transitionAdvisoryConfig";

const PLAN2_INTUNE_IDS = [
  "intune-remote-help",
  "intune-advanced-analytics",
  "intune-tunnel-mam",
  "intune-fota",
  "intune-specialty-devices",
] as const;

const E5_ONLY_IDS = [
  "endpoint-privilege-management",
  "cloud-pki",
  "enterprise-app-management",
  "security-copilot",
] as const;

describe("Intune Plan 2 + E5-only capabilities (validated 2026-07-16)", () => {
  const plans = loadAllPlans();
  const e3 = plans.find((p) => p.id === "e3");
  const e5 = plans.find((p) => p.id === "e5");
  const e3ById = new Map((e3?.features ?? []).map((f) => [f.id, f]));
  const e5ById = new Map((e5?.features ?? []).map((f) => [f.id, f]));

  it("encodes the five Intune Plan 2 capabilities on both E3 and E5 at tier plan2", () => {
    for (const id of PLAN2_INTUNE_IDS) {
      for (const [label, byId] of [
        ["e3", e3ById],
        ["e5", e5ById],
      ] as const) {
        const feature = byId.get(id);
        expect(feature, `${id} missing from ${label}.yaml`).toBeDefined();
        expect(feature?.tier, `${id} tier on ${label}`).toBe("plan2");
        expect(feature?.category, `${id} category on ${label}`).toBe("intune");
      }
    }
  });

  it("keeps basic Endpoint Analytics at Plan 1 on both E3 and E5", () => {
    expect(e3ById.get("intune-endpoint-analytics")?.tier).toBe("plan1");
    expect(e5ById.get("intune-endpoint-analytics")?.tier).toBe("plan1");
    expect(e3ById.get("intune-advanced-analytics")?.tier).toBe("plan2");
    expect(e5ById.get("intune-advanced-analytics")?.tier).toBe("plan2");
  });

  it("adds the four E5-only capabilities on E5 only, not on E3", () => {
    for (const id of E5_ONLY_IDS) {
      expect(e3ById.get(id), `${id} must not appear on e3`).toBeUndefined();
      const feature = e5ById.get(id);
      expect(feature, `${id} missing from e5.yaml`).toBeDefined();
      expect(feature?.tier, `${id} tier`).toBe("e5");
    }
    expect(e5ById.get("endpoint-privilege-management")?.category).toBe("intune");
    expect(e5ById.get("cloud-pki")?.category).toBe("intune");
    expect(e5ById.get("enterprise-app-management")?.category).toBe("intune");
    expect(e5ById.get("security-copilot")?.category).toBe("defender");
  });

  it("does not invent Plan 2 gains or losses on E3 ↔ E5 diffs", () => {
    const tiers = loadTiers();
    const up = computeDiff(e3!, e5!, tiers);
    const down = computeDiff(e5!, e3!, tiers);

    for (const id of PLAN2_INTUNE_IDS) {
      const gained = up.features.find((f) => f.feature.id === id);
      const lost = down.features.find((f) => f.feature.id === id);
      expect(gained?.status, `${id} on E3→E5`).toBe("unchanged");
      expect(lost?.status, `${id} on E5→E3`).toBe("unchanged");
    }

    for (const id of E5_ONLY_IDS) {
      expect(up.features.find((f) => f.feature.id === id)?.status).toBe("gained");
      expect(down.features.find((f) => f.feature.id === id)?.status).toBe("lost");
    }
  });

  it("does not claim Intune Plan 2 arrives or leaves in E3 ↔ E5 advisory bullets", () => {
    for (const [from, to] of [
      ["e3", "e5"],
      ["e5", "e3"],
    ] as const) {
      const prose = getResearchCallouts(from, to)
        .flatMap((c) => [c.body, ...(c.bullets ?? [])])
        .join("\n");
      // False deltas previously claimed Plan 2 "arrives on E5" / "drops back to Plan 1".
      expect(prose, `${from}→${to}`).not.toMatch(
        /Intune Plan 2 (arrives on E5|drops back to Plan 1)/i,
      );
      expect(prose, `${from}→${to}`).toMatch(
        /Endpoint Privilege Management|Microsoft Cloud PKI|Enterprise App Management|Security Copilot/i,
      );
    }
  });

  it("carries the exact Security Copilot allocation limits", () => {
    const limits = Object.values(e5ById.get("security-copilot")?.limits ?? {}).join(
      " | ",
    );
    expect(limits).toContain("400 SCU/month per 1,000 paid user licenses");
    expect(limits).toContain("10,000 SCU/month");
    expect(limits).toContain("$6 USD/SCU");
  });

  it("carries the exact Enterprise App Management update SLO", () => {
    const limits = Object.values(
      e5ById.get("enterprise-app-management")?.limits ?? {},
    ).join(" | ");
    expect(limits).toMatch(/80.90%.*24h|24h.*80.90%/);
    expect(limits).toContain("Windows 10/11");
  });

  it("does NOT invent an INTUNE_P2 service-plan string or a Cloud PKI CA-count number", () => {
    const dump = JSON.stringify({ e3, e5 });
    expect(dump).not.toContain("INTUNE_P2");
    const pki = e5ById.get("cloud-pki");
    // CA-count limits are flagged unconfirmed in research — no number encoded.
    expect(JSON.stringify(pki?.limits ?? {})).not.toMatch(
      /\b\d+\s*(CAs?|certificate authorities)/i,
    );
  });

  describe("E5 → E3 loss cues merge from feature-impacts.yaml", () => {
    beforeEach(() => resetTransitionAdvisoryCacheForTests());

    const e5OnlyExpected: Record<
      string,
      { severity: string; impactType: string; note: RegExp }
    > = {
      "endpoint-privilege-management": {
        severity: "high",
        impactType: "mixed",
        note: /elevat/i,
      },
      "cloud-pki": { severity: "low", impactType: "admin", note: /PKI|certificate/i },
      "enterprise-app-management": {
        severity: "low",
        impactType: "admin",
        note: /Enterprise App/i,
      },
      "security-copilot": {
        severity: "medium",
        impactType: "admin",
        note: /Security Copilot|SCU/i,
      },
    };

    it("provides a when-lost cue for every E5-only capability with the validated severity and facing", () => {
      const lookup = buildRowCueLookup("e5", "e3");
      for (const [id, exp] of Object.entries(e5OnlyExpected)) {
        const cue = lookup[rowCueLookupKey(id, "lost")];
        expect(cue, `${id} missing when-lost cue`).toBeDefined();
        expect(cue?.severity, `${id} severity`).toBe(exp.severity);
        expect(cue?.impactType, `${id} impactType`).toBe(exp.impactType);
        const prose = `${cue?.adminFacingNote ?? ""} ${cue?.userFacingNote ?? ""}`;
        expect(prose, `${id} note`).toMatch(exp.note);
      }
    });

    it("still publishes Plan 2 when-lost cues for non-E3/E5 transitions (library retained)", () => {
      const lookup = buildRowCueLookup("e5", "business-premium");
      expect(lookup[rowCueLookupKey("intune-remote-help", "lost")]?.severity).toBe(
        "high",
      );
      expect(
        lookup[rowCueLookupKey("intune-advanced-analytics", "lost")]?.severity,
      ).toBe("low");
    });

    it("classifies no E5-only capability as critical (no data loss on removal)", () => {
      const lookup = buildRowCueLookup("e5", "e3");
      for (const id of E5_ONLY_IDS) {
        const cue = lookup[rowCueLookupKey(id, "lost")];
        expect(cue?.severity, `${id} must not be critical`).not.toBe("critical");
      }
    });
  });
});
