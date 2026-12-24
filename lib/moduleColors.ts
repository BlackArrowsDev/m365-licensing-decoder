/** Module identity tones — Compare / Advise / Visualize. */
export type ModuleTone = "compare" | "advise" | "visualize";

/**
 * Fill and text classes per module. Colors come from the `--module-*` tokens
 * (app/globals.css), which a theme may override. Written in full for Tailwind.
 */
const MODULE_CLASSES: Record<ModuleTone, { fill: string; ink: string; hover: string; groupHover: string }> = {
  compare: {
    fill: "bg-[var(--module-compare)]",
    ink: "text-[color:var(--module-compare-ink)]",
    hover: "hover:bg-[var(--module-compare-hover)]",
    groupHover: "group-hover:bg-[var(--module-compare-hover)]",
  },
  advise: {
    fill: "bg-[var(--module-advise)]",
    ink: "text-[color:var(--module-advise-ink)]",
    hover: "hover:bg-[var(--module-advise-hover)]",
    groupHover: "group-hover:bg-[var(--module-advise-hover)]",
  },
  visualize: {
    fill: "bg-[var(--module-visualize)]",
    ink: "text-[color:var(--module-visualize-ink)]",
    hover: "hover:bg-[var(--module-visualize-hover)]",
    groupHover: "group-hover:bg-[var(--module-visualize-hover)]",
  },
};

/**
 * Primary fill classes for module-colored actions.
 * `groupHover` is for landing cards where the whole card is the hover target.
 */
export function modulePrimaryFillClass(
  tone: ModuleTone,
  options: { groupHover?: boolean } = {},
): string {
  const classes = MODULE_CLASSES[tone];
  return `${classes.fill} ${classes.ink} ${options.groupHover ? classes.groupHover : classes.hover}`;
}

/** Fill and text classes for a module's identity mark. */
export function moduleMarkClasses(tone: ModuleTone): { fill: string; ink: string } {
  const { fill, ink } = MODULE_CLASSES[tone];
  return { fill, ink };
}
