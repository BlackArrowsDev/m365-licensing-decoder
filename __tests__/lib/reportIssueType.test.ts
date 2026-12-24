import { describe, expect, it } from "vitest";
import {
  REPORT_ISSUE_TYPES,
  isReportIssueType,
  parseReportIssueType,
  reportIssueTypeLabel,
} from "@/lib/reportIssueType";

describe("REPORT_ISSUE_TYPES", () => {
  it("should use the standard product-feedback types", () => {
    expect(REPORT_ISSUE_TYPES.map((entry) => entry.id)).toEqual([
      "bug",
      "incorrect-information",
      "improvement",
      "feature-request",
    ]);
    expect(REPORT_ISSUE_TYPES.map((entry) => entry.label)).toEqual([
      "Bug",
      "Incorrect information",
      "Improvement",
      "Feature request",
    ]);
  });
});

describe("isReportIssueType", () => {
  it("should accept a known type id", () => {
    expect(isReportIssueType("bug")).toBe(true);
  });

  it("should reject an unknown type id", () => {
    expect(isReportIssueType("ui-improvement")).toBe(false);
    expect(isReportIssueType("")).toBe(false);
  });
});

describe("parseReportIssueType", () => {
  it("should return the id when it is valid", () => {
    expect(parseReportIssueType("feature-request")).toBe("feature-request");
  });

  it("should return null for whitespace or unknown values", () => {
    expect(parseReportIssueType("  ")).toBeNull();
    expect(parseReportIssueType("new-feature")).toBeNull();
  });
});

describe("reportIssueTypeLabel", () => {
  it("should return the display label for a type id", () => {
    expect(reportIssueTypeLabel("incorrect-information")).toBe(
      "Incorrect information",
    );
  });
});
