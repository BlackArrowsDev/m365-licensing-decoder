import { describe, it, expect } from "vitest";
import {
  DEFAULT_REPO_URL,
  buildIssueBody,
  buildIssueEmailUrl,
  buildIssueTitle,
  buildNewIssueUrl,
  formatReportIssueContextSummary,
  repoNameFromUrl,
  resolveReportEmail,
  resolveRepoUrl,
  type ReportIssueDraft,
} from "@/lib/reportIssue";

const comparisonDraft: ReportIssueDraft = {
  type: "incorrect-information",
  issue: "  E1 does include message encryption.  ",
  sourceUrl: "https://learn.microsoft.com/example",
  context: {
    pageUrl: "https://example.test/migrate/business-standard/e1",
    fromPlanName: "Business Standard",
    toPlanName: "Office 365 E1",
  },
};

describe("resolveRepoUrl", () => {
  it("should fall back to the default repository when unset or blank", () => {
    expect(resolveRepoUrl(undefined)).toBe(DEFAULT_REPO_URL);
    expect(resolveRepoUrl("   ")).toBe(DEFAULT_REPO_URL);
  });

  it("should strip a trailing slash and .git suffix", () => {
    expect(resolveRepoUrl("https://github.com/acme/decoder.git")).toBe(
      "https://github.com/acme/decoder",
    );
    expect(resolveRepoUrl("https://github.com/acme/decoder/")).toBe(
      "https://github.com/acme/decoder",
    );
  });

  it("should strip a .git suffix that is followed by a trailing slash", () => {
    expect(resolveRepoUrl("https://github.com/acme/decoder.git/")).toBe(
      "https://github.com/acme/decoder",
    );
  });
});

describe("formatReportIssueContextSummary", () => {
  it("should return null when no comparison is in progress", () => {
    expect(
      formatReportIssueContextSummary({ pageUrl: "https://example.test/" }),
    ).toBeNull();
  });

  it("should summarize the selected plans and purchase option", () => {
    expect(
      formatReportIssueContextSummary({
        pageUrl: "https://example.test/migrate/business-standard/e1",
        fromPlanName: "Microsoft 365 Business Standard",
        toPlanName: "Office 365 E1",
        purchaseOptionLabel: "Annual, upfront",
      }),
    ).toBe(
      "Microsoft 365 Business Standard → Office 365 E1 · Annual, upfront",
    );
  });

  it("should append an open feature row when one is present", () => {
    expect(
      formatReportIssueContextSummary({
        pageUrl: "https://example.test/migrate/business-standard/e1",
        fromPlanName: "Business Standard",
        toPlanName: "Office 365 E1",
        featureName: "Message encryption",
      }),
    ).toBe("Business Standard → Office 365 E1 · Message encryption");
  });
});

describe("buildIssueTitle", () => {
  it("should lead with the type label and the comparison summary", () => {
    expect(buildIssueTitle(comparisonDraft)).toBe(
      "[Incorrect information] Business Standard → Office 365 E1",
    );
  });

  it("should leave room for the reporter to finish the title without a comparison", () => {
    expect(
      buildIssueTitle({
        ...comparisonDraft,
        type: "bug",
        context: { pageUrl: "https://example.test/" },
      }),
    ).toBe("[Bug] ");
  });
});

describe("buildIssueBody", () => {
  it("should include the trimmed issue, source and page context", () => {
    const body = buildIssueBody(comparisonDraft);
    expect(body).toContain("E1 does include message encryption.");
    expect(body).not.toContain("  E1 does");
    expect(body).toContain("https://learn.microsoft.com/example");
    expect(body).toContain("- Comparison: Business Standard → Office 365 E1");
    expect(body).toContain(
      "- Page: https://example.test/migrate/business-standard/e1",
    );
  });

  it("should mark a missing source instead of dropping the section", () => {
    const body = buildIssueBody({ ...comparisonDraft, sourceUrl: "" });
    expect(body).toContain("_None provided_");
  });
});

describe("buildNewIssueUrl", () => {
  it("should point at the repository new-issue page with encoded fields", () => {
    const url = new URL(
      buildNewIssueUrl(comparisonDraft, "https://github.com/acme/decoder"),
    );
    expect(`${url.origin}${url.pathname}`).toBe(
      "https://github.com/acme/decoder/issues/new",
    );
    expect(url.searchParams.get("title")).toBe(buildIssueTitle(comparisonDraft));
    expect(url.searchParams.get("body")).toBe(buildIssueBody(comparisonDraft));
    expect(url.searchParams.get("labels")).toBe("incorrect-information");
  });
});

describe("repoNameFromUrl", () => {
  it("should return the repository name from a GitHub URL", () => {
    expect(repoNameFromUrl("https://github.com/acme/decoder.git/")).toBe("decoder");
    expect(repoNameFromUrl(DEFAULT_REPO_URL)).toBe("m365-licensing-decoder");
  });
});

describe("resolveReportEmail", () => {
  it("should return no address when none is configured", () => {
    expect(resolveReportEmail(undefined)).toBeNull();
    expect(resolveReportEmail("   ")).toBeNull();
  });

  it("should return a trimmed address", () => {
    expect(resolveReportEmail("  reports@example.test ")).toBe("reports@example.test");
  });

  it("should ignore a value that is not an email address", () => {
    expect(resolveReportEmail("not-an-email")).toBeNull();
    expect(resolveReportEmail("a@b")).toBeNull();
    expect(resolveReportEmail("a b@example.test")).toBeNull();
  });
});

describe("buildIssueEmailUrl", () => {
  it("should address a mailto link with the issue title as the subject", () => {
    const url = buildIssueEmailUrl(comparisonDraft, "reports@example.test");

    expect(url.startsWith("mailto:reports@example.test?")).toBe(true);
    const params = new URLSearchParams(url.split("?")[1]);
    expect(params.get("subject")).toBe(buildIssueTitle(comparisonDraft));
    expect(params.get("body")).toBe(buildIssueBody(comparisonDraft));
  });

  it("should encode spaces as %20, not +, so mail apps show them as spaces", () => {
    const url = buildIssueEmailUrl(comparisonDraft, "reports@example.test");

    expect(url).not.toContain("+");
    expect(url).toContain("%20");
  });
});
