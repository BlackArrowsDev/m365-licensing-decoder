import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ReportIssueDialog } from "@/components/report-issue/ReportIssueDialog";
import {
  ReportIssueComparisonPublisher,
  ReportIssuePageProvider,
} from "@/components/report-issue/ReportIssuePageContext";
import { DEFAULT_REPO_URL } from "@/lib/reportIssue";

function renderDialog() {
  const onClose = vi.fn();
  return {
    onClose,
    ...render(
      <ReportIssuePageProvider>
        <ReportIssueDialog open onClose={onClose} />
      </ReportIssuePageProvider>,
    ),
  };
}

describe("ReportIssueDialog", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should require a report type and the issue, leaving the source optional", () => {
    renderDialog();

    const typeField = screen.getByLabelText(/what.?s this about/i);
    expect(typeField).toBeRequired();
    expect(typeField).toHaveDisplayValue("Select one");
    for (const label of [
      "Bug",
      "Incorrect information",
      "Improvement",
      "Feature request",
    ]) {
      expect(screen.getByRole("option", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByLabelText(/^the issue$/i)).toBeRequired();
    expect(screen.getByLabelText(/url source/i)).not.toBeRequired();
  });

  it("should not ask for a name or email address", () => {
    renderDialog();

    expect(screen.queryByLabelText(/^name$/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/email address/i)).not.toBeInTheDocument();
  });

  it("should omit the comparison summary when no comparison is in progress", () => {
    renderDialog();

    expect(
      screen.queryByText(/included with this report/i),
    ).not.toBeInTheDocument();
  });

  it("should open a prefilled GitHub issue in a new tab and close", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const { onClose } = renderDialog();

    fireEvent.change(screen.getByLabelText(/what.?s this about/i), {
      target: { value: "bug" },
    });
    fireEvent.change(screen.getByLabelText(/^the issue$/i), {
      target: { value: "The table header overlaps on mobile." },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue on github/i }));

    expect(open).toHaveBeenCalledTimes(1);
    const [url, target, features] = open.mock.calls[0];
    const parsed = new URL(String(url));
    expect(`${parsed.origin}${parsed.pathname}`).toBe(
      `${DEFAULT_REPO_URL}/issues/new`,
    );
    expect(parsed.searchParams.get("body")).toContain(
      "The table header overlaps on mobile.",
    );
    expect(target).toBe("_blank");
    expect(features).toContain("noopener");
    expect(onClose).toHaveBeenCalled();
  });
});

describe("ReportIssueDialog comparison context", () => {
  it("should show the captured comparison summary", () => {
    render(
      <ReportIssuePageProvider>
        <ReportIssueComparisonPublisher
          fromPlanName="Business Standard"
          toPlanName="Office 365 E1"
          purchaseOptionLabel="Annual, upfront"
        />
        <ReportIssueDialog open onClose={vi.fn()} />
      </ReportIssuePageProvider>,
    );

    expect(screen.getByText(/included with this report/i)).toBeInTheDocument();
    expect(
      screen.getByText("Business Standard → Office 365 E1 · Annual, upfront"),
    ).toBeInTheDocument();
  });
});
