import type { ReactNode } from "react";
import { CALLOUT_SEVERITY } from "@/lib/solidFill";

export type CalloutSeverity = "low" | "warning" | "high";

/**
 * Risk/compliance callout: a themed card (`brand-card`) with a severity
 * outline and a solid severity label in a header row. Outline and label
 * follow the theme fill, so they restyle with DESIGN.md.
 */
export function CalloutCard({
  severity,
  label,
  children,
  className = "",
}: {
  severity: CalloutSeverity;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const tone = CALLOUT_SEVERITY[severity];

  return (
    <div
      data-testid="callout-card"
      className={`brand-card border-[1.5px] p-[var(--card-padding)] ${className}`.trim()}
      style={{ borderColor: tone.border }}
    >
      <div className="mb-4 flex">
        <span
          data-testid="callout-label"
          className={`brand-display inline-flex items-center rounded-[var(--button-radius)] px-3 py-1 text-[13px] ${tone.label}`}
        >
          {label}
        </span>
      </div>
      <div className="text-foreground">{children}</div>
    </div>
  );
}

export function CalloutDiffCounts({
  additions,
  downgrades,
  breaking,
}: {
  additions: number;
  downgrades: number;
  breaking: number;
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-display text-sm">
      <span>
        <span className="font-semibold text-success">+{additions}</span>{" "}
        <span className="text-muted-foreground">additions</span>
      </span>
      <span>
        <span className="font-semibold text-warning">~{downgrades}</span>{" "}
        <span className="text-muted-foreground">downgrades</span>
      </span>
      <span>
        <span className="font-semibold text-danger">!{breaking}</span>{" "}
        <span className="text-muted-foreground">breaking</span>
      </span>
    </div>
  );
}
