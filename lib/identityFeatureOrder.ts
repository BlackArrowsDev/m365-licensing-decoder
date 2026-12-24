import type { FeatureDiff } from "./types";

/** Identity & Access sub-row order (Entra ID Free baseline, then Plan 1 unlocks). */
const IDENTITY_FEATURE_ORDER: string[] = [
  "identity-mfa",
  "identity-sso",
  "identity-m365-groups",
  "identity-cloud-password-change",
  "identity-basic-security-reports",
  "identity-conditional-access",
  "identity-sspr",
  "identity-hybrid-password-writeback",
  "identity-advanced-security-reports",
  "identity-windows-hello-business",
  "identity-entra-internet-access-ms",
  "identity-dynamic-groups",
  "identity-group-based-licensing",
  "identity-terms-of-use",
  "identity-named-locations",
  "azure-info-protection",
  "identity-entra-id-protection",
  "identity-pim",
  "identity-access-reviews",
  "identity-entitlement-management",
];

function identityDisplayRank(featureId: string): number {
  const i = IDENTITY_FEATURE_ORDER.indexOf(featureId);
  return i === -1 ? 1_000 : i;
}

export function sortIdentityFeatureDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  return [...diffs].sort((a, b) => {
    const ra = identityDisplayRank(a.feature.id);
    const rb = identityDisplayRank(b.feature.id);
    if (ra !== rb) return ra - rb;
    return a.feature.name.localeCompare(b.feature.name);
  });
}
