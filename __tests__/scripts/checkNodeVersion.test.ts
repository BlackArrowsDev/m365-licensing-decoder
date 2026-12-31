// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { checkNodeVersion } from "@/scripts/check-node-version.mjs";

const SCRIPT = path.join(process.cwd(), "scripts", "check-node-version.mjs");

function writeNvmrc(contents: string): string {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "nvmrc-")), ".nvmrc");
  writeFileSync(file, contents);
  return file;
}

function runScript(nvmrcPath: string): { status: number; output: string } {
  try {
    const output = execFileSync(process.execPath, [SCRIPT, nvmrcPath], {
      encoding: "utf8",
      stdio: "pipe",
    });
    return { status: 0, output };
  } catch (error) {
    const failed = error as { status: number; stderr: string };
    return { status: failed.status, output: failed.stderr };
  }
}

describe("checkNodeVersion", () => {
  it("should pass when the running version matches .nvmrc exactly", () => {
    expect(checkNodeVersion("v26.15.1", "26.15.1").isOk).toBe(true);
  });

  it("should pass when the running version is a newer release of the same major", () => {
    expect(checkNodeVersion("v26.16.0", "26.15.1").isOk).toBe(true);
  });

  it("should fail when the running version is an older release of the same major", () => {
    const result = checkNodeVersion("v26.14.0", "26.15.1");
    expect(result.isOk).toBe(false);
    expect(result.message).toContain("26.15.1");
  });

  it("should fail when the running major differs from .nvmrc", () => {
    expect(checkNodeVersion("v24.24.0", "26.15.1").isOk).toBe(false);
    expect(checkNodeVersion("v28.0.0", "26.15.1").isOk).toBe(false);
  });

  it("should tell the developer how to switch versions when it fails", () => {
    expect(checkNodeVersion("v24.24.0", "26.15.1").message).toMatch(/nvm install && nvm use/);
  });

  it("should accept a v prefix and surrounding whitespace in .nvmrc", () => {
    expect(checkNodeVersion("v26.15.1", " v26.15.1\n").isOk).toBe(true);
  });

  it("should fail with a clear message when .nvmrc is not a full version", () => {
    const result = checkNodeVersion("v26.15.1", "lts/*");
    expect(result.isOk).toBe(false);
    expect(result.message).toMatch(/lts\/\*/);
  });
});

describe("node scripts/check-node-version.mjs", () => {
  it("should exit 0 when the running Node matches .nvmrc", () => {
    const { status } = runScript(writeNvmrc(process.version.slice(1)));
    expect(status).toBe(0);
  });

  it("should exit 1 and explain the mismatch when it does not", () => {
    const { status, output } = runScript(writeNvmrc("1.0.0"));
    expect(status).toBe(1);
    expect(output).toContain("1.0.0");
  });
});
