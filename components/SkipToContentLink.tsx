import type { ReactNode } from "react";

const SKIP_LINK_CLASS =
  "pointer-events-none fixed left-4 top-4 z-[100] -translate-y-[150%] rounded-md bg-surface px-4 py-2 text-sm font-medium text-foreground opacity-0 shadow-lg ring-2 ring-accent focus:pointer-events-auto focus:translate-y-0 focus:opacity-100 focus:outline-none";

export function SkipToContentLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className={SKIP_LINK_CLASS}>
      {children}
    </a>
  );
}
