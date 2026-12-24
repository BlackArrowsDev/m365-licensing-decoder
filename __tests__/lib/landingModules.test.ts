import { describe, it, expect } from "vitest";
import {
  getLandingModules,
  liveCtaClassName,
} from "@/lib/landingModules";
import { ADVISE_HREF, COMPARE_HREF, VISUALIZE_HREF } from "@/lib/routes";

describe("getLandingModules", () => {
  it("should list Compare, Advise, and Visualize", () => {
    const modules = getLandingModules();

    expect(modules.map((m) => m.id)).toEqual([
      "compare",
      "advise",
      "visualize",
    ]);
  });

  it("should assign green / magenta / orange module tones", () => {
    const modules = getLandingModules();
    const compare = modules.find((m) => m.id === "compare");
    const advise = modules.find((m) => m.id === "advise");
    const visualize = modules.find((m) => m.id === "visualize");

    expect(compare).toMatchObject({
      title: "Compare",
      description:
        "See two plans side by side. Features, pricing, and the risk of moving between them.",
      href: COMPARE_HREF,
      ctaLabel: "Open Compare",
      ctaTone: "compare",
      comingSoon: false,
    });
    expect(advise).toMatchObject({
      title: "Advise",
      description: "Answer a few questions. Land on the right plan.",
      href: ADVISE_HREF,
      ctaLabel: "Open Advise",
      ctaTone: "advise",
      comingSoon: false,
    });
    expect(visualize).toMatchObject({
      title: "Visualize",
      description: "See how capabilities stack across tiers.",
      href: VISUALIZE_HREF,
      ctaLabel: "Soon",
      ctaTone: "visualize",
      comingSoon: true,
    });
    expect(compare).not.toHaveProperty("imageSrc");
    expect(advise).not.toHaveProperty("imageSrc");
    expect(visualize).not.toHaveProperty("imageSrc");
  });
});

describe("liveCtaClassName", () => {
  it("should map each module tone to its fill token", () => {
    expect(liveCtaClassName("compare")).toMatch(/--module-compare/);
    expect(liveCtaClassName("advise")).toMatch(/--module-advise/);
    expect(liveCtaClassName("visualize")).toMatch(/--module-visualize/);
  });
});
