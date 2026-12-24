// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { DEFAULT_THEME_FONTS_MODULE } from "@/lib/designFonts";
import { DEFAULT_THEME_CSS } from "@/lib/designThemeCss";

const SCRIPT = path.join(process.cwd(), "scripts", "apply-design.ts");
const TSX = path.join(process.cwd(), "node_modules", ".bin", "tsx");
const FIXTURE = path.join(process.cwd(), "__tests__", "fixtures", "example-light", "DESIGN.md");

function run(args: string[], cwd = process.cwd()) {
  return execFileSync(TSX, [SCRIPT, ...args], { encoding: "utf8", cwd });
}

describe("npm run theme", () => {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "theme-")), "theme.css");

  it("should write a theme from a DESIGN.md and summarize it", () => {
    const log = run([FIXTURE, "--out", out]);
    expect(readFileSync(out, "utf8")).toContain("--page: #ffffff;");
    expect(log).toMatch(/Example Co/);
  });

  it("should write a next/font module for the theme's fonts next to the CSS", () => {
    const log = run([FIXTURE, "--out", out]);
    const fonts = readFileSync(path.join(path.dirname(out), "themeFonts.ts"), "utf8");
    expect(fonts).toContain('import { Space_Grotesk, IBM_Plex_Sans } from "next/font/google";');
    expect(log).toMatch(/display font: Space Grotesk/);
  });

  it("should write app/theme.css in the current folder when --out is not given", () => {
    const project = mkdtempSync(path.join(tmpdir(), "theme-project-"));
    mkdirSync(path.join(project, "app"));
    run([FIXTURE], project);
    expect(readFileSync(path.join(project, "app", "theme.css"), "utf8")).toContain("Example Co");
  });

  it("should accept a folder that contains DESIGN.md", () => {
    run([path.dirname(FIXTURE), "--out", out]);
    expect(readFileSync(out, "utf8")).toContain("Example Co");
  });

  it("should restore the default with --reset", () => {
    run(["--reset", "--out", out]);
    expect(readFileSync(out, "utf8")).toBe(DEFAULT_THEME_CSS);
    expect(readFileSync(path.join(path.dirname(out), "themeFonts.ts"), "utf8")).toBe(DEFAULT_THEME_FONTS_MODULE);
  });

  it("should fail with a readable message for a file without tokens", () => {
    expect(() => run([path.join(process.cwd(), "README.md"), "--out", out])).toThrow(/front matter/);
  });
});
