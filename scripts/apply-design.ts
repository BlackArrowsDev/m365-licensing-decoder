/**
 * Applies a DESIGN.md as this app's brand theme.
 *
 *   npm run theme -- path/to/DESIGN.md      (or a folder containing one)
 *   npm run theme -- --reset                restore the default look
 *
 * Writes app/theme.css (or --out <file>) and, next to it, themeFonts.ts, which
 * loads the theme's fonts with next/font/google. See docs/developer/theming.md.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_THEME_FONTS_MODULE, renderThemeFontsModule, type GoogleFontCatalog } from "../lib/designFonts";
import { DesignMdError, parseDesignMd } from "../lib/designMd";
import { buildTheme } from "../lib/designTheme";
import { DEFAULT_THEME_CSS, renderThemeCss } from "../lib/designThemeCss";
import { terminalSafeText } from "../lib/terminalText";

const DEFAULT_OUT = path.join(process.cwd(), "app", "theme.css");
const FONT_CATALOG = path.resolve(
  __dirname, "..", "node_modules", "next", "dist", "compiled", "@next", "font", "dist", "google", "font-data.json",
);
const USAGE = "Usage: npm run theme -- <path to DESIGN.md or its folder> | --reset  [--out <file>]";

function writeTerminalLine(message: string) {
  console.log(terminalSafeText(message));
}

function writeTerminalError(message: string) {
  console.error(terminalSafeText(message));
}

function parseArgs(argv: string[]) {
  const outIndex = argv.indexOf("--out");
  if (outIndex < 0) return withFlags(argv, DEFAULT_OUT);
  const rest = argv.filter((_, i) => i !== outIndex && i !== outIndex + 1);
  return withFlags(rest, argv[outIndex + 1]);
}

function withFlags(rest: string[], out: string | undefined) {
  return { out, reset: rest.includes("--reset"), input: rest.find((a) => !a.startsWith("--")) };
}

function resolveDesignFile(input: string): string {
  const resolved = path.resolve(input.replace(/^~(?=\/)/, process.env.HOME ?? "~"));
  if (!existsSync(resolved)) throw new DesignMdError(`Not found: ${resolved}`);
  if (!statSync(resolved).isDirectory()) return resolved;
  const inside = path.join(resolved, "DESIGN.md");
  if (!existsSync(inside)) throw new DesignMdError(`No DESIGN.md in folder ${resolved}`);
  return inside;
}

function fontsModulePath(cssOut: string): string {
  return path.join(path.dirname(cssOut), "themeFonts.ts");
}

function loadFontCatalog(): GoogleFontCatalog | undefined {
  if (existsSync(FONT_CATALOG)) return JSON.parse(readFileSync(FONT_CATALOG, "utf8")) as GoogleFontCatalog;
  writeTerminalLine("  warning: next's Google Fonts list is missing (run npm install); fonts fall back to Inter.");
  return undefined;
}

function main() {
  const { out, reset, input } = parseArgs(process.argv.slice(2));
  if (!out) throw new DesignMdError(USAGE);

  if (reset) {
    writeFileSync(out, DEFAULT_THEME_CSS);
    writeFileSync(fontsModulePath(out), DEFAULT_THEME_FONTS_MODULE);
    writeTerminalLine(`Restored the default theme in ${path.relative(process.cwd(), out)}.`);
    return;
  }
  if (!input) throw new DesignMdError(USAGE);

  const file = resolveDesignFile(input);
  const design = parseDesignMd(readFileSync(file, "utf8"));
  const catalog = loadFontCatalog();
  const theme = buildTheme(design, catalog);
  writeFileSync(out, renderThemeCss(theme, design));
  writeFileSync(fontsModulePath(out), renderThemeFontsModule(theme.fontChoices, catalog ?? {}));

  writeTerminalLine(`Applied "${theme.name}" (${theme.isDark ? "dark" : "light"} design) to ${path.relative(process.cwd(), out)}.`);
  writeTerminalLine(`  colors: ${Object.keys(theme.light).length}, component tokens: ${Object.keys(theme.shape).length}, radii: ${Object.keys(theme.radii).length}`);
  for (const [role, choice] of Object.entries(theme.fontChoices)) {
    const note = choice.substituteFor ? ` (open lookalike for ${choice.substituteFor})` : "";
    writeTerminalLine(`  ${role} font: ${choice.family}${note}`);
  }
  for (const warning of theme.warnings) writeTerminalLine(`  warning: ${warning}`);
  if (Object.keys(design.attribution).length) {
    writeTerminalLine("  Attribution lines from the DESIGN.md were kept in the CSS header. Keep them if you publish.");
  }
  writeTerminalLine("Preview with `npm run dev`. Undo with `npm run theme -- --reset`.");
}

try {
  main();
} catch (error) {
  if (!(error instanceof DesignMdError)) throw error;
  writeTerminalError(`theme: ${error.message}`);
  process.exit(1);
}
