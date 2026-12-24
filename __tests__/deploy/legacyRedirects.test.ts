import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { STATIC_LEGACY_REDIRECTS } from "@/lib/routes";

describe("legacy route redirects", () => {
  it("should list every static legacy redirect in public/_redirects", () => {
    const redirectsPath = path.join(process.cwd(), "public", "_redirects");
    const redirectsFile = readFileSync(redirectsPath, "utf8").trim();

    const lines = redirectsFile
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    expect(lines).toHaveLength(STATIC_LEGACY_REDIRECTS.length);

    for (const redirect of STATIC_LEGACY_REDIRECTS) {
      expect(lines).toContain(
        `${redirect.from} ${redirect.to} ${redirect.status}`,
      );
    }
  });
});
