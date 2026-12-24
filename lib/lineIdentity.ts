/**
 * Single map from a module, workload family, or add-on to its line and letter.
 * Class strings are written in full so Tailwind can see them at build time.
 */

export type LineName =
  | "blue"
  | "orange"
  | "lime"
  | "gray"
  | "brown"
  | "yellow"
  | "red"
  | "green"
  | "purple"
  | "turquoise"
  | "slate";

export type LineClassSet = {
  fill: string;
  ink: string;
  text: string;
  border: string;
};

export type ConceptLine = {
  line: LineName;
  letter: string;
};

export const LINE_CLASSES: Record<LineName, LineClassSet> = {
  blue: {
    fill: "bg-line-blue",
    ink: "text-line-blue-ink",
    text: "text-line-blue",
    border: "border-line-blue",
  },
  orange: {
    fill: "bg-line-orange",
    ink: "text-line-orange-ink",
    text: "text-line-orange",
    border: "border-line-orange",
  },
  lime: {
    fill: "bg-line-lime",
    ink: "text-line-lime-ink",
    text: "text-line-lime",
    border: "border-line-lime",
  },
  gray: {
    fill: "bg-line-gray",
    ink: "text-line-gray-ink",
    text: "text-line-gray",
    border: "border-line-gray",
  },
  brown: {
    fill: "bg-line-brown",
    ink: "text-line-brown-ink",
    text: "text-line-brown",
    border: "border-line-brown",
  },
  yellow: {
    fill: "bg-line-yellow",
    ink: "text-line-yellow-ink",
    text: "text-line-yellow",
    border: "border-line-yellow",
  },
  red: {
    fill: "bg-line-red",
    ink: "text-line-red-ink",
    text: "text-line-red",
    border: "border-line-red",
  },
  green: {
    fill: "bg-line-green",
    ink: "text-line-green-ink",
    text: "text-line-green",
    border: "border-line-green",
  },
  purple: {
    fill: "bg-line-purple",
    ink: "text-line-purple-ink",
    text: "text-line-purple",
    border: "border-line-purple",
  },
  turquoise: {
    fill: "bg-line-turquoise",
    ink: "text-line-turquoise-ink",
    text: "text-line-turquoise",
    border: "border-line-turquoise",
  },
  slate: {
    fill: "bg-line-slate",
    ink: "text-line-slate-ink",
    text: "text-line-slate",
    border: "border-line-slate",
  },
};

/**
 * Sidebar identity marks. The letter is the module's initial.
 * These marks never sit beside category bullets, so they do not join that letter set.
 */
export const MODULE_MARKS = {
  compare: { line: "green", letter: "C" },
  advise: { line: "purple", letter: "A" },
  visualize: { line: "orange", letter: "V" },
} as const satisfies Record<string, ConceptLine>;

export const MODULE_LINES = {
  compare: MODULE_MARKS.compare.line,
  advise: MODULE_MARKS.advise.line,
  visualize: MODULE_MARKS.visualize.line,
} as const satisfies Record<string, LineName>;

export const CATEGORY_LINES = {
  productivity: { line: "blue", letter: "A" },
  storage: { line: "blue", letter: "O" },
  sharepoint: { line: "blue", letter: "P" },
  email: { line: "brown", letter: "E" },
  teams: { line: "brown", letter: "T" },
  identity: { line: "yellow", letter: "I" },
  intune: { line: "yellow", letter: "N" },
  windows: { line: "yellow", letter: "W" },
  defender: { line: "purple", letter: "D" },
  purview: { line: "turquoise", letter: "G" },
  analytics: { line: "lime", letter: "B" },
  automation: { line: "lime", letter: "F" },
  copilot: { line: "lime", letter: "Q" },
} as const satisfies Record<string, ConceptLine>;

export const ADD_ON_ORDER = ["f5-security", "f5-compliance", "teams-phone-flw"] as const;

export type AddOnId = (typeof ADD_ON_ORDER)[number];

export const ADD_ON_LINES = {
  "f5-security": { line: "purple", letter: "S" },
  "f5-compliance": { line: "turquoise", letter: "C" },
  "teams-phone-flw": { line: "brown", letter: "V" },
} as const satisfies Record<AddOnId, ConceptLine>;

/** Lines that identify status, modules, or an unavailable service. Never a category. */
export const RESERVED_LINES: readonly LineName[] = ["red", "green", "orange", "gray", "slate"];
