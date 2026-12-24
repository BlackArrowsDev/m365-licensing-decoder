import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { DesignMdError, parseDesignMd } from "@/lib/designMd";

const lightMd = readFileSync(
  path.join(process.cwd(), "__tests__/fixtures/example-light/DESIGN.md"),
  "utf8",
);

describe("parseDesignMd", () => {
  it("should read the name, tokens and attribution from the front matter", () => {
    const design = parseDesignMd(lightMd);
    expect(design.name).toBe("Example Co");
    expect(design.colors.primary).toBe("#2563eb");
    expect(design.typography["body-md"]?.fontFamily).toContain("IBM Plex Sans");
    expect(design.rounded.lg).toBe("10px");
    expect(design.attribution).toEqual({
      analyzedBy: "example.test",
      source: "https://example.test/design-md/example",
      license: "Example License — https://example.test/license",
    });
  });

  it("should accept Windows line endings", () => {
    expect(parseDesignMd(lightMd.replaceAll("\n", "\r\n")).name).toBe("Example Co");
  });

  it("should explain when there is no token block", () => {
    expect(() => parseDesignMd("# Just prose\n")).toThrow(DesignMdError);
    expect(() => parseDesignMd("# Just prose\n")).toThrow(/front matter/);
  });

  it("should explain when the token block is not valid YAML", () => {
    expect(() => parseDesignMd("---\nname: a: b: c\n  - x\n---\n")).toThrow(/YAML/);
  });

  it("should require primary and ink colors", () => {
    expect(() => parseDesignMd("---\nname: X\ncolors:\n  primary: \"#000\"\n---\n")).toThrow(/ink/);
  });
});
