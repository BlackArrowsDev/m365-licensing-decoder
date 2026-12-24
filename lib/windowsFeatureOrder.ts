import type { FeatureDiff } from "./types";

const WINDOWS_FEATURE_ORDER: string[] = [
  "windows-edition",
  "windows-avd",
  "windows-universal-print",
  "windows-autopatch",
  "windows-bitlocker",
  "windows-365",
  "windows-vda",
  "windows-applocker",
  "windows-credential-guard",
  "windows-app-guard",
  "windows-ltsc",
];

function windowsDisplayRank(featureId: string): number {
  const i = WINDOWS_FEATURE_ORDER.indexOf(featureId);
  return i === -1 ? 1_000 : i;
}

export function sortWindowsFeatureDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  return [...diffs].sort((a, b) => {
    const ra = windowsDisplayRank(a.feature.id);
    const rb = windowsDisplayRank(b.feature.id);
    if (ra !== rb) return ra - rb;
    return a.feature.name.localeCompare(b.feature.name);
  });
}
