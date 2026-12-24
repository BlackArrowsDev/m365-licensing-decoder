"use client";

import { Button } from "@/components/Button";

function FlagIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" x2="4" y1="22" y2="15" />
    </svg>
  );
}

export function ReportIssueTrigger({
  collapsed,
  onClick,
}: {
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="text"
      fullWidth={!collapsed}
      onClick={onClick}
      aria-label="Report an issue"
      title="Report an issue"
      className={
        collapsed
          ? "h-9 w-9 justify-center px-0"
          : "justify-start gap-2 px-3 py-2"
      }
    >
      <FlagIcon />
      {collapsed ? null : <span>Report an issue</span>}
    </Button>
  );
}
