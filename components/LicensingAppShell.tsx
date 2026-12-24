"use client";

import { useState, type ReactNode } from "react";
import {
  LicensingSidebar,
  type LicensingSidebarActiveNav,
} from "@/components/LicensingSidebar";
import { PagePathNav } from "@/components/PagePathNav";
import { ReportIssueDialog } from "@/components/report-issue/ReportIssueDialog";
import { ReportIssuePageProvider } from "@/components/report-issue/ReportIssuePageContext";
import { useSidebarCollapse } from "@/components/SidebarCollapseProvider";
import { SidebarLayoutProvider } from "@/components/SkipToContentLink";
import { ComparisonSiteHeader } from "@/components/migration/ComparisonSiteHeader";
import { pageTitleForNav } from "@/lib/pagePath";
import { SIDEBAR_MAIN_TRANSITION_CLASS } from "@/lib/sidebarExpand";

export function LicensingAppShell({
  activeNav,
  children,
  hidePagePathNav = false,
}: {
  activeNav: LicensingSidebarActiveNav;
  children: ReactNode;
  hidePagePathNav?: boolean;
}) {
  const { collapsed, setCollapsed } = useSidebarCollapse();
  const [reportIssueOpen, setReportIssueOpen] = useState(false);

  return (
    <ReportIssuePageProvider>
      <div className="min-h-screen bg-page">
        <LicensingSidebar
          activeNav={activeNav}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          onReportIssue={() => setReportIssueOpen(true)}
        />
        <div
          className={`${SIDEBAR_MAIN_TRANSITION_CLASS} min-h-screen ${
            collapsed ? "pl-16" : "pl-64"
          }`}
        >
          <SidebarLayoutProvider collapsed={collapsed}>
            <ComparisonSiteHeader />
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              {!hidePagePathNav ? (
                <PagePathNav title={pageTitleForNav(activeNav)} />
              ) : null}
              {children}
            </main>
          </SidebarLayoutProvider>
        </div>
        <ReportIssueDialog
          open={reportIssueOpen}
          onClose={() => setReportIssueOpen(false)}
        />
      </div>
    </ReportIssuePageProvider>
  );
}
