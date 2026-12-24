import type { ReactNode } from "react";
import { SOLID_FILL_LABEL } from "@/lib/solidFill";

export type CalloutSeverity = "low" | "warning" | "high";

const SEVERITY_TOKEN: Record<CalloutSeverity, string> = {
  low: "var(--semantic-success)",
  warning: "var(--semantic-warning)",
  high: "var(--semantic-danger)",
};

/** Darkest readable shade of each hue for the label text. */
const LABEL_COLOR: Record<CalloutSeverity, string> = {
  low: SOLID_FILL_LABEL.success,
  warning: SOLID_FILL_LABEL.warning,
  high: SOLID_FILL_LABEL.danger,
};

/**
 * Risk/compliance callout: a themed card (`brand-card`) with a severity
 * outline and a solid severity label in a header row. Status colors are
 * semantic, so they stay the same under every theme.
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
  const token = SEVERITY_TOKEN[severity];

  return (
    <div
      data-testid="callout-card"
      className={`brand-card border-[1.5px] p-[var(--card-padding)] ${className}`.trim()}
      style={{ borderColor: token }}
    >
      <div className="mb-4 flex">
        <span
          data-testid="callout-label"
          className="brand-display inline-flex items-center rounded-[var(--button-radius)] px-3 py-1 text-[13px]"
          style={{ background: token, color: LABEL_COLOR[severity] }}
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
