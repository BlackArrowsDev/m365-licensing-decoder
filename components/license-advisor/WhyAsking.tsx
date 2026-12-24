"use client";

import type { GlossaryEntry } from "@/lib/licenseAdvisor";

export function WhyAsking({
  intro,
  glossary,
}: {
  intro: string;
  glossary: GlossaryEntry[];
}) {
  return (
    <details className="mb-4 rounded-lg border border-border bg-surface px-4 py-3">
      <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
        Why we&apos;re asking
      </summary>
      <p className="mt-3 text-sm leading-relaxed text-foreground">{intro}</p>
      {glossary.length > 0 ? (
        <dl className="mt-3 space-y-2">
          {glossary.map((g) => (
            <div key={g.term}>
              <dt className="text-sm font-semibold text-foreground">{g.term}</dt>
              <dd className="text-sm text-muted-foreground">{g.def}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </details>
  );
}
