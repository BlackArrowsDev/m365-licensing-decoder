import type { Metadata } from "next";
import { LicensingAppShell } from "@/components/LicensingAppShell";

export const metadata: Metadata = {
  title: "Visualize | Microsoft 365",
  description: "See how Microsoft 365 capabilities stack across tiers. Coming soon.",
};

export default function VisualizePage() {
  return (
    <LicensingAppShell activeNav="visualize">
      <p className="text-sm text-muted-foreground">
        See how capabilities stack across tiers. Coming soon.
      </p>
    </LicensingAppShell>
  );
}
