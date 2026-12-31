import { describe, it, expect } from "vitest";
import {
  INCLUSION_BADGE_CLASSES,
  type InclusionBadgeKind,
} from "@/lib/categoryRowSummary";
import {
  IMPACT_PILL,
  INCLUSION_FILL,
  MUTED_PILL_MIX_PERCENT,
  SOLID_FILL,
  SOLID_FILL_FOREGROUND,
  SOLID_FILL_LABEL,
  SOLID_PILL,
  THEME_PILL,
} from "@/lib/solidFill";

const KINDS: InclusionBadgeKind[] = [
  "included",
  "partial",
  "read-only",
  "reduced",
  "addon",
  "not-included",
  "included-limited",
  "entra-plan1",
];

const SUCCESS_PILL = "border border-success bg-success text-ink-on-success";
const WARNING_PILL = "border border-warning bg-warning text-ink-on-warning";
const DANGER_PILL = "border border-danger bg-danger text-ink-on-danger";
const INFO_PILL = "border border-line-blue bg-line-blue text-line-blue-ink";
const ADVISE_PILL = "border border-line-purple bg-line-purple text-line-purple-ink";
const INCLUDED_PILL =
  "border border-[var(--brand-fill)] bg-[var(--brand-fill)] text-[color:var(--brand-fill-ink)]";
const PARTIAL_PILL =
  "border border-[color-mix(in_srgb,var(--foreground)_40%,var(--border))] bg-surface text-foreground";

describe("inclusion badge solid fills", () => {
  it("should not use a transparent fill on any kind", () => {
    for (const kind of KINDS) {
      expect(INCLUSION_BADGE_CLASSES[kind]).not.toMatch(/bg-transparent/);
    }
  });

  it("should use the theme brand fill for included and entra", () => {
    expect(INCLUSION_BADGE_CLASSES.included).toBe(INCLUDED_PILL);
    expect(INCLUSION_BADGE_CLASSES["entra-plan1"]).toBe(INCLUDED_PILL);
    expect(INCLUSION_FILL.included).toBe("var(--brand-fill)");
    expect(INCLUSION_BADGE_CLASSES.included).not.toMatch(/success|semantic-success/);
  });

  it("should keep partial text on the surface fill for theme contrast", () => {
    expect(INCLUSION_BADGE_CLASSES.partial).toBe(PARTIAL_PILL);
    expect(INCLUSION_BADGE_CLASSES["read-only"]).toBe(PARTIAL_PILL);
    expect(INCLUSION_BADGE_CLASSES.reduced).toBe(PARTIAL_PILL);
    expect(INCLUSION_BADGE_CLASSES["included-limited"]).toBe(PARTIAL_PILL);
    expect(INCLUSION_FILL.partial).toBe("var(--surface)");
    expect(INCLUSION_BADGE_CLASSES.partial).toContain("bg-surface");
    expect(INCLUSION_BADGE_CLASSES.partial).toContain("text-foreground");
    expect(INCLUSION_BADGE_CLASSES.partial).not.toMatch(
      /warning|semantic-warning|color-mix\(in_srgb,var\(--foreground\)_18%/,
    );
  });

  it("should use the line-blue token classes for the add-on badge", () => {
    expect(INCLUSION_BADGE_CLASSES.addon).toBe(INFO_PILL);
    expect(INCLUSION_FILL.addon).toBe("var(--line-blue)");
    expect(SOLID_FILL_FOREGROUND.info).toBe("var(--line-blue-ink)");
  });

  it("should mute Not Included as an opaque mix of the neutral token", () => {
    const classes = INCLUSION_BADGE_CLASSES["not-included"];
    expect(classes).toContain(
      `color-mix(in_srgb,var(--semantic-neutral)_${MUTED_PILL_MIX_PERCENT}%,var(--surface))`,
    );
    expect(classes).toMatch(/text-muted-foreground/);
    expect(classes).not.toMatch(/bg-transparent/);
    expect(INCLUSION_FILL.notIncluded).toBe("var(--semantic-neutral)");
    expect(SOLID_FILL_FOREGROUND.muted).toBe("var(--muted-foreground)");
  });
});

describe("SOLID_PILL", () => {
  it("should not use a transparent fill on any shared pill token", () => {
    for (const className of Object.values(SOLID_PILL)) {
      expect(className).not.toMatch(/bg-transparent/);
    }
  });

  it("should use ink token classes on the success, warning, and danger fills", () => {
    expect(SOLID_PILL.success).toBe(SUCCESS_PILL);
    expect(SOLID_PILL.warning).toBe(WARNING_PILL);
    expect(SOLID_PILL.danger).toBe(DANGER_PILL);
    expect(SOLID_FILL_LABEL.success).toBe("var(--ink-on-success)");
    expect(SOLID_FILL_LABEL.warning).toBe("var(--ink-on-warning)");
    expect(SOLID_FILL_LABEL.danger).toBe("var(--ink-on-danger)");
  });

  it("should use line token classes for info and advise", () => {
    expect(SOLID_PILL.info).toBe(INFO_PILL);
    expect(SOLID_PILL.advise).toBe(ADVISE_PILL);
    expect(SOLID_FILL.info).toBe("var(--line-blue)");
    expect(SOLID_FILL.advise).toBe("var(--line-purple)");
  });

  it("should use the muted tile classes for muted, purple, and accent", () => {
    expect(SOLID_PILL.purple).toBe(SOLID_PILL.muted);
    expect(SOLID_PILL.accent).toBe(SOLID_PILL.muted);
    expect(SOLID_PILL.muted).toContain("var(--semantic-neutral)");
    expect(SOLID_PILL.muted).toContain("text-muted-foreground");
    expect(SOLID_PILL.accent).not.toContain("#");
    expect(SOLID_FILL.purple).toBe("var(--semantic-neutral)");
  });

  it("should use the danger ink token on the critical pill", () => {
    expect(SOLID_PILL.critical).toBe(DANGER_PILL);
    expect(SOLID_FILL.critical).toBe("var(--semantic-danger)");
    expect(SOLID_FILL.danger).toBe("var(--semantic-danger)");
    expect(SOLID_FILL.calloutWarning).toBe("var(--semantic-warning)");
    expect(SOLID_FILL.warning).toBe("var(--semantic-warning)");
    expect(SOLID_FILL.success).toBe("var(--semantic-success)");
  });

  it("should not keep the retired amber yellow fill", () => {
    expect(SOLID_PILL).not.toHaveProperty("yellow");
    expect(SOLID_FILL).not.toHaveProperty("yellow");
  });
});

describe("IMPACT_PILL", () => {
  it("should map impact severity and kind onto the theme fills", () => {
    expect(IMPACT_PILL.critical).toBe(THEME_PILL.included);
    expect(IMPACT_PILL.breaking).toBe(THEME_PILL.included);
    expect(IMPACT_PILL.high).toBe(THEME_PILL.partial);
    expect(IMPACT_PILL.downgrade).toBe(THEME_PILL.partial);
    expect(IMPACT_PILL.regression).toBe(THEME_PILL.partial);
    expect(IMPACT_PILL.medium).toBe(THEME_PILL.quiet);
    expect(IMPACT_PILL.low).toBe(SOLID_PILL.muted);
    expect(IMPACT_PILL.critical).not.toMatch(/danger|warning/);
    expect(IMPACT_PILL.high).not.toMatch(/danger|warning/);
  });
});
