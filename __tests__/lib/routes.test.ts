import { describe, it, expect } from "vitest";
import {
  ADVISE_HREF,
  COMPARE_HREF,
  DEFAULT_MIGRATION_PATH,
  HOME_HREF,
  LEGACY_PLAN_VISUALIZER_HREF,
  STATIC_LEGACY_REDIRECTS,
  VISUALIZE_HREF,
} from "@/lib/routes";

describe("routes", () => {
  it("should point Home, Compare, Advise, and Visualize at dedicated slugs", () => {
    expect(HOME_HREF).toBe("/");
    expect(COMPARE_HREF).toBe("/compare");
    expect(ADVISE_HREF).toBe("/advise");
    expect(VISUALIZE_HREF).toBe("/visualize");
  });

  it("should keep the default migration pair path", () => {
    expect(DEFAULT_MIGRATION_PATH).toBe("/migrate/business-basic/e3");
  });

  it("should redirect the legacy plan visualizer slug to Visualize", () => {
    expect(LEGACY_PLAN_VISUALIZER_HREF).toBe("/plan-visualizer");
    expect(STATIC_LEGACY_REDIRECTS).toEqual([
      { from: "/plan-visualizer", to: "/visualize", status: 308 },
    ]);
  });
});
