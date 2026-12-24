import { parse } from "yaml";

/** Thrown when a DESIGN.md cannot be turned into a theme. */
export class DesignMdError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DesignMdError";
  }
}

export interface DesignTypeStyle {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: number | string;
  letterSpacing?: string | number;
  textTransform?: string;
}

/** One entry under `components:`. Values may reference tokens, e.g. "{colors.primary}". */
export type DesignComponent = Record<string, string>;

/** Credit lines some DESIGN.md files carry; they must survive into anything we generate. */
export interface DesignAttribution {
  analyzedBy?: string;
  source?: string;
  license?: string;
}

/** The machine-readable part of a DESIGN.md: its YAML front matter. */
export interface DesignMd {
  name: string;
  colors: Record<string, string>;
  typography: Record<string, DesignTypeStyle>;
  rounded: Record<string, string>;
  spacing: Record<string, string>;
  components: Record<string, DesignComponent>;
  attribution: DesignAttribution;
}

const FRONT_MATTER = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/**
 * Reads the token block of a DESIGN.md (https://github.com/VoltAgent/awesome-design-md).
 * Only the front matter is used; the prose below it is for humans and AI agents.
 */
export function parseDesignMd(markdown: string): DesignMd {
  const match = markdown.match(FRONT_MATTER);
  if (!match) {
    throw new DesignMdError(
      "This DESIGN.md has no YAML front matter (the --- token block at the top), so there are no tokens to read. Pick another file or add a colors: block.",
    );
  }

  let data: Record<string, unknown>;
  try {
    data = (parse(match[1], { uniqueKeys: false }) ?? {}) as Record<string, unknown>;
  } catch (error) {
    const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
    throw new DesignMdError(`The front matter is not valid YAML: ${reason}`);
  }

  const colors = stringRecord(data.colors);
  for (const required of ["primary", "ink"]) {
    if (!colors[required]) {
      throw new DesignMdError(`The front matter has no colors.${required} token, which a theme needs.`);
    }
  }

  return {
    name: typeof data.name === "string" && data.name.trim() ? data.name.trim() : "Untitled design",
    colors,
    typography: (isRecord(data.typography) ? data.typography : {}) as Record<string, DesignTypeStyle>,
    rounded: stringRecord(data.rounded),
    spacing: stringRecord(data.spacing),
    components: componentRecord(data.components),
    attribution: {
      ...optional("analyzedBy", data.analyzedBy),
      ...optional("source", data.source),
      ...optional("license", data.license),
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringRecord(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => typeof v === "string" || typeof v === "number")
      .map(([k, v]) => [k, String(v).trim()]),
  );
}

function componentRecord(value: unknown): Record<string, DesignComponent> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => isRecord(v))
      .map(([k, v]) => [k, stringRecord(v)]),
  );
}

function optional<K extends keyof DesignAttribution>(key: K, value: unknown) {
  return typeof value === "string" && value.trim() ? { [key]: value.trim() } : {};
}
