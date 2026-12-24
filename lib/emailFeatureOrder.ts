import type { FeatureDiff } from "./types";

/** Email & Calendar sub-row order (relevance descending). */
const EMAIL_FEATURE_ORDER: string[] = [
  "exchange-plan",
  "mailbox-size",
  "outlook-desktop",
  "archive-mailbox",
  "email-calendar",
  "email-security-eop",
  "public-folder-mailboxes",
  "resource-mailboxes",
  "inactive-mailboxes",
  "litigation-hold",
];

function emailDisplayRank(featureId: string): number {
  const i = EMAIL_FEATURE_ORDER.indexOf(featureId);
  return i === -1 ? 1_000 : i;
}

export function sortEmailFeatureDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  return [...diffs].sort((a, b) => {
    const ra = emailDisplayRank(a.feature.id);
    const rb = emailDisplayRank(b.feature.id);
    if (ra !== rb) return ra - rb;
    return a.feature.name.localeCompare(b.feature.name);
  });
}
