// Plain JavaScript on purpose: this must run on whatever Node a developer
// happens to have, before `npm ci` installs tsx.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SWITCH_HINT = "Run `nvm install && nvm use` in the repo root.";

/** @param {string} version e.g. "v26.15.1" or "26.15.1" */
function parseVersion(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  return match ? match.slice(1).map(Number) : null;
}

/** @param {number[]} a @param {number[]} b */
function isAtLeast(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return true;
}

/**
 * Compare the running Node version with the one pinned in .nvmrc.
 * Same major and at least the pinned release passes.
 * @param {string} runningVersion process.version, e.g. "v26.15.1"
 * @param {string} pinnedVersion contents of .nvmrc
 * @returns {{ isOk: boolean, message: string }}
 */
export function checkNodeVersion(runningVersion, pinnedVersion) {
  const pinned = parseVersion(pinnedVersion);
  if (!pinned) {
    return { isOk: false, message: `.nvmrc should hold a full version such as 26.15.1, found "${pinnedVersion.trim()}".` };
  }
  const running = parseVersion(runningVersion);
  const pinnedLabel = pinned.join(".");
  if (!running || running[0] !== pinned[0] || !isAtLeast(running, pinned)) {
    return { isOk: false, message: `Node ${runningVersion} is active, but .nvmrc pins ${pinnedLabel}. ${SWITCH_HINT}` };
  }
  return { isOk: true, message: `Node ${runningVersion} matches .nvmrc (${pinnedLabel}).` };
}

function main() {
  const nvmrcPath = process.argv[2] ?? ".nvmrc";
  const { isOk, message } = checkNodeVersion(process.version, readFileSync(nvmrcPath, "utf8"));
  if (!isOk) {
    console.error(message);
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
