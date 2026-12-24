"use client";

import type { RefObject } from "react";
import { Button } from "@/components/Button";
import { PathCrumbs, type PathCrumb } from "@/components/license-advisor/QuestionStep";
import { ADVISE_TITLE } from "@/lib/pagePath";

export function AdvisorFlowHeader({
  path,
  showStartOver,
  onStartOverClick,
  startOverRef,
}: {
  path: PathCrumb[];
  showStartOver: boolean;
  onStartOverClick: () => void;
  startOverRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <nav
      className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2"
      aria-label="License advisor progress"
    >
      <span className="shrink-0 text-sm font-medium text-foreground">
        {ADVISE_TITLE}
      </span>
      <PathCrumbs path={path} className="min-w-0 flex-1" />
      {showStartOver ? (
        <Button
          ref={startOverRef}
          variant="text"
          fullWidth={false}
          onClick={onStartOverClick}
          className="ml-auto shrink-0"
        >
          Start over
        </Button>
      ) : null}
    </nav>
  );
}
