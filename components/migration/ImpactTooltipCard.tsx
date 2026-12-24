import type { CSSProperties } from "react";
import type { RowImpactPresentation } from "@/lib/migrationRowImpact";
import type { ImpactSeverity, ImpactType } from "@/lib/types";
import { SOLID_PILL } from "@/lib/solidFill";

function cn(...parts: (string | false | undefined | null)[]): string {
  return parts.filter(Boolean).join(" ");
}

function severityLabel(s: ImpactSeverity): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function severityClasses(severity: ImpactSeverity): string {
  switch (severity) {
    case "critical":
      return "bg-danger text-ink-on-danger";
    case "high":
      return "bg-warning text-ink-on-warning";
    case "medium":
      return "border border-warning text-status-warning-text";
    case "low":
      return SOLID_PILL.muted;
  }
}

function impactTypeLabel(t: ImpactType): string {
  switch (t) {
    case "user":       return "User Impact";
    case "admin":      return "Admin / IT";
    case "compliance": return "Compliance";
    case "mixed":      return "User & Admin";
  }
}

/** Same muted fill as SOLID_PILL.muted, with foreground ink instead of a status color. */
function neutralImpactTypeTile(): string {
  return SOLID_PILL.muted.replaceAll("text-muted-foreground", "text-foreground");
}

function pill(label: string, className: string) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[4px] px-2 py-0.5 text-xs font-semibold uppercase leading-none tracking-wider",
        className,
      )}
    >
      {label}
    </span>
  );
}

function truncate(s: string, max = 120): string {
  if (s.length <= max) return s;
  const cut = s.lastIndexOf(" ", max);
  return (cut > 60 ? s.slice(0, cut) : s.slice(0, max)) + "…";
}

export function ImpactTooltipCard({
  impact,
  onOpenDrawer,
  placement,
  style,
  onShow,
  onHide,
}: {
  impact: RowImpactPresentation;
  onOpenDrawer: (() => void) | null;
  placement: "left" | "right";
  style: CSSProperties;
  onShow: () => void;
  onHide: () => void;
}) {
  const hasDetail = !!(
    impact.userFacingNote ||
    impact.adminFacingNote ||
    impact.complianceFacingNote
  );
  const summary =
    impact.adminFacingNote ||
    impact.userFacingNote ||
    impact.complianceFacingNote ||
    impact.message ||
    null;
  const hasMeta = !!(impact.severity || impact.impactType || impact.isRegression);

  return (
    <div
      role="tooltip"
      onMouseEnter={onShow}
      onMouseLeave={onHide}
      style={style}
      className="hover-reveal-fade relative z-50 w-72 rounded-xl border border-border bg-surface shadow-xl shadow-black/50"
    >
      <div className="p-3.5">
        {hasMeta && (
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {impact.severity && pill(severityLabel(impact.severity), severityClasses(impact.severity))}
            {impact.impactType && pill(impactTypeLabel(impact.impactType), neutralImpactTypeTile())}
            {impact.isRegression && pill("Regression", SOLID_PILL.warning)}
          </div>
        )}
        {summary && (
          <p className="mb-2.5 text-xs leading-snug text-muted-foreground">
            {truncate(summary)}
          </p>
        )}
        {hasDetail && onOpenDrawer && (
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text hover:opacity-90 focus:outline-none focus-visible:underline"
          >
            See full impact
            <svg
              className="h-3 w-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 16 16"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </button>
        )}
      </div>
      <div
        aria-hidden
        className={cn(
          "absolute -bottom-[7px] h-3 w-3 rotate-45 border-b border-r border-border bg-surface",
          placement === "left" ? "left-4" : "right-4",
        )}
      />
    </div>
  );
}
