"use client";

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

/** Header action: the flag icon on small screens, the words from `sm` up. */
export function ReportIssueTrigger({
  className = "",
  onClick,
}: {
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Report an issue"
      className={`inline-flex items-center whitespace-nowrap text-sm font-medium text-header-muted transition-colors hover:text-header-fg ${className}`.trim()}
    >
      <span className="sm:hidden">
        <FlagIcon />
      </span>
      <span className="hidden sm:inline" aria-hidden>
        Report an issue
      </span>
    </button>
  );
}
