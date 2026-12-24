"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  configureLicenseAdvisorData,
  currentTop,
  emptyE5Needs,
  licenseNotes,
  resolve,
  scanMixedConflicts,
  type Answers,
  type CurrentKey,
  type E5Needs,
  type GainNeed,
  type Intent,
  type LicenseAdvisorData,
  type Recommendation,
  type Scale,
  type Segment,
} from "@/lib/licenseAdvisor";
import { Button } from "@/components/Button";
import {
  AdvisorActionStack,
  AdvisorBackLink,
  QuestionStep,
  type PathCrumb,
} from "@/components/license-advisor/QuestionStep";
import { AdvisorFlowHeader } from "@/components/license-advisor/AdvisorFlowHeader";
import { ResultView } from "@/components/license-advisor/ResultView";
import { StartOverConfirmDialog } from "@/components/license-advisor/StartOverConfirmDialog";
import { ADVISE_TITLE } from "@/lib/pagePath";
import { answersForEntry, multiSelectedFromAnswers } from "@/lib/advisorFlowState";
import { SOLID_PILL } from "@/lib/solidFill";

type Screen =
  | "start"
  | "segment"
  | "entry"
  | "scale"
  | "security"
  | "desktop"
  | "addon"
  | "e5_needs"
  | "current"
  | "intent"
  | "gain"
  | "save_uses"
  | "save_scale"
  | "save_desktop"
  | "validate_scale"
  | "validate_e5"
  | "validate_security"
  | "validate_desktop"
  | "consolidate_security"
  | "consolidate_e5"
  | "mixed_preview"
  | "result"
  | "coming_soon";

const GAIN_OPTIONS: { value: GainNeed; label: string; desc?: string; crumb: string }[] = [
  { value: "desktop", label: "Installed desktop Office apps", crumb: "Add: desktop apps" },
  {
    value: "security",
    label: "Security enforcement",
    desc: "Conditional Access, device management, endpoint and email protection.",
    crumb: "Add: security",
  },
  {
    value: "advsec",
    label: "Advanced security and identity",
    desc: "MDE P2, MDO P2, Defender for Identity, PIM, Identity Protection.",
    crumb: "Add: adv security",
  },
  {
    value: "compliance",
    label: "Advanced compliance",
    desc: "Premium eDiscovery, insider risk, records, DLP, information barriers.",
    crumb: "Add: compliance",
  },
  { value: "addon", label: "Teams Phone or Power BI Pro", crumb: "Add: phone/BI" },
  { value: "seats", label: "Room to grow past 300 seats", crumb: "Add: >300 seats" },
];

function initialAnswers(): Answers {
  return {
    segment: "commercial",
    entry: "new",
    e5: emptyE5Needs(),
    current: [],
  };
}

