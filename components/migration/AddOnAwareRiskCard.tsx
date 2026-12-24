"use client";

import { useMemo } from "react";
import { RiskOfChangeCard } from "@/components/migration/RiskOfChangeCard";
import {
  applyRiskOverlayAdjustment,
  assessMigrationRisk,
  type RiskOverlayAdjustment,
} from "@/lib/migrationPresentation";
import type { MigrationDiff } from "@/lib/types";

export function AddOnAwareRiskCard({
  diff,
  hasCriticalResearch,
  riskOverlay,
}: {
  diff: MigrationDiff;
  hasCriticalResearch: boolean;
  riskOverlay: RiskOverlayAdjustment | null;
}) {
  const assessment = useMemo(
    () => applyRiskOverlayAdjustment(assessMigrationRisk(diff), riskOverlay),
    [diff, riskOverlay],
  );

  const additionsLine =
    assessment.level === "low" && assessment.additions > 0
      ? `• ${assessment.additions} additions`
      : undefined;

  const detailLines =
    assessment.level === "high" || hasCriticalResearch
      ? [
          { label: `${assessment.breaking} breaking`, tone: "red" as const, dot: true },
          {
            label: `${assessment.downgrades} downgrade${assessment.downgrades === 1 ? "" : "s"}`,
            tone: "amber" as const,
            dot: true,
          },
          { label: `${assessment.additions} additions`, tone: "emerald" as const, dot: true },
        ]
      : undefined;

  return (
    <RiskOfChangeCard
      assessment={assessment}
      additionsLine={additionsLine}
      detailLines={detailLines}
    />
  );
}
