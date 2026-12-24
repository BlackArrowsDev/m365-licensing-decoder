import {
  modulePrimaryFillClass,
  type ModuleTone,
} from "@/lib/moduleColors";
import { ADVISE_HREF, COMPARE_HREF, VISUALIZE_HREF } from "@/lib/routes";

export type LandingModuleCtaTone = ModuleTone;

export type LandingModule = {
  id: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  ctaTone: LandingModuleCtaTone;
  comingSoon: boolean;
};

export function getLandingModules(): LandingModule[] {
  return [
    {
      id: "compare",
      title: "Compare",
      description:
        "See two plans side by side. Features, pricing, and the risk of moving between them.",
      href: COMPARE_HREF,
      ctaLabel: "Open Compare",
      ctaTone: "compare",
      comingSoon: false,
    },
    {
      id: "advise",
      title: "Advise",
      description: "Answer a few questions. Land on the right plan.",
      href: ADVISE_HREF,
      ctaLabel: "Open Advise",
      ctaTone: "advise",
      comingSoon: false,
    },
    {
      id: "visualize",
      title: "Visualize",
      description: "See how capabilities stack across tiers.",
      href: VISUALIZE_HREF,
      ctaLabel: "Soon",
      ctaTone: "visualize",
      comingSoon: true,
    },
  ];
}

export function liveCtaClassName(tone: LandingModuleCtaTone): string {
  return modulePrimaryFillClass(tone, { groupHover: true });
}
