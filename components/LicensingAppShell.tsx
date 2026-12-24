"use client";

import { useState, type ReactNode } from "react";
import { ReportIssueDialog } from "@/components/report-issue/ReportIssueDialog";
import { ReportIssuePageProvider } from "@/components/report-issue/ReportIssuePageContext";
import { SiteTopNav } from "@/components/SiteTopNav";
import type { SiteNavKey } from "@/lib/pagePath";

export function LicensingAppShell({
  activeNav,
  children,
}: {
  activeNav: SiteNavKey;
  children: ReactNode;
}) {
  const [reportIssueOpen, setReportIssueOpen] = useState(false);

  return (
    <ReportIssuePageProvider>
      <div className="min-h-screen bg-page">
        <SiteTopNav activeNav={activeNav} onReportIssue={() => setReportIssueOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        <ReportIssueDialog open={reportIssueOpen} onClose={() => setReportIssueOpen(false)} />
      </div>
    </ReportIssuePageProvider>
  );
}
