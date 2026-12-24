"use client";

import type { LicenseAdvisorData, Recommendation } from "@/lib/licenseAdvisor";
import { SOLID_PILL } from "@/lib/solidFill";
import { Button } from "@/components/Button";
import {
  AdvisorActionStack,
  AdvisorBackLink,
  type PathCrumb,
} from "@/components/license-advisor/QuestionStep";

const BADGE_STYLES: Record<string, string> = {
  up: SOLID_PILL.warning,
  down: SOLID_PILL.danger,
  same: SOLID_PILL.success,
  new: SOLID_PILL.advise,
  addon: SOLID_PILL.info,
};

const BADGE_LABEL: Record<string, string> = {
  up: "Upgrade",
  down: "Downgrade",
  same: "No change",
  new: "Recommendation",
  addon: "Add-on",
};

export function ResultView({
  rec,
  data,
  path,
  onBack,
  onRestart,
}: {
  rec: Recommendation;
  data: LicenseAdvisorData;
  path: PathCrumb[];
  onBack: () => void;
  onRestart: () => void;
}) {
  if (rec.comingSoon) {
    return (
      <div className="mx-auto max-w-2xl">
        <span
          className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium ${BADGE_STYLES.same}`}
        >
          Coming soon
        </span>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
          Not supported yet
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Government, Education, and Non-profit use different SKU families. Coming
          soon. For now, this covers commercial licensing.
        </p>
        <div className="mt-6">
          <AdvisorActionStack>
            <Button tone="advise" onClick={onRestart}>Start over</Button>
          </AdvisorActionStack>
          <AdvisorBackLink onClick={onBack} className="mt-4" />
        </div>
      </div>
    );
  }

  const badgeClass = BADGE_STYLES[rec.badge] ?? BADGE_STYLES.new;
  const badgeLabel = BADGE_LABEL[rec.badge] ?? "Recommendation";
  const showComparison =
    rec.comparison &&
    rec.comparison.length > 0 &&
    !/\+/.test(rec.bundle);

  return (
    <div className="mx-auto max-w-2xl">
      <span
        className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
      >
        {badgeLabel}
      </span>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {rec.bundle}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Based on your answers.</p>

      {rec.factors.length > 0 ? (
        <section className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Why this
          </h3>
          <ul className="mt-2 space-y-2">
            {rec.factors.map((f) => (
              <li key={f.title} className="text-sm leading-relaxed">
                <span className="font-semibold text-foreground">{f.title}</span>
                {f.why ? (
                  <span className="text-muted-foreground"> {f.why}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {rec.warnings.length > 0 ? (
        <section className="mt-6 rounded-xl border border-warning bg-warning/10 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-warning">
            Watch out
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-foreground">
            {rec.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {rec.components.length > 0 ? (
        <section className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            What you&apos;re buying
          </h3>
          <ul className="mt-2 space-y-2">
            {rec.components.map((c) => (
              <li key={c.name} className="text-sm leading-relaxed">
                <span className="font-semibold text-foreground">{c.name}</span>
                {c.why ? (
                  <span className="text-muted-foreground"> {c.why}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {rec.alts.length > 0 ? (
        <section className="mt-6 rounded-xl border border-border bg-surface p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Alternatives
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-foreground">
            {rec.alts.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {showComparison ? (
        <details className="mt-6 rounded-xl border border-border bg-surface px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-foreground">
            See full comparison
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Today
              </p>
              <ul className="space-y-2">
                {rec.comparison!.map((row) => (
                  <li
                    key={`from-${row.service}`}
                    className="rounded-lg border border-border px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-foreground">{row.service}</span>{" "}
                    <span className="text-muted-foreground">{row.fromLabel}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Recommended
              </p>
              <ul className="space-y-2">
                {rec.comparison!.map((row) => {
                  const tone =
                    row.direction === "up"
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : row.direction === "down"
                        ? "border-danger/30 bg-danger/5"
                        : "border-border";
                  const mark =
                    row.direction === "up" ? "+" : row.direction === "down" ? "−" : "↔";
                  return (
                    <li
                      key={`to-${row.service}`}
                      className={`rounded-lg border px-3 py-2 text-sm ${tone}`}
                    >
                      <span className="font-medium text-foreground">
                        {mark} {row.service}
                      </span>{" "}
                      <span className="text-muted-foreground">{row.toLabel}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </details>
      ) : null}

      <div className="mt-6 rounded-xl border border-[color-mix(in_srgb,var(--module-advise)_20%,var(--border))] bg-[color-mix(in_srgb,var(--module-advise)_5%,var(--surface))] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent-text">
          How we rank
        </p>
        <p className="mt-1.5 text-sm text-foreground">{data.rankingNote}</p>
      </div>

      {path.length > 0 ? (
        <p className="mt-4 text-xs text-muted-foreground">
          <span className="font-semibold">Path ({path.length} questions):</span>{" "}
          {path.map((p) => `${p.q} > ${p.a}`).join(" · ")}
        </p>
      ) : null}

      <div className="mt-6">
        <AdvisorActionStack>
          <Button tone="advise" onClick={onRestart}>Start over</Button>
        </AdvisorActionStack>
        <AdvisorBackLink onClick={onBack} className="mt-4" />
      </div>
    </div>
  );
}
