"use client";

import { useEffect, useId } from "react";
import { ReportIssueForm } from "@/components/report-issue/ReportIssueForm";

export function ReportIssueDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-lg"
      >
        <h2 id={titleId} className="text-lg font-semibold text-foreground">
          Report an issue
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Flag something that looks wrong, needs clarifying, or could be better.
          We&apos;ll open a GitHub issue with your notes filled in. You review
          it there before it&apos;s posted.
        </p>
        <ReportIssueForm onClose={onClose} />
      </div>
    </div>
  );
}
