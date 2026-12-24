import { ADVISE_HREF, COMPARE_HREF, VISUALIZE_HREF } from "@/lib/routes";

export const COMPARE_TITLE = "Compare" as const;
export const ADVISE_TITLE = "Advise" as const;
export const VISUALIZE_TITLE = "Visualize" as const;

/** The area a page belongs to; the top nav marks it as current. */
export type SiteNavKey = "home" | "compare" | "advise" | "visualize";

export type SiteNavItem = {
  key: Exclude<SiteNavKey, "home">;
  title: string;
  href: string;
  isComingSoon?: boolean;
};

/** Modules in the top nav, left to right. */
export const SITE_NAV_ITEMS: readonly SiteNavItem[] = [
  { key: "compare", title: COMPARE_TITLE, href: COMPARE_HREF },
  { key: "advise", title: ADVISE_TITLE, href: ADVISE_HREF },
  { key: "visualize", title: VISUALIZE_TITLE, href: VISUALIZE_HREF, isComingSoon: true },
];
