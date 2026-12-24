import { describe, it, expect } from "vitest";
import {
  NO_RISK_PROFILES_SELECTED,
  matchesRiskProfile,
  filterDiffsByRiskProfiles,
  riskProfileDotClass,
  riskProfileTextClass,
  type RiskProfileVisibility,
} from "@/lib/riskProfileFilter";
import type { FeatureDiff } from "@/lib/types";

function diff(status: FeatureDiff["status"], id = "f"): FeatureDiff {
  return {
    feature: { id, name: id, category: "email", tier: "plan1" },
    status,
  };
}

describe("matchesRiskProfile", () => {
  it("should map lost to breaking", () => {
    expect(matchesRiskProfile("lost")).toBe("breaking");
  });

  it("should map downgraded to downgrade", () => {
    expect(matchesRiskProfile("downgraded")).toBe("downgrade");
  });

  it("should map gained and upgraded to addition", () => {
    expect(matchesRiskProfile("gained")).toBe("addition");
    expect(matchesRiskProfile("upgraded")).toBe("addition");
  });

  it("should map changed to limitsDiffer and unchanged to noChange", () => {
    expect(matchesRiskProfile("changed")).toBe("limitsDiffer");
    expect(matchesRiskProfile("unchanged")).toBe("noChange");
  });
});

describe("riskProfileDotClass", () => {
  it("should use legend colors for each risk profile", () => {
    expect(riskProfileDotClass("breaking")).toBe("bg-danger");
    expect(riskProfileDotClass("downgrade")).toBe("bg-warning");
    expect(riskProfileDotClass("addition")).toBe("bg-success");
    expect(riskProfileDotClass("limitsDiffer")).toBe("bg-neutral");
    expect(riskProfileDotClass("noChange")).toBe("bg-neutral");
  });

  it("should color a diff status the same as its risk profile", () => {
    expect(riskProfileDotClass(matchesRiskProfile("lost"))).toBe("bg-danger");
    expect(riskProfileDotClass(matchesRiskProfile("downgraded"))).toBe("bg-warning");
    expect(riskProfileDotClass(matchesRiskProfile("gained"))).toBe("bg-success");
    expect(riskProfileDotClass(matchesRiskProfile("upgraded"))).toBe("bg-success");
    expect(riskProfileDotClass(matchesRiskProfile("changed"))).toBe("bg-neutral");
    expect(riskProfileDotClass(matchesRiskProfile("unchanged"))).toBe("bg-neutral");
  });
});

describe("riskProfileTextClass", () => {
  it("should use the same hue family as the legend dots for Difference text", () => {
    expect(riskProfileTextClass("breaking")).toBe("text-status-danger-text");
    expect(riskProfileTextClass("downgrade")).toBe("text-status-warning-text");
    expect(riskProfileTextClass("addition")).toBe("text-status-success-text");
    expect(riskProfileTextClass("limitsDiffer")).toBe("text-status-neutral-text");
    expect(riskProfileTextClass("noChange")).toBe("text-status-neutral-text");
  });

  it("should keep downgrade on the warning text token", () => {
    expect(riskProfileTextClass(matchesRiskProfile("downgraded"))).toBe(
      "text-status-warning-text",
    );
    expect(riskProfileTextClass(matchesRiskProfile("downgraded"))).not.toBe(
      "text-status-danger-text",
    );
  });
});

describe("filterDiffsByRiskProfiles", () => {
  const mixed: FeatureDiff[] = [
    diff("lost", "a"),
    diff("downgraded", "b"),
    diff("gained", "c"),
    diff("upgraded", "d"),
    diff("changed", "e"),
    diff("unchanged", "f"),
  ];

  it("should keep every row when no risk profiles are selected", () => {
    expect(filterDiffsByRiskProfiles(mixed, NO_RISK_PROFILES_SELECTED)).toEqual(mixed);
  });

  it("should show only breaking rows when breaking is selected", () => {
    const visibility: RiskProfileVisibility = {
      ...NO_RISK_PROFILES_SELECTED,
      breaking: true,
    };
    const result = filterDiffsByRiskProfiles(mixed, visibility);
    expect(result.map((d) => d.feature.id)).toEqual(["a"]);
  });

  it("should show only downgrade rows when downgrade is selected", () => {
    const visibility: RiskProfileVisibility = {
      ...NO_RISK_PROFILES_SELECTED,
      downgrade: true,
    };
    const result = filterDiffsByRiskProfiles(mixed, visibility);
    expect(result.map((d) => d.feature.id)).toEqual(["b"]);
  });

  it("should show gained and upgraded rows when addition is selected", () => {
    const visibility: RiskProfileVisibility = {
      ...NO_RISK_PROFILES_SELECTED,
      addition: true,
    };
    const result = filterDiffsByRiskProfiles(mixed, visibility);
    expect(result.map((d) => d.feature.id)).toEqual(["c", "d"]);
  });

  it("should show only unchanged rows when noChange is selected", () => {
    const visibility: RiskProfileVisibility = {
      ...NO_RISK_PROFILES_SELECTED,
      noChange: true,
    };
    const result = filterDiffsByRiskProfiles(mixed, visibility);
    expect(result.map((d) => d.feature.id)).toEqual(["f"]);
  });

  it("should show only changed rows when limitsDiffer is selected", () => {
    const visibility: RiskProfileVisibility = {
      ...NO_RISK_PROFILES_SELECTED,
      limitsDiffer: true,
    };
    const result = filterDiffsByRiskProfiles(mixed, visibility);
    expect(result.map((d) => d.feature.id)).toEqual(["e"]);
  });

  it("should keep every row when all risk profiles are off", () => {
    const visibility: RiskProfileVisibility = {
      breaking: false,
      downgrade: false,
      addition: false,
      limitsDiffer: false,
      noChange: false,
    };
    expect(filterDiffsByRiskProfiles(mixed, visibility)).toEqual(mixed);
  });
});
