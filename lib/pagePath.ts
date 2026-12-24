import type { LicensingSidebarActiveNav } from "@/components/LicensingSidebar";

export const HOME_TITLE = "Home" as const;
export const COMPARE_TITLE = "Compare" as const;
export const ADVISE_TITLE = "Advise" as const;
export const VISUALIZE_TITLE = "Visualize" as const;

export function pageTitleForNav(activeNav: LicensingSidebarActiveNav): string {
  switch (activeNav) {
    case "home":
      return HOME_TITLE;
    case "compare":
      return COMPARE_TITLE;
    case "advise":
      return ADVISE_TITLE;
    case "visualize":
      return VISUALIZE_TITLE;
  }
}
