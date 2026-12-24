import type { Metadata } from "next";
import { LandingHub } from "@/components/landing/LandingHub";
import { LicensingAppShell } from "@/components/LicensingAppShell";
import { APP_DISPLAY_NAME } from "@/lib/appBrand";

export const metadata: Metadata = {
  title: APP_DISPLAY_NAME,
  description:
    "Find the right Microsoft 365 license. Compare plans, get one clear recommendation, and see how capabilities stack.",
};

export default function Home() {
  return (
    <LicensingAppShell activeNav="home" hidePagePathNav>
      <LandingHub />
    </LicensingAppShell>
  );
}
