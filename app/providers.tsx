"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { SidebarCollapseProvider } from "@/components/SidebarCollapseProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="m365-dashboard-theme"
    >
      <SidebarCollapseProvider>{children}</SidebarCollapseProvider>
    </ThemeProvider>
  );
}
