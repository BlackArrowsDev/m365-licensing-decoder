export const REPORT_ISSUE_TYPES = [
  { id: "bug", label: "Bug" },
  { id: "incorrect-information", label: "Incorrect information" },
  { id: "improvement", label: "Improvement" },
  { id: "feature-request", label: "Feature request" },
] as const;

export type ReportIssueType = (typeof REPORT_ISSUE_TYPES)[number]["id"];

const TYPE_IDS = new Set<string>(REPORT_ISSUE_TYPES.map((entry) => entry.id));

export function isReportIssueType(value: string): value is ReportIssueType {
  return TYPE_IDS.has(value);
}

export function parseReportIssueType(value: unknown): ReportIssueType | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isReportIssueType(trimmed) ? trimmed : null;
}

export function reportIssueTypeLabel(type: ReportIssueType): string {
  const match = REPORT_ISSUE_TYPES.find((entry) => entry.id === type);
  return match?.label ?? type;
}
