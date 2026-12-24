"use client";

import type { ReactNode } from "react";
import type { QuestionOption } from "@/lib/licenseAdvisor";
import { Button } from "@/components/Button";
import { ComplianceCalloutBox } from "@/components/license-advisor/ComplianceCalloutBox";
import { WhyAsking } from "@/components/license-advisor/WhyAsking";
import type { ComplianceCallout, GlossaryEntry } from "@/lib/licenseAdvisor";

export interface PathCrumb {
  q: string;
  a: string;
}

export function AdvisorActionStack({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-2">{children}</div>;
}

export function AdvisorBackLink({
  onClick,
  className = "mt-4",
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <Button variant="text" fullWidth={false} onClick={onClick} className={className}>
      Back
    </Button>
  );
}

export function PathCrumbs({
  path,
  className = "mb-4",
}: {
  path: PathCrumb[];
  className?: string;
}) {
  if (!path.length) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`.trim()} aria-label="Answer path">
      {path.map((p) => (
        <span
          key={`${p.q}:${p.a}`}
          className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground"
        >
          <span className="font-semibold text-foreground">{p.q}:</span> {p.a}
        </span>
      ))}
    </div>
  );
}

export function QuestionStep({
  title,
  hint,
  compliance,
  whyIntro,
  glossary,
  portalHelp,
  options,
  multi,
  selected,
  onSelect,
  onToggle,
  onContinue,
  onSkip,
  showSkip,
  onBack,
}: {
  title: string;
  hint?: string;
  compliance?: ComplianceCallout | null;
  whyIntro: string;
  glossary: GlossaryEntry[];
  portalHelp?: string | null;
  options: QuestionOption[];
  multi?: boolean;
  selected?: Set<string>;
  onSelect?: (value: string, option: QuestionOption) => void;
  onToggle?: (value: string) => void;
  onContinue?: () => void;
  onSkip?: () => void;
  showSkip?: boolean;
  onBack?: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {title}
      </h2>
      {hint ? (
        <p className="mt-2 text-sm text-muted-foreground">{hint}</p>
      ) : null}

      {compliance ? <div className="mt-4"><ComplianceCalloutBox callout={compliance} /></div> : null}

      <div className="mt-4">
        <WhyAsking intro={whyIntro} glossary={glossary} />
      </div>

      <div className="mt-2 space-y-2" role={multi ? "group" : "listbox"}>
        {options.map((opt) => {
          const isSelected = multi ? selected?.has(opt.value) : false;
          const isComingSoon = opt.terminal === "coming_soon";
          return (
            <button
              key={opt.value}
              type="button"
              role={multi ? "checkbox" : "option"}
              aria-checked={multi ? isSelected : undefined}
              aria-disabled={isComingSoon ? true : undefined}
              disabled={isComingSoon}
              aria-label={
                isComingSoon ? `${opt.label} (coming soon)` : undefined
              }
              title={isComingSoon ? "Coming soon" : undefined}
              onClick={() => {
                if (isComingSoon) return;
                if (multi) onToggle?.(opt.value);
                else onSelect?.(opt.value, opt);
              }}
              className={`flex w-full flex-col rounded-xl border px-4 py-3 text-left transition ${
                isComingSoon
                  ? "option-coming-soon cursor-not-allowed border-border bg-surface"
                  : isSelected
                    ? "border-[var(--module-advise)] bg-[color-mix(in_srgb,var(--module-advise)_8%,var(--surface))] shadow-sm"
                    : "border-border bg-surface hover:border-[color-mix(in_srgb,var(--module-advise)_40%,var(--border))] hover:bg-[color-mix(in_srgb,var(--module-advise)_5%,var(--surface))]"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`text-sm font-semibold ${
                    isComingSoon ? "text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {opt.label}
                </span>
                {isComingSoon ? (
                  <span className="soon-chip">soon</span>
                ) : null}
              </span>
              {opt.desc ? (
                <span className="mt-1 text-sm text-muted-foreground">{opt.desc}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {portalHelp && !compliance ? (
        <details className="mt-4 rounded-lg border border-border bg-surface px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
            How do I find this?
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{portalHelp}</p>
        </details>
      ) : null}

      {multi ? (
        <div className="mt-4">
          <AdvisorActionStack>
            <Button tone="advise" onClick={onContinue}>Continue</Button>
            {showSkip ? (
              <Button variant="secondary" onClick={onSkip}>
                Skip
              </Button>
            ) : null}
          </AdvisorActionStack>
        </div>
      ) : null}

      {onBack ? <AdvisorBackLink onClick={onBack} className="mt-4" /> : null}
    </div>
  );
}
