import { PlanTransitionLabel } from "@/components/PlanTransitionLabel";
import {
  RESEARCH_EDITORIAL_EYEBROW,
  researchEditorialEyebrowClassName,
  researchEditorialHairlineClassName,
  researchEditorialHeadingClassName,
  researchEditorialNoteClassName,
  researchEditorialRootClassName,
} from "@/lib/researchCalloutPanel";
import type { ResearchCallout } from "@/lib/transitionResearch";

const sectionLabelClassName =
  "text-xs font-medium uppercase tracking-wide text-muted-foreground";

export function LicensingResearchEditorial({
  callouts,
  goodFor = null,
}: {
  callouts: ResearchCallout[];
  /** Why someone would make this move. From getTransitionGoodFor. */
  goodFor?: string | null;
}) {
  if (callouts.length === 0 && !goodFor) return null;

  const [lead, ...rest] = callouts;

  return (
    <section
      data-testid="licensing-research-editorial"
      className={researchEditorialRootClassName}
      aria-label="Licensing research"
    >
      <p className={researchEditorialEyebrowClassName}>{RESEARCH_EDITORIAL_EYEBROW}</p>

      {lead ? (
        <>
          <h2 className={researchEditorialHeadingClassName}>
            <PlanTransitionLabel heading={lead.heading} />
          </h2>
          {goodFor ? (
            <div className="mt-3">
              <p className={sectionLabelClassName}>Good for</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">
                {goodFor}
              </p>
            </div>
          ) : null}
          <div className="mt-3">
            <p className={sectionLabelClassName}>What changes</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">
              {lead.body}
            </p>
          </div>
          {lead.bullets && lead.bullets.length > 0 ? (
            <ul className={`mt-3 list-inside list-disc ${researchEditorialNoteClassName}`}>
              {lead.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
        </>
      ) : goodFor ? (
        <div className="mt-3">
          <p className={sectionLabelClassName}>Good for</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{goodFor}</p>
        </div>
      ) : null}

      {rest.map((c) => (
        <div key={`${c.heading}-${c.body.slice(0, 24)}`}>
          <hr className={researchEditorialHairlineClassName} />
          <p className="text-sm font-semibold text-foreground">
            <PlanTransitionLabel heading={c.heading} />
          </p>
          <p className={`mt-2 ${researchEditorialNoteClassName}`}>{c.body}</p>
          {c.bullets && c.bullets.length > 0 ? (
            <ul className={`mt-2 list-inside list-disc ${researchEditorialNoteClassName}`}>
              {c.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </section>
  );
}
