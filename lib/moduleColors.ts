import { LINE_CLASSES, MODULE_LINES } from "@/lib/lineIdentity";

/** Module identity tones — Compare / Advise / Visualize. */
export type ModuleTone = "compare" | "advise" | "visualize";

/**
 * Primary fill classes for module-colored actions.
 * `groupHover` is for landing cards where the whole card is the hover target.
 */
export function modulePrimaryFillClass(
  tone: ModuleTone,
  options: { groupHover?: boolean } = {},
): string {
  const hoverPrefix = options.groupHover ? "group-hover" : "hover";

  switch (tone) {
    case "compare":
      return `bg-[var(--module-compare)] ${LINE_CLASSES[MODULE_LINES.compare].ink} ${hoverPrefix}:bg-[var(--module-compare-hover)]`;
    case "advise":
      return `bg-[var(--module-advise)] ${LINE_CLASSES[MODULE_LINES.advise].ink} ${hoverPrefix}:bg-[var(--module-advise-hover)]`;
    case "visualize":
      return `bg-[var(--module-visualize)] ${LINE_CLASSES[MODULE_LINES.visualize].ink} ${hoverPrefix}:bg-[var(--module-visualize-hover)]`;
  }
}
