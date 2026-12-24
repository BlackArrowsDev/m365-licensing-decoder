import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  DEFAULT_THEME_FONTS_MODULE,
  LOOKALIKES,
  chooseFont,
  fontWeights,
  namedFamilies,
  renderThemeFontsModule,
  type GoogleFontCatalog,
} from "@/lib/designFonts";

const catalog: GoogleFontCatalog = {
  Inter: { weights: ["400", "700", "variable"], subsets: ["latin"] },
  "IBM Plex Sans": { weights: ["300", "400", "500", "600", "700"], subsets: ["latin"] },
  "Hanken Grotesk": { weights: ["variable"], subsets: ["latin"] },
  "Source Serif 4": { weights: ["variable"], subsets: ["latin"] },
  "DM Sans": { weights: ["variable"], subsets: ["latin"] },
  "Instrument Serif": { weights: ["400"], subsets: ["latin"] },
};

describe("namedFamilies", () => {
  it("should drop quotes and generic families", () => {
    expect(namedFamilies("'SF Pro Display', system-ui, -apple-system, sans-serif")).toEqual(["SF Pro Display"]);
  });
});

describe("chooseFont", () => {
  it("should use a family Google Fonts has", () => {
    expect(chooseFont("Inter, system-ui, sans-serif", catalog)).toEqual({ family: "Inter" });
  });

  it("should strip a variable-font suffix before matching", () => {
    expect(chooseFont("IBM Plex Sans Variable, sans-serif", catalog)).toEqual({ family: "IBM Plex Sans" });
  });

  it("should map a known proprietary font to an open lookalike", () => {
    expect(chooseFont("sohne-var, 'SF Pro Display', sans-serif", catalog)).toEqual({
      family: "Hanken Grotesk",
      substituteFor: "sohne-var",
    });
  });

  it("should match a lookalike key inside a longer brand name", () => {
    const withGeist = { ...catalog, Geist: { weights: ["variable"], subsets: ["latin"] } };
    expect(chooseFont("Replit Diatype", withGeist)?.family).toBe("Geist");
  });

  it("should fall back to a serif for an unknown serif brand font", () => {
    expect(chooseFont("Brand Serif Display, serif", catalog)).toEqual({
      family: "Source Serif 4",
      substituteFor: "Brand Serif Display",
    });
  });

  it("should fall back to a neutral sans for an unknown brand font", () => {
    expect(chooseFont("Acme Grotesque", catalog)?.family).toBe("DM Sans");
  });

  it("should return undefined for a stack with only generic families", () => {
    expect(chooseFont("system-ui, sans-serif", catalog)).toBeUndefined();
  });
});

describe("fontWeights", () => {
  it("should leave weights out for a variable font", () => {
    expect(fontWeights("Hanken Grotesk", catalog)).toBeUndefined();
  });

  it("should list the usual weights for a static font", () => {
    expect(fontWeights("IBM Plex Sans", catalog)).toEqual(["300", "400", "500", "600", "700"]);
    expect(fontWeights("Instrument Serif", catalog)).toEqual(["400"]);
  });
});

describe("renderThemeFontsModule", () => {
  it("should load each role with next/font/google", () => {
    const source = renderThemeFontsModule(
      { display: { family: "Instrument Serif" }, body: { family: "DM Sans" } },
      catalog,
    );
    expect(source).toContain('import { Instrument_Serif, DM_Sans } from "next/font/google";');
    expect(source).toContain(
      'const displayFont = Instrument_Serif({ subsets: ["latin"], display: "swap", variable: "--theme-font-display", weight: ["400"] });',
    );
    expect(source).toContain('variable: "--theme-font-body"');
    expect(source).toContain("export const themeFontVariables = [displayFont.variable, bodyFont.variable].join(\" \");");
  });

  it("should import a family once when both roles share it", () => {
    const source = renderThemeFontsModule({ display: { family: "Inter" }, body: { family: "Inter" } }, catalog);
    expect(source).toContain('import { Inter } from "next/font/google";');
  });

  it("should render the empty default when there are no fonts", () => {
    expect(renderThemeFontsModule({}, catalog)).toBe(DEFAULT_THEME_FONTS_MODULE);
  });
});

describe("lookalike fonts", () => {
  it("should all exist in the Google Fonts list next/font ships", () => {
    const data = JSON.parse(
      readFileSync(
        path.join(process.cwd(), "node_modules/next/dist/compiled/@next/font/dist/google/font-data.json"),
        "utf8",
      ),
    ) as GoogleFontCatalog;
    for (const [brand, lookalike] of LOOKALIKES) {
      expect(data[lookalike], `${brand} → ${lookalike}`).toBeDefined();
    }
    expect(chooseFont("Brand Serif, serif", data)!.family in data).toBe(true);
    expect(chooseFont("Acme Mono, monospace", data)!.family in data).toBe(true);
    expect(chooseFont("Acme", data)!.family in data).toBe(true);
  });
});
