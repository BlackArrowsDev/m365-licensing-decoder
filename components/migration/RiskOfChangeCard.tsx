import { CalloutCard, CalloutDiffCounts } from "@/components/CalloutCard";
import type { RiskAssessment } from "@/lib/migrationPresentation";

function riskSeverity(level: RiskAssessment["level"]): "low" | "warning" | "high" {
  if (level === "medium") return "warning";
  return level;
}

function riskStatusLabel(level: RiskAssessment["level"]): string {
  if (level === "low") return "Low";
  if (level === "medium") return "Medium";
  return "High";
}

export function RiskOfChangeCard({
  assessment,
  additionsLine,
  detailLines,
}: {
  assessment: RiskAssessment;
  additionsLine?: string;
  detailLines?: { label: string; tone: "red" | "amber" | "emerald"; dot: boolean }[];
}) {
  const severity = riskSeverity(assessment.level);
  const status = riskStatusLabel(assessment.level);
  const showDiffCounts =
    Boolean(detailLines?.length) ||
    assessment.additions > 0 ||
    assessment.downgrades > 0 ||
    assessment.breaking > 0;

  return (
    <CalloutCard
      severity={severity}
      label={`Risk of Change · ${status}`}
      className="mb-6"
    >
      <p className="text-sm text-muted-foreground">
        Score: {assessment.score}/100
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground">
        {assessment.message}
      </p>
      {additionsLine && !showDiffCounts ? (
        <p className="mt-2 font-mono text-sm text-muted-foreground">{additionsLine}</p>
      ) : null}
      {showDiffCounts ? (
        <CalloutDiffCounts
          additions={assessment.additions}
          downgrades={assessment.downgrades}
          breaking={assessment.breaking}
        />
      ) : null}
    </CalloutCard>
  );
}
