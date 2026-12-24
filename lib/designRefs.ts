import type { DesignMd, DesignTypeStyle } from "./designMd";

/** A DESIGN.md component with its "{colors.x}"-style references replaced by values. */
export interface ResolvedComponent {
  background?: string;
  text?: string;
  borderColor?: string;
  radius?: string;
  padding?: string;
  height?: string;
  shadow?: string;
  typography?: DesignTypeStyle;
}

const REF = /\{(colors|rounded|spacing)\.([^{}]+)\}/g;
const TYPOGRAPHY_REF = /^\{typography\.([^{}]+)\}$/;

/**
 * Replaces every "{colors.x}", "{rounded.x}" or "{spacing.x}" in a value.
 * Returns undefined when a reference points at a token the file does not define.
 */
export function resolveTokenRefs(design: DesignMd, value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  let isMissing = false;
  const resolved = value.replace(REF, (_, group: "colors" | "rounded" | "spacing", key: string) => {
    const found = design[group][key.trim()];
    if (found === undefined) isMissing = true;
    return found ?? "";
  });
  return isMissing ? undefined : resolved.trim();
}

/** Looks up "{typography.button}" (or a bare style name) in the typography block. */
export function resolveTypography(design: DesignMd, value: string | undefined): DesignTypeStyle | undefined {
  if (!value) return undefined;
  const key = value.match(TYPOGRAPHY_REF)?.[1] ?? value;
  return design.typography[key.trim()];
}

/** The first component that exists among `names`, resolved. */
export function findComponent(design: DesignMd, names: string[]): ResolvedComponent | undefined {
  const name = names.find((n) => design.components[n]);
  if (!name) return undefined;
  const raw = design.components[name];
  return {
    background: resolveTokenRefs(design, raw.backgroundColor),
    text: resolveTokenRefs(design, raw.textColor),
    borderColor: resolveTokenRefs(design, raw.borderColor),
    radius: resolveTokenRefs(design, raw.rounded),
    padding: resolveTokenRefs(design, raw.padding),
    height: resolveTokenRefs(design, raw.height),
    shadow: resolveTokenRefs(design, raw.shadow),
    typography: resolveTypography(design, raw.typography),
  };
}
