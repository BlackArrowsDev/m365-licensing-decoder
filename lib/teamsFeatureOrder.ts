import type { FeatureDiff } from "./types";

/** Microsoft Teams category sub-row order (product-defined). */
const TEAMS_FEATURE_ORDER: string[] = [
  "teams-chat-presence",
  "teams-online-meetings",
  "teams-screen-sharing-backgrounds",
  "teams-meeting-recording",
  "teams-webinars",
  "teams-audio-conferencing",
  "microsoft-shifts",
  "teams-phone",
  "teams-town-hall",
];

function teamsDisplayRank(featureId: string): number {
  const i = TEAMS_FEATURE_ORDER.indexOf(featureId);
  return i === -1 ? 1_000 : i;
}

export function sortTeamsFeatureDiffs(diffs: FeatureDiff[]): FeatureDiff[] {
  return [...diffs].sort((a, b) => {
    const ra = teamsDisplayRank(a.feature.id);
    const rb = teamsDisplayRank(b.feature.id);
    if (ra !== rb) return ra - rb;
    return a.feature.name.localeCompare(b.feature.name);
  });
}
