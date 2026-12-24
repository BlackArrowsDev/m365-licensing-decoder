"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import Link from "next/link";
import { AppLogo } from "@/components/AppLogo";
import { SidebarModuleMark } from "@/components/SidebarModuleMark";
import { useSidebarCollapse } from "@/components/SidebarCollapseProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ReportIssueTrigger } from "@/components/report-issue/ReportIssueTrigger";
import {
  ADVISE_HREF,
  COMPARE_HREF,
  HOME_HREF,
  VISUALIZE_HREF,
} from "@/lib/routes";
import { MODULE_MARKS, type LineName } from "@/lib/lineIdentity";
import {
  SIDEBAR_ASIDE_TRANSITION_CLASS,
  SIDEBAR_COLLAPSE_TRANSITION_MS,
  SIDEBAR_HOVER_EXPAND_DELAY_MS,
  SIDEBAR_LABELS_HIDDEN_CLASS,
  SIDEBAR_LABELS_VISIBLE_CLASS,
} from "@/lib/sidebarExpand";

export type LicensingSidebarActiveNav =
  | "home"
  | "compare"
  | "advise"
  | "visualize";

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`sidebar-chevron-transition ${collapsed ? "" : "rotate-180"}`}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

type NavItemProps = {
  href: string;
  title: string;
  isActive: boolean;
  collapsed: boolean;
  line: LineName;
  comingSoon?: boolean;
};

function navItemLayoutClass(collapsed: boolean): string {
  return collapsed
    ? "sidebar-nav-link sidebar-nav-item sidebar-nav-item-collapsed rounded-[10px] p-3"
    : "sidebar-nav-link sidebar-nav-item sidebar-nav-item-expanded rounded-[10px] px-3 py-3";
}

function NavItem({
  href,
  title,
  isActive,
  collapsed,
  line,
  comingSoon,
}: NavItemProps) {
  const disabled = Boolean(comingSoon);
  const active = isActive && !disabled;
  const labelVisibilityClass = collapsed
    ? SIDEBAR_LABELS_HIDDEN_CLASS
    : SIDEBAR_LABELS_VISIBLE_CLASS;

  const stateClass = [
    active ? "sidebar-nav-item-active" : "",
    disabled ? "sidebar-nav-item-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span data-nav-icon className="shrink-0">
        <SidebarModuleMark
          expanded={!collapsed}
          name={title}
          line={line}
        />
      </span>
      <span
        aria-hidden={collapsed}
        className={`sidebar-label-transition ${labelVisibilityClass}`}
      >
        <span>
          {disabled ? (
            <span className="sidebar-nav-soon-chip" aria-hidden={collapsed}>
              soon
            </span>
          ) : null}
        </span>
      </span>
    </>
  );

  if (disabled) {
    return (
      <div
        aria-disabled="true"
        aria-label={`${title} (coming soon)`}
        title="Coming soon"
        className={`${navItemLayoutClass(collapsed)} ${stateClass}`.trim()}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={title}
      title={collapsed ? title : undefined}
      className={`${navItemLayoutClass(collapsed)} ${stateClass}`.trim()}
    >
      {content}
    </Link>
  );
}

export function LicensingSidebar({
  activeNav,
  collapsed,
  onCollapsedChange,
  onReportIssue = () => undefined,
}: {
  activeNav: LicensingSidebarActiveNav;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  onReportIssue?: () => void;
}) {
  const asideRef = useRef<HTMLElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Lives in the provider so click-to-close suppress survives module remounts. */
  const { suppressHoverRef } = useSidebarCollapse();
  const showIconRail = collapsed;

  useEffect(
    () => () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    },
    [],
  );

  const clearHoverTimer = () => {
    if (!hoverTimerRef.current) return;
    clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = null;
  };

  const releaseHoverSuppress = () => {
    window.setTimeout(() => {
      if (asideRef.current?.matches(":hover")) return;
      suppressHoverRef.current = false;
    }, SIDEBAR_COLLAPSE_TRANSITION_MS);
  };

  const collapseFromPointer = () => {
    clearHoverTimer();
    suppressHoverRef.current = true;
    onCollapsedChange(true);
  };

  const handleMouseEnter = () => {
    if (!collapsed || suppressHoverRef.current) return;
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      if (suppressHoverRef.current) return;
      onCollapsedChange(false);
    }, SIDEBAR_HOVER_EXPAND_DELAY_MS);
  };

  const handleMouseLeave = () => {
    clearHoverTimer();
    if (!suppressHoverRef.current) return;
    releaseHoverSuppress();
  };

  const handleAsideClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, .sidebar-nav-item")) return;
    if (collapsed) {
      clearHoverTimer();
      suppressHoverRef.current = false;
      onCollapsedChange(false);
      return;
    }
    collapseFromPointer();
  };

  const handleToggleCollapsed = () => {
    if (collapsed) {
      clearHoverTimer();
      suppressHoverRef.current = false;
      onCollapsedChange(false);
      return;
    }
    collapseFromPointer();
  };

  return (
    <aside
      ref={asideRef}
      className={`${SIDEBAR_ASIDE_TRANSITION_CLASS} fixed inset-y-0 left-0 z-20 flex flex-col border-r border-sidebar-border bg-sidebar shadow-card ${
        showIconRail ? "w-16" : "w-64"
      }`}
      aria-label="Primary"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleAsideClick}
    >
      <div
        className={`sidebar-section-transition border-b border-sidebar-border pt-4 pb-2 ${
          showIconRail ? "px-2" : "px-3"
        }`}
      >
        <Link
          href={HOME_HREF}
          aria-label="Home"
          className={`${navItemLayoutClass(showIconRail)} transition-opacity hover:opacity-90`}
        >
          <span data-nav-icon className="shrink-0">
            <AppLogo expanded={!showIconRail} />
          </span>
          <span
            aria-hidden
            className={`sidebar-label-transition ${
              showIconRail
                ? SIDEBAR_LABELS_HIDDEN_CLASS
                : SIDEBAR_LABELS_VISIBLE_CLASS
            }`}
          >
            <span />
          </span>
        </Link>
      </div>

      <nav
        className={`sidebar-section-transition flex flex-1 flex-col gap-1 py-4 ${
          showIconRail ? "px-2" : "px-3"
        }`}
        aria-label="Product areas"
      >
        <NavItem
          href={COMPARE_HREF}
          title="Compare"
          isActive={activeNav === "compare"}
          collapsed={showIconRail}
          line={MODULE_MARKS.compare.line}
        />
        <NavItem
          href={ADVISE_HREF}
          title="Advise"
          isActive={activeNav === "advise"}
          collapsed={showIconRail}
          line={MODULE_MARKS.advise.line}
        />
        <NavItem
          href={VISUALIZE_HREF}
          title="Visualize"
          isActive={activeNav === "visualize"}
          collapsed={showIconRail}
          line={MODULE_MARKS.visualize.line}
          comingSoon
        />
      </nav>

      <div
        className={`sidebar-section-transition flex flex-col gap-2 border-t border-sidebar-border py-3 ${
          showIconRail ? "items-center px-2" : "px-3"
        }`}
      >
        <ReportIssueTrigger collapsed={showIconRail} onClick={onReportIssue} />
        <div
          className={
            showIconRail
              ? "flex flex-col items-center gap-2"
              : "flex items-center justify-between gap-2"
          }
        >
          <ThemeToggle />
          <button
            type="button"
            onClick={handleToggleCollapsed}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition hover:bg-accent/5 hover:text-foreground"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronIcon collapsed={collapsed} />
          </button>
        </div>
      </div>
    </aside>
  );
}
