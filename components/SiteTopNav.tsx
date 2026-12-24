"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ReportIssueTrigger } from "@/components/report-issue/ReportIssueTrigger";
import { APP_DISPLAY_NAME, APP_LOGO_LABEL } from "@/lib/appBrand";
import { SITE_NAV_ITEMS, type SiteNavItem, type SiteNavKey } from "@/lib/pagePath";
import { repoNameFromUrl, resolveRepoUrl } from "@/lib/reportIssue";
import { HOME_HREF } from "@/lib/routes";
import { SITE_HEADER_HEIGHT_VAR, publishElementHeightVar } from "@/lib/stickyLayout";

const REPO_URL = resolveRepoUrl(process.env.NEXT_PUBLIC_REPO_URL);

const FOCUS_RING =
  "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-header-bg";

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

function NavItem({ item, isActive }: { item: SiteNavItem; isActive: boolean }) {
  if (item.isComingSoon) {
    return (
      <span
        aria-disabled="true"
        title="Coming soon"
        className="inline-flex cursor-default items-baseline gap-1.5 whitespace-nowrap text-header-muted opacity-60"
      >
        {item.title}
        <span className="hidden text-xs sm:inline">soon</span>
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={`${FOCUS_RING} whitespace-nowrap transition-colors hover:text-header-fg ${
        isActive ? "text-header-fg" : "text-header-muted"
      }`}
    >
      {item.title}
    </Link>
  );
}

/** Site header: wordmark, repository link, module links, and page actions in one bar. */
export function SiteTopNav({
  activeNav,
  onReportIssue,
}: {
  activeNav: SiteNavKey;
  onReportIssue: () => void;
}) {
  const headerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return publishElementHeightVar(header, SITE_HEADER_HEIGHT_VAR);
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-20 border-b border-[var(--header-border)] bg-header-bg text-header-fg"
    >
      <h1 className="sr-only">{APP_DISPLAY_NAME}</h1>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <Link
          href={HOME_HREF}
          aria-label={`${APP_DISPLAY_NAME} home`}
          className={`${FOCUS_RING} brand-display shrink-0 whitespace-nowrap text-lg text-header-fg`}
        >
          {APP_LOGO_LABEL}
        </Link>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${repoNameFromUrl(REPO_URL)} on GitHub`}
          className={`${FOCUS_RING} hidden shrink-0 items-center gap-2 border border-[var(--header-border)] px-3 py-1 text-sm text-header-muted transition-colors hover:text-header-fg lg:inline-flex`}
          style={{ borderRadius: "var(--radius-md)" }}
        >
          <GitHubIcon />
          {repoNameFromUrl(REPO_URL)}
        </a>
        <nav
          aria-label="Product areas"
          className="flex min-w-0 items-center gap-4 overflow-x-auto text-sm font-medium sm:gap-6 sm:text-[15px]"
        >
          {SITE_NAV_ITEMS.map((item) => (
            <NavItem key={item.key} item={item} isActive={item.key === activeNav} />
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <ReportIssueTrigger className={FOCUS_RING} onClick={onReportIssue} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
