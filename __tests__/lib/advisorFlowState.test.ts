import { describe, it, expect } from "vitest";
import {
  answersForEntry,
  multiSelectedFromAnswers,
  multiSelectedFromE5Needs,
} from "@/lib/advisorFlowState";
import { emptyE5Needs, type Answers } from "@/lib/licenseAdvisor";

function baseAnswers(overrides: Partial<Answers> = {}): Answers {
  return {
    segment: "commercial",
    entry: "new",
    e5: emptyE5Needs(),
    current: [],
    ...overrides,
  };
}

describe("multiSelectedFromE5Needs", () => {
  it("should map enabled E5 flags to option values", () => {
    const selected = multiSelectedFromE5Needs({
      identity: true,
      threat: false,
      compliance: true,
      phone: true,
      bi: false,
    });

    expect([...selected].sort()).toEqual(["compliance", "identity", "phone"]);
  });
});

describe("multiSelectedFromAnswers", () => {
  it("should rehydrate current licenses from answers", () => {
    const selected = multiSelectedFromAnswers(
      "current",
      baseAnswers({ current: ["premium", "e3"] }),
    );

    expect([...selected].sort()).toEqual(["e3", "premium"]);
  });

  it("should rehydrate add-on selections from answers", () => {
    const selected = multiSelectedFromAnswers(
      "addon",
      baseAnswers({
        e5: { identity: false, threat: false, compliance: false, phone: true, bi: true },
      }),
    );

    expect([...selected].sort()).toEqual(["bi", "phone"]);
  });

  it("should rehydrate advanced needs screens from answers", () => {
    const answers = baseAnswers({
      e5: { identity: true, threat: true, compliance: false, phone: false, bi: false },
    });

    expect([...multiSelectedFromAnswers("e5_needs", answers)].sort()).toEqual([
      "identity",
      "threat",
    ]);
    expect([...multiSelectedFromAnswers("validate_e5", answers)].sort()).toEqual([
      "identity",
      "threat",
    ]);
  });

  it("should return an empty set for non-multi screens", () => {
    expect(multiSelectedFromAnswers("scale", baseAnswers())).toEqual(new Set());
  });
});

describe("answersForEntry", () => {
  it("should only patch entry when the path does not change", () => {
    expect(answersForEntry("new", "new")).toEqual({ entry: "new" });
    expect(answersForEntry("transition", "transition")).toEqual({ entry: "transition" });
  });

  it("should clear path-specific answers when switching to net-new", () => {
    const patch = answersForEntry("new", "transition");

    expect(patch).toEqual({
      entry: "new",
      scale: undefined,
      needsSecurity: undefined,
      securityUnsure: undefined,
      needsDesktop: undefined,
      current: [],
      intent: undefined,
      usesTop: undefined,
      gain: undefined,
      e5: emptyE5Needs(),
    });
  });

  it("should clear path-specific answers when switching to transition", () => {
    const patch = answersForEntry("transition", "new");

    expect(patch).toEqual({
      entry: "transition",
      scale: undefined,
      needsSecurity: undefined,
      securityUnsure: undefined,
      needsDesktop: undefined,
      current: [],
      intent: undefined,
      usesTop: undefined,
      gain: undefined,
      e5: emptyE5Needs(),
    });
  });
});
