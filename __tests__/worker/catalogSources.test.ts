import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const workerSources = readFileSync(
  path.join(process.cwd(), "worker", "catalogSources.ts"),
  "utf8",
);

describe("worker catalog sources", () => {
  it("should bundle every plan file under data/plans", () => {
    const planFiles = readdirSync(path.join(process.cwd(), "data", "plans")).filter(
      (file) => file.endsWith(".yaml"),
    );
    for (const file of planFiles) {
      expect(workerSources).toContain(`"../data/plans/${file}"`);
      expect(workerSources).toContain(`"${file}":`);
    }
  });
});
