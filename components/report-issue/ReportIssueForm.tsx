"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { useReportIssuePageContext } from "@/components/report-issue/ReportIssuePageContext";
import {
  buildIssueEmailUrl,
  buildNewIssueUrl,
  formatReportIssueContextSummary,
  resolveReportEmail,
  resolveRepoUrl,
  type ReportIssueDraft,
} from "@/lib/reportIssue";
import {
  REPORT_ISSUE_TYPES,
  parseReportIssueType,
  type ReportIssueType,
} from "@/lib/reportIssueType";

const fieldClass =
  "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground shadow-card focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

const REPO_URL = resolveRepoUrl(process.env.NEXT_PUBLIC_REPO_URL);

export function ReportIssueForm({ onClose }: { onClose: () => void }) {
  const typeRef = useRef<HTMLSelectElement>(null);
  const pageContext = useReportIssuePageContext();
  const contextSummary = formatReportIssueContextSummary(pageContext);
  const [type, setType] = useState<ReportIssueType | "">("");
  const [issue, setIssue] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const sendByEmailRef = useRef(false);
  const reportEmail = resolveReportEmail(process.env.NEXT_PUBLIC_REPORT_EMAIL);

  useEffect(() => {
    typeRef.current?.focus();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!type) return;
    const draft: ReportIssueDraft = { type, issue, sourceUrl, context: pageContext };
    if (sendByEmailRef.current && reportEmail) {
      window.location.assign(buildIssueEmailUrl(draft, reportEmail));
    } else {
      window.open(buildNewIssueUrl(draft, REPO_URL), "_blank", "noopener,noreferrer");
    }
    onClose();
  }

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
      <label className="text-sm font-medium text-foreground">
        What&apos;s this about?
        <select
          ref={typeRef}
          className={fieldClass}
          value={type}
          onChange={(event) =>
            setType(parseReportIssueType(event.target.value) ?? "")
          }
          required
        >
          <option value="">Select one</option>
          {REPORT_ISSUE_TYPES.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium text-foreground">
        The issue
        <textarea
          className={`${fieldClass} min-h-28`}
          value={issue}
          onChange={(event) => setIssue(event.target.value)}
          required
        />
      </label>
      <label className="text-sm font-medium text-foreground">
        URL source
        <span className="block text-xs font-normal text-muted-foreground">
          a link that supports this
        </span>
        <input
          type="url"
          className={fieldClass}
          value={sourceUrl}
          onChange={(event) => setSourceUrl(event.target.value)}
          autoComplete="off"
        />
      </label>
      {contextSummary ? (
        <p className="rounded-lg border border-border bg-page px-3 py-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            Included with this report:{" "}
          </span>
          {contextSummary}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <Button type="submit" onClick={() => { sendByEmailRef.current = false; }}>
          Continue on GitHub
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      </div>
      {reportEmail ? (
        <p className="text-center text-sm text-muted-foreground">
          No GitHub account?{" "}
          <Button
            type="submit"
            variant="text"
            fullWidth={false}
            className="min-h-0 p-0 align-baseline"
            onClick={() => { sendByEmailRef.current = true; }}
          >
            Send by email
          </Button>
        </p>
      ) : null}
    </form>
  );
}
