import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = resolve(__dirname, "../..");
const SCAN_ROOTS = ["components", "lib", "app"] as const;
/**
 * Only color-processing code may hold raw hex: the theme builder compares DESIGN.md
 * colors against the default page colors. UI code must use tokens.
 */
const ALLOWLIST = new Set<string>([
  "lib/designTheme.ts",
  "lib/designSkin.ts",
  "lib/designModuleColors.ts",
  "lib/designLineColors.ts",
]);
const SOURCE_FILE = /\.tsx?$/;
const RAW_HEX =
  /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z-])/g;

function sourceFiles(): string[] {
  const files: string[] = [];
  for (const rootName of SCAN_ROOTS) {
    const entries = readdirSync(resolve(REPO_ROOT, rootName), { recursive: true });
    for (const entry of entries) {
      const relativePath = `${rootName}/${String(entry)}`.replaceAll("\\", "/");
      if (!SOURCE_FILE.test(relativePath)) continue;
      if (ALLOWLIST.has(relativePath)) continue;
      files.push(relativePath);
    }
  }
  return files;
}

function hexHits(relativePath: string): string[] {
  const source = readFileSync(resolve(REPO_ROOT, relativePath), "utf8");
  const hits: string[] = [];
  const lines = source.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    RAW_HEX.lastIndex = 0;
    const matches = lines[index].match(RAW_HEX);
    if (!matches) continue;
    for (const match of matches) {
      hits.push(`${relativePath}:${index + 1}: ${match}`);
    }
  }
  return hits;
}

describe("noRawHex", () => {
  it("should fail with the file and line for raw hex outside globals.css", () => {
    const hits = sourceFiles().flatMap(hexHits);
    expect(hits, hits.join("\n")).toEqual([]);
  });
});
