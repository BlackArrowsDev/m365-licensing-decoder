import { describe, expect, it, afterEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import {
  ReportIssuePageProvider,
  useReportIssuePageContext,
} from "@/components/report-issue/ReportIssuePageContext";

function PageUrlProbe() {
  const { pageUrl } = useReportIssuePageContext();
  return <span data-testid="page-url">{pageUrl}</span>;
}

describe("ReportIssuePageProvider", () => {
  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("should refresh pageUrl after client-side pushState navigation", async () => {
    render(
      <ReportIssuePageProvider>
        <PageUrlProbe />
      </ReportIssuePageProvider>,
    );

    const initialUrl = window.location.href;
    expect(screen.getByTestId("page-url")).toHaveTextContent(initialUrl);

    const nextPath = "/migrate/business-standard/e1";
    act(() => {
      window.history.pushState({}, "", nextPath);
    });

    await waitFor(() => {
      expect(screen.getByTestId("page-url")).toHaveTextContent(
        new URL(nextPath, window.location.origin).href,
      );
    });
  });
});