export function AdvisorFlow({ data }: { data: LicenseAdvisorData }) {
  // Pure engine needs the server-loaded snapshot; no fs in this module graph.
  configureLicenseAdvisorData(data);

  const [screen, setScreen] = useState<Screen>("start");
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [path, setPath] = useState<PathCrumb[]>([]);
  const [history, setHistory] = useState<Screen[]>(["start"]);
  const [multiSelected, setMultiSelected] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<Recommendation | null>(null);
  const [confirmStartOverOpen, setConfirmStartOverOpen] = useState(false);
  const startOverRef = useRef<HTMLButtonElement>(null);

  const byId = useMemo(() => {
    const map = new Map(data.questions.map((q) => [q.id, q]));
    return map;
  }, [data.questions]);

  function glossaryFor(keys: string[]) {
    return keys
      .map((k) => data.glossary[k])
      .filter(Boolean)
      .map((g) => ({ term: g.term, def: g.def }));
  }

  function push(next: Screen, crumb?: PathCrumb, patch?: Partial<Answers>) {
    if (crumb) setPath((p) => [...p, crumb]);
    const nextAnswers = patch ? { ...answers, ...patch } : answers;
    if (patch) setAnswers(nextAnswers);
    setHistory((h) => [...h, next]);
    setScreen(next);
    setMultiSelected(multiSelectedFromAnswers(next, nextAnswers));
  }

  function finish(patch?: Partial<Answers>, crumb?: PathCrumb) {
    const nextAnswers = patch ? { ...answers, ...patch } : answers;
    if (patch) setAnswers(nextAnswers);
    if (crumb) setPath((p) => [...p, crumb]);
    const rec = resolve(nextAnswers);
    setResult(rec);
    setHistory((h) => [...h, "result"]);
    setScreen("result");
  }

  function goBack() {
    if (history.length <= 1) return;
    const nextHist = history.slice(0, -1);
    const prevScreen = nextHist[nextHist.length - 1];
    setHistory(nextHist);
    setScreen(prevScreen);
    setPath((p) => p.slice(0, -1));
    setResult(null);
    setMultiSelected(multiSelectedFromAnswers(prevScreen, answers));
  }

  function restart() {
    setAnswers(initialAnswers());
    setPath([]);
    setHistory(["start"]);
    setScreen("start");
    setResult(null);
    setMultiSelected(new Set());
  }

  function handleConfirmStartOver() {
    restart();
    setConfirmStartOverOpen(false);
  }

  function handleCancelStartOver() {
    setConfirmStartOverOpen(false);
  }

  function toggleMulti(value: string) {
    setMultiSelected((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  function applyE5FromMulti(selected: Set<string>): E5Needs {
    return {
      identity: selected.has("identity"),
      threat: selected.has("threat"),
      compliance: selected.has("compliance"),
      phone: selected.has("phone"),
      bi: selected.has("bi"),
    };
  }

  function realCurrent(list: CurrentKey[]) {
    return list.filter((v) => v !== "unsure");
  }

  function routeAfterIntent(intent: Intent, current: CurrentKey[]) {
    const real = realCurrent(current);
    if (intent === "gain") {
      push("gain", { q: "Intent", a: "Gain features" }, { intent });
      return;
    }
    if (intent === "save") {
      const top = currentTop({ ...answers, current, intent });
      if (top === "basic" || top === "standard" || top === "o365" || top === "unsure") {
        // Already near the floor — resolve immediately.
        const nextAnswers = { ...answers, current, intent };
        setAnswers(nextAnswers);
        setPath((p) => [...p, { q: "Intent", a: "Save money" }]);
        setResult(resolve(nextAnswers));
        setHistory((h) => [...h, "result"]);
        setScreen("result");
        return;
      }
      push("save_uses", { q: "Intent", a: "Save money" }, { intent });
      return;
    }
    if (intent === "validate") {
      if (real.length > 1) {
        push("mixed_preview", { q: "Intent", a: "Validate" }, { intent });
        return;
      }
      const top = currentTop({ ...answers, current, intent });
      if (top === "e3" || top === "e5") {
        push("validate_scale", { q: "Intent", a: "Validate" }, { intent });
      } else if (top === "premium") {
        push("validate_e5", { q: "Intent", a: "Validate" }, { intent });
      } else {
        push("validate_security", { q: "Intent", a: "Validate" }, { intent });
      }
      return;
    }
    // consolidate
    if (real.length > 1) {
      push("mixed_preview", { q: "Intent", a: "Consolidate" }, { intent });
      return;
    }
    push("consolidate_security", { q: "Intent", a: "Consolidate" }, { intent });
  }

  // ── Screens ──────────────────────────────────────────────────────────────

  function renderScreen(): ReactNode {
  if (screen === "start") {
    return (
      <div className="mx-auto max-w-2xl">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          The right license. Every time.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          A few questions about how your organization works. One clear recommendation.
          No guesswork.
        </p>

        <div className="mt-6">
          <AdvisorActionStack>
            <Button tone="advise" onClick={() => push("segment")}>Start</Button>
          </AdvisorActionStack>
        </div>

        <div className="my-8 border-t border-border" />

        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Starting fresh?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Answer a few questions about how your team operates.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Get a specific license recommendation, explained in plain terms.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Already licensed?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Enter what you have now.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Get recommendations to streamline, upgrade, or downgrade.
            </p>
          </div>
        </div>

        <div className="my-8 border-t border-border" />

        <p className="text-sm text-muted-foreground">
          Answer for your organization as a whole. Restart anytime.
        </p>

        <div className="my-8 border-t border-border" />

        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Compliance first.</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Recommendations follow Microsoft licensing rules, ranked by what
              matters most.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">One clear answer.</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Every path ends in a specific license.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Works both ways.</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Start fresh or optimize what you already have.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "result" && result) {
    return (
      <ResultView
        rec={result}
        data={data}
        path={path}
        onBack={goBack}
        onRestart={restart}
      />
    );
  }

  if (screen === "coming_soon") {
    return (
      <ResultView
        rec={{
          bundle: "",
          key: "premium",
          badge: "new",
          factors: [],
          components: [],
          warnings: [],
          alts: [],
          comingSoon: true,
        }}
        data={data}
        path={path}
        onBack={goBack}
        onRestart={restart}
      />
    );
  }

  if (screen === "mixed_preview") {
    const set = realCurrent(answers.current);
    const flags = scanMixedConflicts(answers.current);
    const notes = licenseNotes(answers.current);
    const hi = flags.filter((f) => f.severity === "hi");
    const rest = flags.filter((f) => f.severity !== "hi");
    return (
      <div className="mx-auto max-w-2xl">
        <span className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium ${SOLID_PILL.danger}`}>
          Mixed estate cross-check
        </span>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
          {set.length} license types in use
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          We check conflicts across licenses first. Per-license resolution ships in a
          follow-up.
        </p>

        {hi.length > 0 ? (
          <div className="mt-6 rounded-xl border border-danger bg-danger/10 p-4">
            <h3 className="text-sm font-semibold text-danger">Stop. Compliance conflict</h3>
            <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-foreground">
              {hi.map((f) => (
                <li key={f.text}>{f.text}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {rest.length > 0 ? (
          <div className="mt-4 rounded-xl border border-warning bg-warning/10 p-4">
            <h3 className="text-sm font-semibold text-warning">Cross-license flags</h3>
            <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-foreground">
              {rest.map((f) => (
                <li key={f.text}>{f.text}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {flags.length === 0 ? (
          <div className="mt-6 rounded-xl border border-border bg-surface p-4 text-sm text-muted-foreground">
            No cross-license conflicts detected on their own.
          </div>
        ) : null}

        <section className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            What each license is doing
          </h3>
          <ul className="mt-2 space-y-3">
            {notes.map((n) => (
              <li key={n.name} className="rounded-xl border border-border bg-surface p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{n.name}</span>
                  <span className={`rounded-md px-2 py-0.5 text-xs ${SOLID_PILL.muted}`}>
                    {n.tag.label}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{n.summary}</p>
                {n.whyFlagged ? (
                  <p className="mt-2 text-sm text-danger">
                    <span className="font-semibold">Why flagged:</span> {n.whyFlagged}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-4 text-sm text-muted-foreground">
          The one-by-one resolution walk and consolidation panels ship in a follow-up.
        </p>
        <div className="mt-6">
          <AdvisorActionStack>
            <Button tone="advise" onClick={restart}>Start over</Button>
          </AdvisorActionStack>
          <AdvisorBackLink onClick={goBack} className="mt-4" />
        </div>
      </div>
    );
  }

  // YAML-backed shared / net-new questions
  const yamlScreen = (
    [
      "segment",
      "entry",
      "scale",
      "security",
      "desktop",
      "addon",
      "e5_needs",
      "current",
      "intent",
    ] as Screen[]
  ).includes(screen)
    ? byId.get(screen)
    : undefined;

  if (yamlScreen && screen !== "intent") {
    const q = yamlScreen;
    const compliance =
      q.complianceCheck === "ca"
        ? data.complianceCallouts.ca
        : q.complianceCheck === "p2"
          ? data.complianceCallouts.p2
          : null;
    const portal =
      q.help && data.portalHelp[q.help] ? data.portalHelp[q.help] : null;

    if (q.type === "multi") {
      return (
        <QuestionStep
          title={q.title}
          hint={q.hint}
          compliance={compliance}
          whyIntro={q.why.intro}
          glossary={glossaryFor(q.why.glossary)}
          portalHelp={portal}
          options={q.options}
          multi
          selected={multiSelected}
          onToggle={toggleMulti}
          showSkip={q.skip === true}
          onSkip={() => {
            if (screen === "addon") {
              finish(
                { e5: { ...answers.e5, phone: false, bi: false } },
                { q: "Add-ons", a: "None" },
              );
            } else if (screen === "e5_needs") {
              finish({ e5: emptyE5Needs() }, { q: "Advanced needs", a: "None" });
            }
          }}
          onContinue={() => {
            if (screen === "current") {
              if (multiSelected.size === 0) return;
              const current = [...multiSelected] as CurrentKey[];
              // "Not sure" alone is fine; mixing unsure with others is also fine
              push(
                "intent",
                {
                  q: "Current",
                  a: current
                    .map((v) => q.options.find((o) => o.value === v)?.label ?? v)
                    .join(", "),
                },
                { current, entry: "transition" },
              );
            } else if (screen === "addon") {
              const e5 = {
                ...answers.e5,
                phone: multiSelected.has("phone"),
                bi: multiSelected.has("bi"),
              };
              const labels = q.options
                .filter((o) => multiSelected.has(o.value))
                .map((o) => o.label);
              finish(
                { e5 },
                { q: "Add-ons", a: labels.length ? labels.join(", ") : "None" },
              );
            } else if (screen === "e5_needs") {
              const e5 = applyE5FromMulti(multiSelected);
              const labels = q.options
                .filter((o) => multiSelected.has(o.value))
                .map((o) => o.label);
              finish(
                { e5 },
                {
                  q: "Advanced needs",
                  a: labels.length ? labels.join(", ") : "None",
                },
              );
            }
          }}
          onBack={goBack}
        />
      );
    }

    // single-select YAML questions
    return (
      <QuestionStep
        title={q.title}
        hint={q.hint}
        compliance={compliance}
        whyIntro={q.why.intro}
        glossary={glossaryFor(q.why.glossary)}
        portalHelp={portal}
        options={q.options}
        onSelect={(value, opt) => {
          const answer = opt.crumb ?? opt.label;
          if (screen === "segment") {
            if (value !== "commercial") {
              push("coming_soon", { q: "Segment", a: answer }, {
                segment: value as Segment,
              });
              return;
            }
            push("entry", { q: "Segment", a: "Commercial" }, {
              segment: "commercial",
            });
            return;
          }
          if (screen === "entry") {
            const entry = value === "new" ? "new" : "transition";
            const patch = answersForEntry(entry, answers.entry);
            if (value === "new") {
              push("scale", { q: "Entry", a: "Net-new" }, patch);
            } else {
              push("current", { q: "Entry", a: "Have licensing" }, patch);
            }
            return;
          }
          if (screen === "scale") {
            const scale = value as Scale;
            if (scale === "gt300") {
              push("e5_needs", { q: "Scale", a: answer }, { scale });
            } else {
              push("security", { q: "Scale", a: answer }, { scale });
            }
            return;
          }
          if (screen === "security") {
            if (value === "yes") {
              push("e5_needs", { q: "Security", a: "Yes" }, {
                needsSecurity: true,
                securityUnsure: false,
              });
            } else if (value === "unsure") {
              push("desktop", { q: "Security", a: "unsure" }, {
                needsSecurity: true,
                securityUnsure: true,
              });
            } else {
              push("desktop", { q: "Security", a: "No" }, {
                needsSecurity: false,
                securityUnsure: false,
              });
            }
            return;
          }
          if (screen === "desktop") {
            const needsDesktop = value === "installed";
            const next = answers.securityUnsure ? "e5_needs" : "addon";
            push(next, { q: "Desktop", a: answer }, { needsDesktop });
            return;
          }
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "intent") {
    const q = byId.get("intent")!;
    return (
      <QuestionStep
        title={q.title}
        whyIntro={q.why.intro}
        glossary={[]}
        options={q.options}
        onSelect={(value) => {
          routeAfterIntent(value as Intent, answers.current);
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "gain") {
    return (
      <QuestionStep
        title="What do you want to add?"
        hint="Pick the main capability you need."
        whyIntro="We map what you need to the smallest step up. Business Premium to E3 is a common trap: E3 drops security that Business Premium already includes."
        glossary={glossaryFor([
          "conditional_access",
          "defender_for_business",
          "defender_for_office",
          "pim",
          "purview",
        ])}
        portalHelp={data.portalHelp.e5}
        options={GAIN_OPTIONS.map((o) => ({
          value: o.value,
          label: o.label,
          desc: o.desc,
          crumb: o.crumb,
        }))}
        onSelect={(value, opt) => {
          finish({ gain: value as GainNeed }, { q: "Add", a: opt.crumb ?? opt.label });
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "save_uses") {
    const top = currentTop(answers);
    if (top === "e5") {
      return (
        <QuestionStep
          title="Are you using any E5-only capabilities?"
          hint="PIM, Identity Protection, advanced Purview, Teams Phone, or Defender for Endpoint P2 / Defender for Office 365 P2."
          whyIntro="You can only save safely if you are not using the expensive parts of E5. Active use of any of these blocks a downgrade."
          glossary={glossaryFor(["pim", "purview", "teams_phone"])}
          portalHelp={data.portalHelp.e5}
          options={[
            { value: "yes", label: "Yes, we use them", crumb: "Uses E5: Yes" },
            { value: "no", label: "No, not really", crumb: "Uses E5: No" },
          ]}
          onSelect={(value) => {
            if (value === "yes") {
              finish({ usesTop: true }, { q: "Uses E5", a: "Yes" });
            } else {
              push("save_scale", { q: "Uses E5", a: "No" }, { usesTop: false });
            }
          }}
          onBack={goBack}
        />
      );
    }
    if (top === "premium") {
      return (
        <QuestionStep
          title="Are you using the security layer Business Premium adds?"
          hint="Conditional Access, Intune, or Defender endpoint and email protection."
          whyIntro="Most of Business Premium's cost is security. If you enforce sign-in rules or manage devices, moving to Standard or Basic removes that ability."
          glossary={glossaryFor([
            "conditional_access",
            "intune",
            "defender_for_business",
          ])}
          options={[
            { value: "yes", label: "Yes, we rely on it", crumb: "Uses security: Yes" },
            { value: "no", label: "No", crumb: "Uses security: No" },
          ]}
          onSelect={(value) => {
            if (value === "yes") {
              finish({ usesTop: true }, { q: "Uses security", a: "Yes" });
            } else {
              push("save_desktop", { q: "Uses security", a: "No" }, { usesTop: false });
            }
          }}
          onBack={goBack}
        />
      );
    }
    if (top === "e3") {
      return (
        <QuestionStep
          title="Is your organization under 300 seats?"
          hint="Under 300 seats, Business Premium costs less than E3 and adds Defender for Business endpoint security."
          whyIntro="Under 300 users, Business Premium is cheaper than E3 and adds Defender for Business endpoint protection over E3's Defender for Endpoint Plan 1. Email is at parity; both carry Defender for Office 365 Plan 1. You give up Windows Enterprise edition and larger mailbox limits."
          glossary={glossaryFor(["seat"])}
          portalHelp={data.portalHelp.scale}
          options={[
            { value: "le300", label: "Yes, under 300", crumb: "≤300" },
            { value: "gt300", label: "No, 300 or more", crumb: ">300" },
          ]}
          onSelect={(value) => {
            finish({ scale: value as Scale }, {
              q: "Scale",
              a: value === "le300" ? "≤300" : ">300",
            });
          }}
          onBack={goBack}
        />
      );
    }
    return (
      <div className="mx-auto max-w-2xl text-sm text-muted-foreground">
        Unexpected save path.
        <div className="mt-4">
          <AdvisorActionStack>
            <Button tone="advise" onClick={restart}>Start over</Button>
          </AdvisorActionStack>
        </div>
      </div>
    );
  }

  if (screen === "save_scale") {
    return (
      <QuestionStep
        title="Is your organization under 300 seats?"
        hint="Under 300 seats, the cheaper target is Business Premium. Above 300, it is E3."
        whyIntro="Stepping down from E5, the landing point depends on size. Under 300, Business Premium works. At 300 or more, you stay in Enterprise (E3)."
        glossary={glossaryFor(["seat"])}
        portalHelp={data.portalHelp.scale}
        options={[
          { value: "le300", label: "Yes, under 300", crumb: "≤300" },
          { value: "gt300", label: "No, 300 or more", crumb: ">300" },
        ]}
        onSelect={(value) => {
          finish({ scale: value as Scale }, {
            q: "Scale",
            a: value === "le300" ? "≤300" : ">300",
          });
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "save_desktop") {
    return (
      <QuestionStep
        title="Do people need the installed desktop Office apps?"
        hint="No desktop apps means Basic. Desktop apps mean Standard."
        whyIntro="Without the security layer, the only question left is installed Office apps (Standard) or browser-only Office (Basic)."
        glossary={glossaryFor(["desktop"])}
        options={[
          { value: "yes", label: "Yes, installed apps", crumb: "Desktop apps" },
          { value: "no", label: "Browser is enough", crumb: "Web only" },
        ]}
        onSelect={(value) => {
          finish({ needsDesktop: value === "yes" }, {
            q: "Desktop",
            a: value === "yes" ? "Desktop apps" : "Web only",
          });
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "validate_scale") {
    return (
      <QuestionStep
        title="Will this cover more than 300 people?"
        whyIntro="Seat count decides whether Business Premium is available. The Business family caps at 300 seats. Above that, only E3 or E5 apply."
        glossary={glossaryFor(["seat"])}
        portalHelp={data.portalHelp.scale}
        options={[
          {
            value: "le300",
            label: "300 or fewer",
            desc: "Business Premium is available. Often cheaper and more secure than E3.",
            crumb: "≤300",
          },
          {
            value: "gt300",
            label: "More than 300",
            desc: "Business family unavailable; Enterprise (E3/E5) only.",
            crumb: ">300",
          },
          {
            value: "unsure",
            label: "Not sure",
            desc: "We assume 300 or fewer.",
            crumb: "Seats: not sure",
          },
        ]}
        onSelect={(value, opt) => {
          const scale: Scale = value === "gt300" ? "gt300" : "le300";
          push("validate_e5", { q: "Scale", a: opt.crumb ?? opt.label }, { scale });
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "validate_e5") {
    const e5Q = byId.get("e5_needs")!;
    return (
      <QuestionStep
        title="Which of these do you need?"
        hint="We compare against what your current plan delivers."
        compliance={data.complianceCallouts.p2}
        whyIntro="Flag the advanced capabilities you need, then compare to what your current plan includes."
        glossary={glossaryFor(e5Q.why.glossary)}
        portalHelp={data.portalHelp.e5}
        options={e5Q.options}
        multi
        selected={multiSelected}
        onToggle={toggleMulti}
        showSkip
        onSkip={() => finish({ e5: emptyE5Needs() }, { q: "Need", a: "None" })}
        onContinue={() => {
          const e5 = applyE5FromMulti(multiSelected);
          const labels = e5Q.options
            .filter((o) => multiSelected.has(o.value))
            .map((o) => o.label);
          finish(
            { e5 },
            { q: "Need", a: labels.length ? labels.join(", ") : "None" },
          );
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "validate_security") {
    return (
      <QuestionStep
        title="Do you need to control sign-ins or manage devices?"
        hint="Conditional Access, enforced MFA, Intune, managed Defender, or Safe Links/Attachments."
        compliance={data.complianceCallouts.ca}
        whyIntro="Basic and Standard cannot enforce sign-in rules or manage devices. If you need that, move to Business Premium."
        glossary={glossaryFor([
          "conditional_access",
          "intune",
          "defender_for_business",
          "defender_for_office",
          "security_defaults",
        ])}
        options={[
          {
            value: "yes",
            label: "Yes, sign-in rules or device management",
            crumb: "Security: Yes",
          },
          {
            value: "no",
            label: "No, security defaults are enough",
            crumb: "Security: No",
          },
        ]}
        onSelect={(value) => {
          if (value === "yes") {
            finish({ needsSecurity: true }, { q: "Security", a: "Yes" });
          } else {
            push("validate_desktop", { q: "Security", a: "No" }, {
              needsSecurity: false,
            });
          }
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "validate_desktop") {
    return (
      <QuestionStep
        title="Do people need installed desktop Office apps?"
        whyIntro="Without a security need, the plan comes down to installed Office apps (Standard) or browser-only Office (Basic)."
        glossary={glossaryFor(["desktop"])}
        options={[
          { value: "yes", label: "Yes, installed apps", crumb: "Desktop apps" },
          { value: "no", label: "Browser is enough", crumb: "Web only" },
        ]}
        onSelect={(value) => {
          finish({ needsDesktop: value === "yes" }, {
            q: "Desktop",
            a: value === "yes" ? "Desktop apps" : "Web only",
          });
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "consolidate_security") {
    return (
      <QuestionStep
        title="Across everyone, do you need to enforce security and manage devices?"
        hint="Consolidation sets one standard for the main workforce. Frontline roles are out of scope."
        compliance={data.complianceCallouts.ca}
        whyIntro="Consolidation converges mixed licenses onto one standard. First we set the security bar for the main workforce."
        glossary={glossaryFor(["conditional_access", "intune", "defender_for_business"])}
        options={[
          {
            value: "yes",
            label: "Yes, for the main workforce",
            crumb: "Security: Yes",
          },
          {
            value: "no",
            label: "No, Office and mail only",
            crumb: "Security: No",
          },
        ]}
        onSelect={(value) => {
          if (value === "yes") {
            push("consolidate_e5", { q: "Security", a: "Yes" }, {
              needsSecurity: true,
            });
          } else {
            finish(
              { needsSecurity: false, needsDesktop: true },
              { q: "Security", a: "No" },
            );
          }
        }}
        onBack={goBack}
      />
    );
  }

  if (screen === "consolidate_e5") {
    const e5Q = byId.get("e5_needs")!;
    return (
      <QuestionStep
        title="Does the main workforce need any of these advanced capabilities?"
        compliance={data.complianceCallouts.p2}
        whyIntro="Same advanced-capability check as a fresh recommendation, applied to your main workforce."
        glossary={glossaryFor(e5Q.why.glossary)}
        portalHelp={data.portalHelp.e5}
        options={e5Q.options}
        multi
        selected={multiSelected}
        onToggle={toggleMulti}
        showSkip
        onSkip={() => finish({ e5: emptyE5Needs() }, { q: "Advanced needs", a: "None" })}
        onContinue={() => {
          const e5 = applyE5FromMulti(multiSelected);
          const labels = e5Q.options
            .filter((o) => multiSelected.has(o.value))
            .map((o) => o.label);
          finish(
            { e5 },
            {
              q: "Advanced needs",
              a: labels.length ? labels.join(", ") : "None",
            },
          );
        }}
        onBack={goBack}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl text-sm text-muted-foreground">
      Unexpected screen.
      <div className="mt-4">
        <AdvisorActionStack>
          <Button tone="advise" onClick={restart}>Start over</Button>
        </AdvisorActionStack>
      </div>
    </div>
  );
  }

  return (
    <>
      {screen === "start" ? (
        <nav className="mb-6 text-sm text-muted-foreground" aria-label="Current page">
          <span className="font-medium text-foreground">{ADVISE_TITLE}</span>
        </nav>
      ) : (
        <AdvisorFlowHeader
          path={path}
          showStartOver
          onStartOverClick={() => setConfirmStartOverOpen(true)}
          startOverRef={startOverRef}
        />
      )}
      {renderScreen()}
      <StartOverConfirmDialog
        open={confirmStartOverOpen}
        onConfirm={handleConfirmStartOver}
        onCancel={handleCancelStartOver}
        returnFocusRef={startOverRef}
      />
    </>
  );
}
