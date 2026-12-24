import { describe, it, expect } from "vitest";
import {
  mergeOfficeAccessPublisherDiffs,
  mergeProductivityDisplayDiffs,
  OFFICE_ACCESS_FEATURE_ID,
  OFFICE_PUBLISHER_FEATURE_ID,
  OFFICE_ACCESS_PUBLISHER_MERGED_ID,
  sortProductivityFeatureDiffs,
} from "@/lib/officeAccessPublisherMerge";
import type { FeatureDiff } from "@/lib/types";

describe("mergeOfficeAccessPublisherDiffs", () => {
  it("should merge access and publisher into one row with mergedFrom cues", () => {
    const access: FeatureDiff = {
      feature: {
        id: OFFICE_ACCESS_FEATURE_ID,
        name: "Access",
        category: "productivity",
        tier: "standard",
      },
      status: "gained",
    };
    const publisher: FeatureDiff = {
      feature: {
        id: OFFICE_PUBLISHER_FEATURE_ID,
        name: "Publisher",
        category: "productivity",
        tier: "standard",
      },
      status: "gained",
    };
    const other: FeatureDiff = {
      feature: { id: "office-web", name: "Web", category: "productivity", tier: "basic" },
      status: "unchanged",
      targetFeature: {
        id: "office-web",
        name: "Web",
        category: "productivity",
        tier: "basic",
      },
    };
    const merged = mergeOfficeAccessPublisherDiffs([publisher, other, access]);
    expect(merged).toHaveLength(2);
    const combined = merged.find((d) => d.feature.id === OFFICE_ACCESS_PUBLISHER_MERGED_ID);
    expect(combined?.feature.name).toBe("Access & Publisher (PC only)");
    expect(combined?.status).toBe("gained");
    expect(combined?.mergedFrom).toEqual([access, publisher]);
  });

  it("should leave diffs unchanged when one of the pair is missing", () => {
    const onlyAccess: FeatureDiff = {
      feature: {
        id: OFFICE_ACCESS_FEATURE_ID,
        name: "Access",
        category: "productivity",
        tier: "standard",
      },
      status: "gained",
    };
    expect(mergeOfficeAccessPublisherDiffs([onlyAccess])).toEqual([onlyAccess]);
  });
});

describe("sortProductivityFeatureDiffs", () => {
  it("should order Office Applications rows: desktop, web, bookings, then access/publisher/merged", () => {
    const desktop: FeatureDiff = {
      feature: { id: "office-desktop", name: "Z Desktop", category: "productivity", tier: "standard" },
      status: "unchanged",
      targetFeature: {
        id: "office-desktop",
        name: "Z Desktop",
        category: "productivity",
        tier: "standard",
      },
    };
    const web: FeatureDiff = {
      feature: { id: "office-web", name: "A Web", category: "productivity", tier: "basic" },
      status: "unchanged",
      targetFeature: {
        id: "office-web",
        name: "A Web",
        category: "productivity",
        tier: "basic",
      },
    };
    const bookings: FeatureDiff = {
      feature: { id: "bookings", name: "Bookings", category: "productivity", tier: "standard" },
      status: "unchanged",
      targetFeature: {
        id: "bookings",
        name: "Bookings",
        category: "productivity",
        tier: "standard",
      },
    };
    const merged: FeatureDiff = {
      feature: {
        id: OFFICE_ACCESS_PUBLISHER_MERGED_ID,
        name: "Access & Publisher (PC only)",
        category: "productivity",
        tier: "standard",
      },
      status: "unchanged",
      targetFeature: {
        id: OFFICE_ACCESS_PUBLISHER_MERGED_ID,
        name: "Access & Publisher (PC only)",
        category: "productivity",
        tier: "standard",
      },
    };
    const shuffled = [merged, bookings, web, desktop];
    expect(sortProductivityFeatureDiffs(shuffled).map((d) => d.feature.id)).toEqual([
      "office-desktop",
      "office-web",
      "bookings",
      OFFICE_ACCESS_PUBLISHER_MERGED_ID,
    ]);
  });
});

describe("mergeProductivityDisplayDiffs", () => {
  it("should only merge in productivity category", () => {
    const access: FeatureDiff = {
      feature: {
        id: OFFICE_ACCESS_FEATURE_ID,
        name: "Access",
        category: "productivity",
        tier: "standard",
      },
      status: "gained",
    };
    const publisher: FeatureDiff = {
      feature: {
        id: OFFICE_PUBLISHER_FEATURE_ID,
        name: "Publisher",
        category: "productivity",
        tier: "standard",
      },
      status: "gained",
    };
    expect(mergeProductivityDisplayDiffs("email", [access, publisher])).toHaveLength(2);
    expect(mergeProductivityDisplayDiffs("productivity", [access, publisher])).toHaveLength(1);
  });
});
