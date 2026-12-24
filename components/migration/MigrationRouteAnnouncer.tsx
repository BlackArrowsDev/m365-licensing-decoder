"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Announces the active comparison after client navigations (plan dropdowns change the route).
 * Initial load is silent so we do not interrupt the first page read.
 */
export function MigrationRouteAnnouncer({ message }: { message: string }) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current === pathname) return;

    prevPathRef.current = pathname;
    const el = regionRef.current;
    if (!el) return;

    el.textContent = "";
    requestAnimationFrame(() => {
      el.textContent = message;
    });
  }, [pathname, message]);

  return (
    <div
      ref={regionRef}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    />
  );
}
