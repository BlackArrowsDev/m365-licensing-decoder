"use client";

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";

type SidebarCollapseContextValue = {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** Survives sidebar remounts so click-to-close hover suppress is not lost. */
  suppressHoverRef: MutableRefObject<boolean>;
};

const SidebarCollapseContext =
  createContext<SidebarCollapseContextValue | null>(null);

/** Survives App Router page remounts so an expanded sidebar stays open across modules. */
export function SidebarCollapseProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(true);
  const suppressHoverRef = useRef(false);
  const value = useMemo(
    () => ({ collapsed, setCollapsed, suppressHoverRef }),
    [collapsed],
  );

  return (
    <SidebarCollapseContext.Provider value={value}>
      {children}
    </SidebarCollapseContext.Provider>
  );
}

export function useSidebarCollapse(): SidebarCollapseContextValue {
  const value = useContext(SidebarCollapseContext);
  if (!value) {
    throw new Error(
      "useSidebarCollapse must be used within SidebarCollapseProvider",
    );
  }
  return value;
}
