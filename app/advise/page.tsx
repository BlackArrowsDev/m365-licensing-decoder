import type { Metadata } from "next";
import { AdvisorFlow } from "@/components/license-advisor/AdvisorFlow";
import { LicensingAppShell } from "@/components/LicensingAppShell";
import { loadLicenseAdvisorData } from "@/lib/licenseAdvisorData";

export const metadata: Metadata = {
  title: "Advise | Microsoft 365",
  description:
    "Answer a few questions. Find the right Microsoft 365 license for your organization.",
};

export default function AdvisePage() {
  const data = loadLicenseAdvisorData();

  return (
    <LicensingAppShell activeNav="advise" hidePagePathNav>
      <AdvisorFlow data={data} />
    </LicensingAppShell>
  );
}
