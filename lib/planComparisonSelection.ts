/** Resolves the next from/to pair after a dropdown change, swapping on conflict. */
export function resolvePlanComparisonSelection({
  side,
  selectedId,
  fromId,
  toId,
}: {
  side: "from" | "to";
  selectedId: string;
  fromId: string;
  toId: string;
}): { fromId: string; toId: string } {
  if (side === "from") {
    if (selectedId === toId) {
      return swapPlanComparison(fromId, toId);
    }
    return { fromId: selectedId, toId };
  }

  if (selectedId === fromId) {
    return swapPlanComparison(fromId, toId);
  }
  return { fromId, toId: selectedId };
}

/** Reverses the comparison direction. */
export function swapPlanComparison(
  fromId: string,
  toId: string,
): { fromId: string; toId: string } {
  return { fromId: toId, toId: fromId };
}
