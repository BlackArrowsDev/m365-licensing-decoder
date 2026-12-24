import Link from "next/link";
import { SignArrow } from "@/components/subway/SignArrow";
import { SignBand } from "@/components/subway/SignBand";
import {
  liveCtaClassName,
  type LandingModule,
} from "@/lib/landingModules";

const ctaBaseClass =
  "mt-6 inline-flex w-full items-center justify-center rounded-[6px] px-5 py-3 font-display text-sm font-semibold transition";

const cardClass =
  "group flex h-full flex-col overflow-hidden rounded-[8px] border border-border bg-surface shadow-card transition hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page";

export function ModuleCard({ module }: { module: LandingModule }) {
  const ctaClass = module.comingSoon
    ? `${ctaBaseClass} bg-line-gray font-semibold text-line-gray-ink`
    : `${ctaBaseClass} ${liveCtaClassName(module.ctaTone)}`;

  const body = (
    <>
      <SignBand
        variant="card"
        title={
          <h3 className="text-[22px] font-bold leading-[1.1] tracking-[-0.01em]">
            {module.title}
          </h3>
        }
        trailing={<SignArrow direction="right" />}
      />
      <div className="flex flex-1 flex-col p-5">
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
          {module.description}
        </p>
        <span className={ctaClass}>{module.ctaLabel}</span>
      </div>
    </>
  );

  if (module.comingSoon) {
    return (
      <div className={cardClass} aria-disabled="true" title="Coming soon">
        {body}
      </div>
    );
  }

  return (
    <Link href={module.href} className={cardClass}>
      {body}
    </Link>
  );
}
