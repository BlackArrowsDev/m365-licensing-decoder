import { Fragment } from "react";
import { SignArrow } from "@/components/subway/SignArrow";
import {
  PLAN_TRANSITION_PLAIN_SEP,
  formatPlanTransitionLabel,
  splitPlanTransitionHeading,
} from "@/lib/planTransitionLabel";

type PlanTransitionLabelProps = {
  /** Explicit from/to plan names. */
  from?: string;
  to?: string;
  /** Full heading that may contain " → " or " > " between plan names. */
  heading?: string;
  className?: string;
  chevronClassName?: string;
};

/**
 * Renders a from/to plan pair with a sign arrow separator.
 * Prefer this over Unicode arrows in product UI.
 */
export function PlanTransitionLabel({
  from,
  to,
  heading,
  className,
  chevronClassName = "mx-1.5 inline-block h-[0.85em] w-[0.85em] shrink-0 align-[-0.1em] text-muted-foreground",
}: PlanTransitionLabelProps) {
  const parts =
    from != null && to != null
      ? [from, to]
      : heading != null
        ? splitPlanTransitionHeading(heading)
        : [];

  if (parts.length === 0) return null;

  if (parts.length === 1) {
    return <span className={className}>{parts[0]}</span>;
  }

  const accessible =
    parts.length === 2
      ? formatPlanTransitionLabel(parts[0]!, parts[1]!)
      : parts.join(PLAN_TRANSITION_PLAIN_SEP);

  return (
    <span className={className}>
      <span className="sr-only">{accessible}</span>
      <span aria-hidden className="inline">
        {parts.map((part, index) => (
          <Fragment key={`${part}-${index}`}>
            {index > 0 ? (
              <SignArrow direction="right" className={chevronClassName} />
            ) : null}
            {part}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
