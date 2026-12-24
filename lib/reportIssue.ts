import { reportIssueTypeLabel, type ReportIssueType } from "./reportIssueType";

/**
 * Where "Report an issue" files reports. Forks set NEXT_PUBLIC_REPO_URL at
 * build time so reports land in their own repository.
 */
export const DEFAULT_REPO_URL = "https://github.com/BlackArrowsDev/m365-licensing-decoder";

/** GitHub rejects very long prefilled URLs; keep the body well under that. */
const MAX_ISSUE_LENGTH = 6_000;

export type ReportIssuePageContext = {
  pageUrl: string;
  fromPlanName?: string;
  toPlanName?: string;
  purchaseOptionLabel?: string;
  featureName?: string;
};

export type ReportIssueDraft = {
  type: ReportIssueType;
  issue: string;
  sourceUrl: string;
  context: ReportIssuePageContext;
};

/** Repository URL with any trailing slash or `.git` removed. */
export function resolveRepoUrl(configured: string | undefined): string {
  const value = configured?.trim() || DEFAULT_REPO_URL;
  // Slash first, so a clone URL ending in `.git/` still loses the suffix.
  return value.replace(/\/+$/, "").replace(/\.git$/, "");
}

export function formatReportIssueContextSummary(
  context: ReportIssuePageContext,
): string | null {
  if (!context.fromPlanName || !context.toPlanName) return null;

  const parts = [`${context.fromPlanName} → ${context.toPlanName}`];
  if (context.purchaseOptionLabel) parts.push(context.purchaseOptionLabel);
  if (context.featureName) parts.push(context.featureName);
  return parts.join(" · ");
}

export function buildIssueTitle(draft: ReportIssueDraft): string {
  const label = reportIssueTypeLabel(draft.type);
  const summary = formatReportIssueContextSummary(draft.context);
  return summary ? `[${label}] ${summary}` : `[${label}] `;
}

export function buildIssueBody(draft: ReportIssueDraft): string {
  const issue = draft.issue.trim().slice(0, MAX_ISSUE_LENGTH);
  const summary = formatReportIssueContextSummary(draft.context);
  return [
    "### The issue",
    issue,
    "",
    "### Supporting source",
    draft.sourceUrl.trim() || "_None provided_",
    "",
    "### Context",
    `- Type: ${reportIssueTypeLabel(draft.type)}`,
    `- Comparison: ${summary ?? "none in progress"}`,
    `- Page: ${draft.context.pageUrl}`,
  ].join("\n");
}

/** Prefilled "new issue" URL on GitHub for the draft. */
export function buildNewIssueUrl(draft: ReportIssueDraft, repoUrl: string): string {
  const params = new URLSearchParams({
    title: buildIssueTitle(draft),
    body: buildIssueBody(draft),
    labels: draft.type,
  });
  return `${repoUrl}/issues/new?${params.toString()}`;
}

/** Last path segment of a repository URL, e.g. `m365-licensing-decoder`. */
export function repoNameFromUrl(repoUrl: string): string {
  return resolveRepoUrl(repoUrl).split("/").pop() ?? repoUrl;
}
