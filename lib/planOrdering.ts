import type { Family, Plan } from "@/lib/types";

/**
 * Orders plans for comparison dropdowns: family order from `families`
 * (typically `families.yaml`), then ascending annual list price within each
 * family (good → better → best), with name as a tiebreaker.
 */
export function sortPlansForComparison(
  plans: readonly Plan[],
  families: readonly Family[],
): Plan[] {
  const familyRank = new Map(families.map((f, index) => [f.id, index]));

  return [...plans].sort((a, b) => {
    const aFamily = familyRank.get(a.family) ?? Number.POSITIVE_INFINITY;
    const bFamily = familyRank.get(b.family) ?? Number.POSITIVE_INFINITY;
    if (aFamily !== bFamily) return aFamily - bFamily;

    if (a.pricePerUser !== b.pricePerUser) {
      return a.pricePerUser - b.pricePerUser;
    }

    return a.name.localeCompare(b.name);
  });
}
