# Advise — design (logic, question flow, ranking, data model)

**Feature:** the plan advisor at `/advise` — the guided Q&A that routes an organization to the correct Microsoft 365 license and explains why.
**Companion docs:** UI notes and copy in `docs/superpowers/plans/2026-07-07-license-advisor-ui-mockup.md`; implementation checklist in `docs/superpowers/plans/2026-07-07-license-advisor-followup-todo.md`; behavioral source of truth is the prototype at `docs/assets/license-advisor/prototype.html`.

When this spec and the prototype disagree, the prototype wins.

---

## 1. Scope

In scope: commercial segment; five base bundles (Business Basic, Business Standard, Business Premium, Microsoft 365 E3, Microsoft 365 E5) plus the Business Premium add-on bridges and the standalone add-ons (Teams Phone, Power BI Pro).

Out of scope for v1: Government / Education / Non-profit (detect and defer to a "coming soon" state), Frontline / F-tier, exact pricing (never assert a number; say "confirm current pricing"), and the user-impact vs admin-impact view (the app's second feature, specified separately). Keep the data model compatible with that view; do not build it here.

Design principle: most licensing detail is irrelevant to routing. Microsoft built a few hard gates and a few capability cliffs; everything else is downstream. A question earns its place only if its answer changes the recommended bundle.

---

## 2. Recommendation ranking (governs ordering and copy)

Every recommendation and explanation is ranked in this fixed order; the copy leads with the highest-ranked driver that applies.

1. **Compliance** — licensing-integrity constraints Microsoft enforces (for example, every user in scope of Conditional Access must hold Entra ID P1). Violations, not preferences, so first.
2. **Security** — protection capability (Defender for Business / Office 365, Intune, Identity Protection). Surfaced even when the org discounts it.
3. **Features** — specific capabilities the org needs (Windows Enterprise edition, Teams Phone, advanced Purview). If genuinely required, bought regardless of price.
4. **Price** — last. Microsoft gates price behind feature composition, so cost falls out of the correct answer. Price only breaks ties between options that already satisfy compliance, security, and features.

The advisor is always decisive. Every path resolves to a specific bundle; it never terminates on "audit later." Seat-conditional phrasing is allowed ("Business Premium if 300 or fewer, otherwise E3") because the user knows their seat count. A "How we rank" note appears on result screens.

---

## 3. Question flow — gates, drivers, outcomes

### 3.1 Shared gates (in order)

| # | Question | Answers | Effect |
|---|---|---|---|
| Q1 Segment | "What kind of organization is this license for?" | Commercial / Government / Education / Non-profit | Non-commercial → terminal "coming soon". Commercial → continue. |
| Q-ENTRY | "Do you already have Microsoft 365 licensing, or is this a fresh start?" | Fresh start (net-new) / Have licensing (transition) | Net-new → capability tree (3.3). Transition → current state + intent (3.4). |

### 3.2 Scale gate (net-new, and wherever Business Premium availability forks the answer)

| Question | Answers | Effect |
|---|---|---|
| Q-SCALE | "Will this cover more than 300 people, now or within your planning horizon?" | 300 or fewer / More than 300 / Not sure | >300 removes the entire Business family (300-seat combined cap) and the BP add-on bridges; only E3/E5 remain. "Not sure" is treated as 300 or fewer. |

### 3.3 Net-new capability tree

Three drivers set a minimum floor; recommend the cheapest eligible bundle that clears the highest floor triggered.

| Driver question | Answers and routing |
|---|---|
| Q-SECURITY: "Do you need to control how people sign in, or manage company devices?" | **Yes** → Business Premium floor → Q-E5NEEDS. **Not sure** → Business Premium floor, but ask Q-DESKTOP first (to name the cheaper alternative), then Q-E5NEEDS. **No** → Q-DESKTOP → Q-ADDON → result (Basic or Standard). |
| Q-DESKTOP: "Do people need the installed desktop Office apps, or is Office in the browser enough?" | **Installed** → Standard floor. **Browser/mobile** → Basic. On the "Not sure" path this only records the answer to name the alternative; the recommendation stays Business Premium. |
| Q-ADDON (no-security path only): "Do you need either of these add-ons?" | Multi-select: Teams Phone, Power BI Pro (+ "None — skip"). Selected add-ons attach to the Basic/Standard result (e.g. "Business Standard + Teams Phone"). |
| Q-E5NEEDS: "Do you need any of these advanced capabilities?" | Multi-select (+ "None — skip"): Advanced identity governance (PIM, risk-based CA, access reviews); Advanced threat protection (Defender for Endpoint P2, Defender for Office 365 P2, Defender for Identity, full CASB); Advanced compliance (Premium eDiscovery, insider risk, records management, Customer Key/Lockbox, information barriers, endpoint DLP); Teams Phone; Org-wide Power BI Pro. None → Business Premium. One or more → add-on bridge logic (3.5). |

Desktop apps are never asked in the security branch: any org needing the Premium security layer already gets desktop apps.

Net-new outcome count: five questions total (segment, entry, scale, security, one capability question); the capability core beyond the gates is three.

### 3.4 Transition entry (current state + intent)

- **Q-CURRENT** (multi-select, no skip button): "Which licenses are in use today?" Options: Business Basic, Business Standard, Business Premium, Microsoft 365 E3, Microsoft 365 E5, Office 365 E1/E3/E5 (apps only, no security layer), Not sure. More than one real license → mixed estate (3.6).
- **Q-INTENT** (single-select): "What's the main thing you're trying to do?" Save money / Gain capabilities / Validate / Consolidate.

| Intent | What it probes | Output framing |
|---|---|---|
| Save money | Whether the org actually uses the top capability layer. If not, step down to the lowest bundle that still meets real need. | Downgrade candidate with explicit loss warnings, or no-change. |
| Gain capabilities | Which new capability is wanted; map to the minimum step-up. BP → E3 trap fires hardest here (3.7). | Upgrade. |
| Validate | Only the questions that separate the current bundle from its neighbors. | No-change / upgrade (gaps) / downgrade (unused). |
| Consolidate | Per-role need across the mixed set; converge on a standard. | Target standard + per-group transition notes. |

### 3.5 Resolving an E5-tier need (add-on bridge vs full E5)

Selecting an E5-tier need does not automatically mean E5. Below 300 seats, Business Premium plus a targeted add-on is usually cheaper than moving the whole tenant to E5.

| Selections (business family, ≤300) | Recommendation |
|---|---|
| Advanced identity and/or advanced threat (security spine) | Business Premium + Microsoft Defender Suite for Business Premium (adds Entra ID P2, Defender for Identity, MDE P2, MDO P2, full Defender for Cloud Apps). |
| Advanced compliance only | Business Premium + Microsoft Purview Suite for Business Premium (flagged bridge, not fully enumerated). |
| Security spine **and** compliance | Microsoft 365 E5 (usually undercuts stacking every add-on). Present the stacked-add-on alternative; never assert a price. |
| Teams Phone and/or Power BI Pro only | Stay on Business Premium; add them as standalone add-ons. |

Enterprise family (>300): BP bridges unavailable. Analog is E3 + the E5 Security add-on and/or E5 Compliance add-on. Broad security + compliance + voice + analytics → E5.

### 3.6 Mixed / inherited estate

When Q-CURRENT holds more than one real license and intent is Validate or Consolidate:

1. **Cross-license conflict scan first** (checks the combination, highest severity first):
   - **Entra ID P1 gap (hard, the "WOAH" flag):** a P1-bearing license (Premium/E3/E5) mixed with a non-P1 license (Basic/Standard/O365) means that, if Conditional Access or enforced MFA is on tenant-wide, the non-P1 users are a licensing compliance violation.
   - Device-management gap (Basic/Standard carry Basic Mobility & Security, not Intune).
   - E5 protections don't cover everyone (Defender for Identity, Identity Protection/PIM, full Purview apply only to E5-licensed users).
   - Uneven email protection (E3 has no Defender for Office 365; EOP baseline only).
   - Family-mix seat note (300-seat cap still applies to the Business licenses combined).
2. **Per-license verdicts** — each held license gets a tag (likely under-licensed / baseline / verify) with its own "why flagged."
3. **Resolution walk** — settle only the ambiguous licenses, clearest gap first, skipping anything right-sized (Business Premium). Low-tier licenses (Basic/Standard/O365) grouped into one question. A five-license estate resolves in at most three questions:
   - Low-tier group: everyday staff cover fully (Business Premium) / sign-in security only (keep plan + Entra ID P1 add-on) / genuine shared or kiosk accounts (small monitored Conditional Access exclusion).
   - E3 group: standard users → seat check (≤300 → Business Premium; >300 → keep E3); advanced security/compliance → E3 + E5 Security add-on (or E5); Enterprise-only features → keep E3.
   - E5 group (not binary): nothing used → over-licensed → seat check → Business Premium (≤300) or E3 (>300); security and compliance both → keep E5; partial → smaller base + specific add-ons.

### 3.7 Business Premium → E3 downgrade trap (mandatory)

A higher-priced bundle is not always a superset. Business Premium → E3 loses security:
- Endpoint: Premium has Defender for Business (roughly MDE P1 plus several P2-class features); E3 carries only Defender for Endpoint P1.
- Email/collab: Premium has Defender for Office 365 P1; E3 has none (EOP baseline only).

The clean security upgrade from Business Premium is always E5, never plain E3. The classifier must never label BP → E3 as an upgrade; it is a downgrade regardless of nominal tier order (4.4).

### 3.8 E3 advisory (not a "no security" warning)

E3 is legitimate for orgs covering advanced protection with third-party tooling. Any screen recommending or keeping E3 shows the advisory in 5.x of the UI doc (rule: advisory, not a scare warning).

### 3.9 "I don't know" handling

Each pivotal question offers an explicit "Not sure," routed to a safe default with the tradeoff surfaced, never silently up- or down-tiered. Scale → treat as ≤300, note crossing 300 forces Enterprise. Security → Business Premium baseline, but still ask desktop so the cheaper Standard/Basic alternative can be named. E5-tier → recommend the base bundle, list add-on bridges as optional.

---

## 4. Logic blueprint (typed contracts + resolver outline)

Implement routing as a pure module (`lib/licenseAdvisor.ts`) the UI calls. The UI collects answers and renders; it holds no routing rules. Types are the contract, not final code — match the prototype's behavior exactly. The question set and copy can be data-driven (YAML/JSON in `data/`); the types below map cleanly to that.

### 4.1 Input

```ts
type Segment = 'commercial' | 'gov' | 'edu' | 'nonprofit';
type Entry = 'new' | 'transition';
type Scale = 'le300' | 'gt300' | 'unsure';
type BundleKey = 'basic' | 'standard' | 'premium' | 'e3' | 'e5';
type CurrentKey = BundleKey | 'o365' | 'unsure';
type Intent = 'save' | 'gain' | 'validate' | 'consolidate';

interface E5Needs {          // reused by Q-E5NEEDS and the Basic/Standard Q-ADDON probe
  identity: boolean;         // advanced identity governance (Entra ID P2)
  threat: boolean;           // advanced threat protection (Defender Suite)
  compliance: boolean;       // advanced compliance (Purview / E5 Compliance)
  phone: boolean;            // Teams Phone (standalone add-on)
  bi: boolean;               // Power BI Pro (standalone add-on)
}

interface Answers {
  segment: Segment;
  entry: Entry;
  scale?: Scale;
  needsSecurity?: boolean;
  securityUnsure?: boolean;  // true when security was answered "Not sure"
  needsDesktop?: boolean;
  e5: E5Needs;
  current: CurrentKey[];
  intent?: Intent;
  usesTop?: boolean;         // save-path probe: is the top layer actually used
  gain?: 'desktop' | 'security' | 'advsec' | 'compliance' | 'addon' | 'seats';
}
```

### 4.2 Output

```ts
type Badge = 'up' | 'down' | 'same' | 'new' | 'addon'; // upgrade / downgrade / no-change / net-new / add-on

interface Factor { title: string; why: string; }        // "Why this" decision factors
interface Component { name: string; why: string; }       // "What you're buying"

interface Recommendation {
  bundle: string;        // display name; may include add-ons, e.g. "Business Premium + Teams Phone"
  key: BundleKey;        // base bundle
  badge: Badge;
  factors: Factor[];     // ordered by the ranking in section 2
  components: Component[];
  warnings: string[];    // advisories (e.g. E3 advisory), highest severity first
  alts: string[];        // alternatives / seat-conditional notes
  fromKey?: CurrentKey;  // current bundle for the comparison; absent for net-new
  restored?: Set<string>;// workloads an add-on brings back to source level (comparison; see UI doc)
  comingSoon?: boolean;  // non-commercial terminal
}
```

### 4.3 Resolver outline

```
resolve(a: Answers): Recommendation
1. if a.segment !== 'commercial' → { comingSoon: true }
2. eligibleFamilies = (a.scale === 'gt300') ? {Enterprise} : {Business, Enterprise}
3. if a.entry === 'new':
     if a.scale === 'gt300' → enterpriseNew(a)          // E3 baseline (+ E3 advisory) or E5/bridge
     else if a.needsSecurity === false → basic/standard  // attach Q-ADDON add-ons; else add-on note
     else → businessSecure(a)                            // Premium floor; if securityUnsure & no E5 need,
                                                          //   attach the cheaper Standard/Basic alternative
   else (transition):
     dispatch on a.intent → resolveSave | resolveGain | resolveValidate | resolveConsolidate
     (mixed estate: Validate or Consolidate with >1 real current → conflict scan then resolution walk)
4. net-new floor = max(BASIC, needsDesktop?STANDARD, needsSecurity?PREMIUM, anyE5?E5_TIER); pick lowest rung clearing it
5. badge = classify(fromKey, key)   (4.4)
6. attach factors, components, warnings ordered by the section 2 ranking
```

Add-on bridge selection chooses base + add-ons by which E5 needs are set and by scale (≤300 → Business Premium bridges; >300 → E3 + E5 add-ons; security and compliance both → full E5).

### 4.4 Classification

```
classify(fromKey, toKey):
  if fromKey is null | 'new' | 'unsure' | 'o365' → 'new'
  if toKey === fromKey → 'same'
  if fromKey === 'premium' && toKey === 'e3' → 'down'   // BP→E3 trap: never an upgrade
  if fromKey === 'e3' && toKey === 'premium' → 'up'      // reverse is the security upgrade (≤300)
  otherwise compare rank; higher → 'up', lower → 'down'
```

Generic rank: basic < standard < premium < e3 < e5, with the explicit BP↔E3 overrides above. The override exists because composition-based rank cannot express that Defender for Business (Premium) is stronger than Defender for Endpoint P1 (E3).

---

## 5. Data model and provenance

Per bundle, the advisor needs each service tier. Shape below; values come from the validated research spine, not from this document and not invented.

```ts
type Status = 'included' | 'partial' | 'none';
interface Cell { s: Status; label: string; rank?: number } // rank overrides status ordering where needed
interface CompRow { category: string; service: string; cells: Record<BundleKey, Cell>; }
type Composition = CompRow[];
```

`rank` is required in at least one place: endpoint protection, where Defender for Business (Premium) must outrank Defender for Endpoint P1 (E3) even though both are `partial` relative to E5's P2. Entra ID and information protection use it so P1 → P2 registers as a gain.

Source of truth and rules (from the research project):
- Compositions: `research/bundles/*.md`. Plan feature sets: `research/plans/*.md`. Deltas: `research/deltas/`. Taxonomy: `research/taxonomy/*.md`.
- Every value traces to Microsoft Learn or an official service-description page, with a source URL and access date. No third-party sources in validated data. Learn beats marketing on conflict.
- The app carries a validated snapshot (typed constant or YAML/JSON in `data/`), ideally generated from the research, re-validated on the research cadence (data older than six months is re-verified).
- Never infer a SKU's contents. No source = flagged, not filled. Add-on bridge compositions (Purview Suite for Business Premium, the E-tier E5 add-ons) are known but not fully enumerated — treat as directional in the UI.
- Two facts the advisor relies on that currently cite Microsoft Learn directly rather than the spine (pending promotion into `research/taxonomy/prerequisite-patterns.md`): Conditional Access user exclusions are per identity, not per location; security defaults are all-or-nothing and cannot coexist with Conditional Access.

---

## 6. Guardrails

- Commercial only in v1; Government / Education / Non-profit → "coming soon"; Frontline / F-tier out of scope.
- Never assert a price. State structure and say "confirm current pricing."
- Never invent SKU contents. Trace everything to the research spine.
- Do not produce bundle-to-bundle comparison artifacts; comparisons derive at runtime from compositions plus deltas.
- The user-impact vs admin-impact view is a separate feature; keep the data model compatible but do not build it here.
- v1 is manual and single-org (self-reported). A later version may read the tenant via Graph to pre-fill current state and confirm usage; do not hardcode assumptions that block that.

---

## 7. Acceptance checks

The prototype passes these; the build should match.
- Net-new SMB wanting security → Business Premium. Micro web-only, no security → Business Basic.
- On Business Premium wanting more security → E5 (or, ≤300, Business Premium + Defender Suite); E3 explicitly blocked as a downgrade.
- On E5, ≤300, features unused → Business Premium (losses listed). On E3, ≤300, validating → Business Premium surfaced as cheaper and more secure.
- Business Premium → E3 anywhere renders as a downgrade, never an upgrade.
- Mixed estate with a P1/non-P1 mix under Conditional Access → the Entra ID P1 gap conflict fires first.
- E5 → Business Premium + Teams Phone shows Teams Phone as kept (restored), not lost.
- Net-new "Not sure" on security → Business Premium with a named Standard/Basic alternative. Net-new no-security → Basic/Standard with the Teams Phone / Power BI Pro add-on probe.

---

*Created 2026-07-07. Behavior traces to the prototype (`docs/assets/license-advisor/prototype.html`) and the licensing research spine.*
