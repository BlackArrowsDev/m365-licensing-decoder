# Copy & Voice — Microsoft Licensing Decoder

The authoritative spec for **every user-facing word** in the app: headings, body,
buttons, empty states, errors, metadata, tooltips. The short-form guardrail lives at
`.cursor/rules/copywriting-voice.mdc`. This file is the source of truth.

## The blend: Apple marketing prose, anti-AI quality bar

This project's copy is **marketing prose in Apple's voice**: confident, benefit-first,
short declarative lines, deliberate fragments for rhythm. It is not business-casual
house style.

That is a deliberate choice over a plainer anti-AI house style: marketing and campaign
material keeps a marketing tone, and product marketing copy is exactly that case. So for
this project:

- **Apple marketing voice is primary.** Fragments and short declarative lines are
  allowed and encouraged as craft.
- **The anti-AI skill contributes its quality filter.** Keep the parts about substance;
  drop the business-casual constraints that fight marketing rhythm.
- **Hard bans below outrank Apple habits.** No em dashes. No antithesis slop. Ever.

**What Apple gives us (use these):**

- Benefit before mechanism. Say what the reader gets, then how it works.
- Short, declarative sentences and deliberate fragments for rhythm ("So strong. So light.
  So Pro.").
- Plain words that make heavy licensing terminology feel simple.
- Quiet confidence. State it; don't hype it.

**What the anti-AI filter still forbids (these never earn their place):**

- Inflated vocabulary: unlock, leverage, seamless, robust, synergy, holistic, delve,
  elevate, supercharge, transformative, bespoke, best-in-class.
- Hollow intensifiers: actually, truly, certainly, really, indeed.
- Filler transitions: moreover, furthermore, it's worth noting, in conclusion.
- Self-conscious writing that defends or comments on its own framing.
- Padding. Every word does work or it goes.

## Hard bans (non-negotiable)

### No em dashes. Ever.

Never use an em dash (`—`) in user-facing copy. Not for pauses, asides, contrasts, or
lists. Use a period, a comma, a colon, or a new sentence instead.

- ✅ "Land on the right license. Then see exactly what changes."
- ❌ "Land on the right license — then see exactly what changes."

Hyphens in compound words and plan IDs are fine (`month-to-month`, `Plan 1`). The plan
pair separator in labels is ` > ` (rendered with a chevron in UI), never an em dash or
Unicode arrow.

### No "it's X, not Y" antithesis slop

Never manufacture drama with contrast frames. Banned patterns include:

- "It's not X, it's Y"
- "Not just X, but Y" / "not just X"
- "Looks like X. It actually Y" / "seems like X, but Y"
- "X, not Y" used as a rhetorical punchline instead of a plain fact

State the true thing. Do not set up a fake foil.

- ✅ "You get Conditional Access, Intune Plan 1, and the Defender stack."
- ❌ "Treat this as the SMB zero-trust baseline, not just more apps."
- ✅ "Base E3 drops Defender for Office 365 Plan 1 and Defender for Business."
- ❌ "Looks like an upgrade. It quietly drops security you already have."
- ❌ "It's not just a comparison. It's a decision engine."

## The rule that outranks all others

**Never trade accuracy for a better line.** This app sits in front of Microsoft licensing
decisions with compliance consequences. A sentence that misstates a seat cap, a plan name,
or a prerequisite is a defect, not a style choice. When voice and precision collide,
precision wins. Then make it as plain and confident as the facts allow.

## Gold standard

The Advise start screen is the reference:

> **The right license. Every time.**
> A few questions about how your organization works. One clear recommendation. No guesswork.

Confident short headline, benefit before mechanic, fragments carrying the rhythm, plain
words, no hedging. New and rewritten copy should sit comfortably beside this.

## Voice in one line

Confident, plain, and specific. A sharp guide who respects the reader's time. Never a
spec sheet. Never a hype reel.

Four attributes:

- **Confident:** state the recommendation. No "might," "could help," "we think."
- **Plain:** translate licensing jargon into outcomes. Define a term the first time it
  earns its place.
- **Specific:** one clear answer, exact values, real plan names. Vague is worse than
  technical.
- **Respectful:** the reader is an admin, not a novice. Guide; don't condescend or oversell.

## The mechanics

### Lead with the benefit, then the mechanism

- ✅ "Land on the right license. Then see exactly what changes."
- ❌ "A rules engine evaluates component-plan composition to classify transitions."

### Short lines and deliberate fragments

Break long sentences. Reach for a fragment when it sharpens the rhythm or the payoff.
Use them because they land, not by reflex.

- ✅ "One clear recommendation. No guesswork."
- ✅ "Two plans, side by side. Every difference that matters."
- ❌ "The tool provides you with a single recommendation so that you don't have to guess."

### Write to "you," in the active voice

- ✅ "Enter what you have now."
- ❌ "Current licensing details should be entered by the user."

### Cut every word that isn't working

- ✅ "Compare plans side by side."
- ❌ "Easily compare plans side by side to unlock powerful insights."

### Numbers stay exact and human

Limits and thresholds are features. Keep the real value, drop the ceremony.

- ✅ "Caps at 300 seats." · "50 GB mailbox."
- ❌ "Limited seating." · "A generous mailbox allocation."

### Buttons: imperative and concrete

- ✅ "Start" · "Start over" · "See full comparison" · "Open Compare"
- ❌ "Submit" · "Proceed" · "Go"

### Sentence case everywhere

Preserve exact Microsoft product casing inside a sentence ("Business Premium," "Entra ID
P1," "Conditional Access").

## Technical-tool guardrails

- **Keep real Microsoft names.** "Business Premium," not "the mid-tier plan." Note a legacy
  name once if the reader still uses it ("Entra ID P1, formerly Azure AD Premium P1").
- **No aspirational fluff.** Apple's confidence, not its consumer wonder. Skip "magical,"
  "reimagine," "delightful."
- **State prerequisites as blockers, not asides.** "Conditional Access needs Entra ID P1
  for every user" is a headline-worthy fact, not a footnote.
- **Keep the terminal/dev accents** (`./TOOLKIT`, `./COMPARE`). Brand, and they work.
- **Confidence, not volume.** No superlatives, no exclamation points.

## Patterns by surface

**Page / hero headline:** 2–5 words, a claim or promise. "The right license. Every time."

**Subhead / lead:** one or two short sentences, benefit first. A fragment ending is fine.

**Module / card description:** one line, outcome-led and concrete. Rhythm welcome.

**Buttons:** imperative, naming the result. "Open Compare," "Start over."

**Section labels:** plain and short: "Good for," "What changes," "Watch out,"
"What you're buying," "Alternatives," "How we rank." Model microcopy.

**Empty / coming-soon:** what's true, plainly, then what's next. "Government, Education,
and Non-profit use different SKU families. Coming soon. For now, this covers commercial
licensing."

**Errors / warnings:** the consequence in plain terms, then the fix. For compliance
conflicts, be blunt: "Stop. Compliance conflict."

## Before / after

| Off-voice | In-voice |
|---|---|
| "Utilize our comprehensive comparison engine to evaluate plans." | "Compare plans side by side." |
| "See how capabilities stack across tiers to unlock powerful insights." | "See how capabilities stack across tiers." |
| "This feature is not currently supported at this time." | "Not supported yet." |
| "The tool will provide a recommendation based on the inputs provided." | "One clear recommendation. No guesswork." |
| "Land on the right license — then see what changes." | "Land on the right license. Then see what changes." |
| "It's not just more apps. It's the zero-trust baseline." | "You get Conditional Access, Intune Plan 1, and the Defender stack." |

## Checklist before shipping any string

1. Does it lead with the benefit or the plainest true statement?
2. Every plan name, number, and prerequisite exact and correct?
3. Zero em dashes (`—`)?
4. Zero "it's X, not Y" / "not just X" antithesis frames?
5. Zero inflated vocabulary, hollow intensifiers, filler, or self-conscious lines?
6. Any word deletable without losing meaning removed?
7. Written to "you," active voice, sentence case, confident, no superlatives?

If all seven pass, ship it.

---

*Source of truth for copy. This project's copy is Apple-style marketing prose over an
anti-AI quality bar, with a hard ban on em dashes and antithesis slop. A sanctioned
divergence from the `snc-anti-ai-writing` house style for marketing material. The
`.cursor/rules/copywriting-voice.mdc` guardrail summarizes this file. Update both
together.*
