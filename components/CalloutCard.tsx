import type { CSSProperties, ReactNode } from "react";
import { SOLID_FILL_LABEL } from "@/lib/solidFill";

export type CalloutSeverity = "low" | "warning" | "high";

/** Approved downward-tongue path (viewBox 0 0 392 44). */
export const CALLOUT_TONGUE_PATH =
  "M 0,0 A 28 28 0 0 1 28,28 L 28,28 A 16 16 0 0 0 44,44 L 348,44 A 16 16 0 0 0 364,28 L 364,28 A 28 28 0 0 1 392,0 Z";

const TONGUE_WIDTH = 392;
const TONGUE_HEIGHT = 44;

const SEVERITY_TOKEN: Record<CalloutSeverity, string> = {
  low: "var(--semantic-success)",
  warning: "var(--semantic-warning)",
  high: "var(--semantic-danger)",
};

/** Darkest readable shade of each hue for the tongue label. */
const LABEL_COLOR: Record<CalloutSeverity, string> = {
  low: SOLID_FILL_LABEL.success,
  warning: SOLID_FILL_LABEL.warning,
  high: SOLID_FILL_LABEL.danger,
};

function cardBackground(severity: CalloutSeverity): string {
  const surface = "var(--surface)";
  const backgrounds: Record<CalloutSeverity, string> = {
    low: surface,
    warning: surface,
    high: surface,
  };
  return backgrounds[severity];
}

/**
 * Risk/compliance callout: plain rounded card + fixed SVG tongue hanging down
 * from the top edge. Tongue is only for low/warning/high — not informational research.
 */
export function CalloutCard({
  severity,
  label,
  children,
  tongueInset = 40,
  className = "",
}: {
  severity: CalloutSeverity;
  label: string;
  children: ReactNode;
  tongueInset?: number;
  className?: string;
}) {
  const token = SEVERITY_TOKEN[severity];
  const cardStyle: CSSProperties = {
    borderColor: token,
    background: cardBackground(severity),
  };

  return (
    <div
      data-testid="callout-card"
      className={`relative rounded-lg border-[1.5px] bg-surface p-5 pt-16 shadow-card ${className}`.trim()}
      style={cardStyle}
    >
      <svg
        data-testid="callout-tongue-svg"
        className="pointer-events-none absolute top-0 overflow-visible"
        style={{ left: tongueInset, width: TONGUE_WIDTH, height: TONGUE_HEIGHT }}
        viewBox={`0 0 ${TONGUE_WIDTH} ${TONGUE_HEIGHT}`}
        aria-hidden
      >
        <path
          data-testid="callout-tongue-path"
          d={CALLOUT_TONGUE_PATH}
          fill={token}
        />
      </svg>

      <div
        data-testid="callout-tongue-label"
        className="pointer-events-none absolute top-0 flex items-center justify-center px-4 font-display font-bold text-[13px]"
        style={{
          left: tongueInset,
          width: TONGUE_WIDTH,
          height: TONGUE_HEIGHT,
          color: LABEL_COLOR[severity],
        }}
      >
        {label}
      </div>

      <div className="relative text-foreground">{children}</div>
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
