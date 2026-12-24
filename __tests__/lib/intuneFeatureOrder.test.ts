import { describe, it, expect } from "vitest";
import { sortIntuneFeatureDiffs } from "@/lib/intuneFeatureOrder";
import type { FeatureDiff } from "@/lib/types";

function diff(id: string, tier: string): FeatureDiff {
  return {
    feature: { id, name: id, category: "intune", tier },
    status: "lost",
  };
}

describe("sortIntuneFeatureDiffs", () => {
  it("orders the additive Plan 2 / E5 Intune capabilities after the Plan 1 capabilities", () => {
    const input = [
      diff("endpoint-privilege-management", "e5"),
      diff("intune-advanced-analytics", "plan2"),
      diff("intune-remote-help", "plan2"),
      diff("intune-endpoint-analytics", "plan1"),
      diff("intune-mdm", "plan1"),
    ];

    const order = sortIntuneFeatureDiffs(input).map((d) => d.feature.id);

    // Plan 1 anchors come first, in their canonical order.
    expect(order.indexOf("intune-mdm")).toBeLessThan(
      order.indexOf("intune-endpoint-analytics"),
    );
    // Plan 1 precedes the additive Plan 2 capabilities.
    expect(order.indexOf("intune-endpoint-analytics")).toBeLessThan(
      order.indexOf("intune-remote-help"),
    );
    // Plan 2 capabilities precede the E5-only Intune Suite capabilities.
    expect(order.indexOf("intune-advanced-analytics")).toBeLessThan(
      order.indexOf("endpoint-privilege-management"),
    );
  });
});
