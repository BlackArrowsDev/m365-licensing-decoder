"use client";

import { CalloutCard } from "@/components/CalloutCard";
import type { ComplianceCallout } from "@/lib/licenseAdvisor";

export function ComplianceCalloutBox({ callout }: { callout: ComplianceCallout }) {
  return (
    <CalloutCard severity="warning" label="Compliance · Verify" className="mb-4">
      <div role="note">
        <p className="text-sm font-semibold text-foreground">{callout.headline}</p>
        <p className="mt-2 text-sm leading-relaxed text-foreground">{callout.rule}</p>
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">
            Verify in your tenant
          </summary>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
            {callout.verify.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </details>
      </div>
    </CalloutCard>
  );
}
