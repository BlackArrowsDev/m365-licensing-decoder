import type { FeatureDiff } from "./types";

const INTUNE_FEATURE_ORDER: string[] = [
  // Plan 1 (baseline) capabilities.
  "intune-mdm",
  "intune-compliance",
  "intune-config-profiles",
  "intune-mam",
  "intune-app-deployment",
  "intune-autopilot",
  "intune-update-management",
  "intune-remote-actions",
  "intune-endpoint-analytics",
  // Plan 2 additive capabilities (validated 2026-07-16).
  "intune-remote-help",
  "intune-advanced-analytics",
  "intune-tunnel-mam",
  "intune-fota",
  "intune-specialty-devices",
  // E5-only Intune Suite capabilities (validated 2026-07-16).
  "endpoint-privilege-management",
  "cloud-pki",
  "enterprise-app-management",
];

function intuneDisplayRank(featureId: string): number {
  const i = INTUNE_FEATURE_ORDER.indexOf(featureId);
  return i === -1 ? 1_000 : i;
}

export function sortIntuneFeatureDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  return [...diffs].sort((a, b) => {
    const ra = intuneDisplayRank(a.feature.id);
    const rb = intuneDisplayRank(b.feature.id);
    if (ra !== rb) return ra - rb;
    return a.feature.name.localeCompare(b.feature.name);
  });
}
