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
    vi.unstubAllEnvs();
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

describe("ReportIssueDialog email fallback", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  function fillForm() {
    fireEvent.change(screen.getByLabelText(/what.?s this about/i), {
      target: { value: "incorrect-information" },
    });
    fireEvent.change(screen.getByLabelText(/^the issue$/i), {
      target: { value: "F3 includes Intune Plan 1." },
    });
  }

  it("should offer no email option when no report address is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_REPORT_EMAIL", "");
    renderDialog();

    expect(screen.queryByRole("button", { name: /send by email/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/no github account/i)).not.toBeInTheDocument();
  });

  it("should send the same report by email when an address is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_REPORT_EMAIL", "reports@example.test");
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const assign = vi.fn();
    vi.spyOn(window, "location", "get").mockReturnValue({
      ...window.location,
      assign,
    });
    const { onClose } = renderDialog();

    expect(screen.getByText(/no github account/i)).toBeInTheDocument();
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /send by email/i }));

    expect(open).not.toHaveBeenCalled();
    expect(assign).toHaveBeenCalledTimes(1);
    const url = String(assign.mock.calls[0][0]);
    expect(url.startsWith("mailto:reports@example.test?")).toBe(true);
    expect(decodeURIComponent(url)).toContain("F3 includes Intune Plan 1.");
    expect(onClose).toHaveBeenCalled();
  });

  it("should still open GitHub from the main button when email is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_REPORT_EMAIL", "reports@example.test");
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderDialog();

    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /continue on github/i }));

    expect(open).toHaveBeenCalledTimes(1);
    expect(String(open.mock.calls[0][0])).toContain("/issues/new?");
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
