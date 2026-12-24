import { emptyE5Needs, type Answers, type CurrentKey, type E5Needs, type Entry } from "@/lib/licenseAdvisor";

export function multiSelectedFromE5Needs(e5: E5Needs): Set<string> {
  const selected = new Set<string>();
  if (e5.identity) selected.add("identity");
  if (e5.threat) selected.add("threat");
  if (e5.compliance) selected.add("compliance");
  if (e5.phone) selected.add("phone");
  if (e5.bi) selected.add("bi");
  return selected;
}

export function multiSelectedFromAnswers(screen: string, answers: Answers): Set<string> {
  switch (screen) {
    case "current":
      return new Set(answers.current);
    case "addon": {
      const selected = new Set<string>();
      if (answers.e5.phone) selected.add("phone");
      if (answers.e5.bi) selected.add("bi");
      return selected;
    }
    case "e5_needs":
    case "validate_e5":
    case "consolidate_e5":
      return multiSelectedFromE5Needs(answers.e5);
    default:
      return new Set();
  }
}

export function answersForEntry(entry: Entry, previous: Entry): Partial<Answers> {
  if (entry === previous) {
    return { entry };
  }

  return {
    entry,
    scale: undefined,
    needsSecurity: undefined,
    securityUnsure: undefined,
    needsDesktop: undefined,
    current: [] as CurrentKey[],
    intent: undefined,
    usesTop: undefined,
    gain: undefined,
    e5: emptyE5Needs(),
  };
}
