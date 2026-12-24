import {
  researchEditorialEyebrowClassName,
  researchEditorialHeadingClassName,
  researchEditorialLeadClassName,
  researchEditorialRootClassName,
} from "@/lib/researchCalloutPanel";

/** Plain label for the same-plan comparison gate. */
export const SAME_PLAN_PROMPT_EYEBROW = "Choose plans";

/**
 * Informational prompt when `/migrate/[from]/[to]` uses the same plan twice.
 * Editorial style only — no accent wash, tongue, or risk chrome.
 */
export function SamePlanComparisonPrompt() {
  return (
    <div className={researchEditorialRootClassName} role="status">
      <p className={researchEditorialEyebrowClassName}>{SAME_PLAN_PROMPT_EYEBROW}</p>
      <h2 className={researchEditorialHeadingClassName}>
        Choose two different plans
      </h2>
      <p className={researchEditorialLeadClassName}>
        Pick a current plan and a different one to compare. Feature differences,
        pricing, and risk appear once the two plans differ.
      </p>
    </div>
  );
}
