"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  SIDEBAR_SKIP_LINK_TRANSITION_CLASS,
  skipLinkLeftClass,
} from "@/lib/sidebarExpand";

type SidebarLayoutContextValue = {
  collapsed: boolean;
};

const SidebarLayoutContext = createContext<SidebarLayoutContextValue>({
  collapsed: true,
});

export function SidebarLayoutProvider({
  collapsed,
  children,
}: {
  collapsed: boolean;
  children: ReactNode;
}) {
  return (
    <SidebarLayoutContext.Provider value={{ collapsed }}>
      {children}
    </SidebarLayoutContext.Provider>
  );
}

export function useSidebarLayout(): SidebarLayoutContextValue {
  return useContext(SidebarLayoutContext);
}

const SKIP_LINK_BASE_CLASS =
  "pointer-events-none fixed top-4 z-[100] -translate-y-[150%] rounded-md bg-surface px-4 py-2 text-sm font-medium text-foreground opacity-0 shadow-lg ring-2 ring-accent focus:pointer-events-auto focus:translate-y-0 focus:opacity-100 focus:outline-none";

export function SkipToContentLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const { collapsed } = useSidebarLayout();

  return (
    <a
      href={href}
      className={`${SKIP_LINK_BASE_CLASS} ${SIDEBAR_SKIP_LINK_TRANSITION_CLASS} ${skipLinkLeftClass(collapsed)}`}
    >
      {children}
    </a>
  );
}
