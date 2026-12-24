import type { Plan } from "./types";

export const ENTRA_TIER_LABEL_PLAN2 = "Entra ID Plan 2";
export const ENTRA_TIER_LABEL_PLAN1 = "Entra ID Plan 1";
export const ENTRA_TIER_LABEL_FREE = "Entra ID Free";

/** Display label for the bundled Entra ID tier on Business SKUs (expanded "Entra ID Tier" row). */
export function identityEntraTierLabel(plan: Plan): string | null {
  const identity = plan.features.filter((f) => f.category === "identity");
  if (identity.length === 0) return null;
  if (identity.some((f) => f.tier === "entra-plan2")) return ENTRA_TIER_LABEL_PLAN2;
  if (identity.some((f) => f.tier === "entra-plan1")) return ENTRA_TIER_LABEL_PLAN1;
  if (identity.some((f) => f.tier === "entra-free")) return ENTRA_TIER_LABEL_FREE;
  return null;
}

export function identityEntraTierRank(label: string | null): number {
  if (label === ENTRA_TIER_LABEL_PLAN2) return 3;
  if (label === ENTRA_TIER_LABEL_PLAN1) return 2;
  if (label === ENTRA_TIER_LABEL_FREE) return 1;
  return 0;
}
