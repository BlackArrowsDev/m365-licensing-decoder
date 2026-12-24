# Advise — UI notes, copy, and interactions

**Companion to** `docs/superpowers/specs/2026-07-07-license-advisor-design.md` (logic/data). Behavioral source of truth: `docs/assets/license-advisor/prototype.html` — open it to see every screen and interaction described here. Rebuild in React/Next with the app's existing patterns (`LicensingAppShell`, Tailwind); do not port the prototype's markup or CSS.

---

## 1. Screen anatomy (every question)

Top to bottom:
1. Breadcrumbs of prior answers (chips).
2. Question title + one-line hint.
3. **Compliance callout** (only on hard-requirement questions — section 3). Front and center, above the options.
4. **"Why we're asking"** — collapsed by default (section 4).
5. Answer options (single- or multi-select).
6. For multi-select: a Continue button and a "None — skip" button side by side (section 5).
7. **"How do I find this?"** — collapsed, portal paths (section 6). Omitted on compliance questions, where verification lives inside the callout.
8. Back link (always available).

No dead ends: every path resolves to a specific bundle. Seat-conditional phrasing is fine ("Business Premium if 300 or fewer, otherwise E3").

---

## 2. Result screen anatomy

1. Badge: Upgrade / Downgrade / No change / Add-on / Recommendation (net-new).
2. Recommended bundle name (the hero). May include add-ons, e.g. "Business Premium + Teams Phone."
3. **Why this** — the decision factors (section 7).
4. **Watch out** — advisories such as the E3 advisory (section 8), highest severity first.
5. **What you're buying** — components: base + each add-on with a short why (section 7).
6. **Alternatives** — seat-conditional or cheaper options.
7. **See full comparison** — collapsed toggle revealing the before/after feature diff (section 7.3).
8. **How we rank** — the compliance → security → features → price note.
9. Answer path.

Consolidation target screen: per-group before → after panels (section 9).

---

## 3. Compliance callout (the standout element on hard-requirement questions)

Placed above the options, ahead of the collapsed "Why we're asking." Visually prominent (amber, warning treatment, a small warning glyph). It exists to push the user to verify against their tenant before answering, because the answer has compliance consequences. It carries a headline, the hard rule, and an expandable "Verify in your tenant" with exact portal paths.

Two kinds:

**Conditional Access → Entra ID P1** (on the sign-in / device-management questions: net-new security, consolidate security, Basic/Standard validate):
> **Compliance check — verify before answering.** Already running Conditional Access or enforced MFA policies? You **must** answer Yes. Every user covered by a Conditional Access policy must hold **Entra ID P1**. Users without it are a licensing compliance violation, not just less protected.
>
> *Verify in your tenant:* entra.microsoft.com → Protection → Conditional Access (any enabled policy means answer Yes). entra.microsoft.com → Overview → Properties → Manage security defaults (if Security defaults is On, you are on the free baseline; answer No. If you can create Conditional Access policies, your tenant already has Entra ID P1).

**PIM / risk-based CA → Entra ID P2** (on the advanced-capabilities questions: net-new E5 needs, consolidate E5 needs, E3/E5 validate needs):
> **Compliance check — verify before answering.** Already using PIM, access reviews, or **risk-based** Conditional Access? Select the matching capability. These require **Entra ID P2** for every user in scope. Users without it are a licensing violation.
>
> *Verify in your tenant:* entra.microsoft.com → Identity Governance (any PIM role assignment or access review means you need P2). entra.microsoft.com → Protection → Conditional Access (any policy using sign-in or user risk needs P2).

---

## 4. "Why we're asking" — collapsed by default

Every question carries this expandable panel: a plain-language explanation plus a glossary of the terms used on that screen. Collapsed by default so it does not compete with the question or the compliance callout.

**Glossary rule (hard):** any product or term named in an answer option must be defined in that step's glossary. When an option is edited, update the glossary.

---

## 5. Answer controls

- Multi-select questions show a clear **"None — skip"** button next to Continue, so skipping is an obvious one-click action, not an implicit use of Continue.
- **Exception:** the "Which licenses are in use today?" question has **no skip button** — a transition means the org holds something; "Not sure" is the escape hatch.
- Every pivotal single-select question offers an explicit "Not sure," routed to a safe default with the tradeoff stated (never a silent up/down-tier).

---

## 6. "How do I find this?"

Collapsed panel with exact admin/portal paths: admin.microsoft.com (Users → Active users for seat count; Billing → Your products for current licenses), entra.microsoft.com (Conditional Access, security defaults, Identity Governance), purview.microsoft.com (compliance). On compliance questions this is dropped because the callout's "Verify in your tenant" covers it.

---

## 7. The rationale (least common denominator, comparison on demand)

Show only what drove the decision; keep the full feature comparison one click away. Three parts, in order.

### 7.1 "Why this" — decision factors

The few factors that caused the recommendation, each a short title plus a one-line reason, ordered by the ranking (compliance → security → features → price). Example — E5 → Business Premium + Teams Phone:
- Teams Phone is in use — standalone add-on at any tier, no full E5 needed.
- The rest of E5 is unused — so the full E5 base isn't worth its price.
- Under 300 seats — Business Premium is the cheaper base.

This is not a feature dump. The factors are generated from the answers (which E5 capabilities are in use, seat count), so the list changes with the inputs.

### 7.2 "What you're buying" — components

The resulting license broken into base bundle + each add-on, each with a short why. Example: Business Premium (base license, covers day-to-day security) + Teams Phone (cloud calling). Only shown when there is more than one component (a plain bundle needs no list).

### 7.3 "See full comparison" — collapsed toggle

Reveals a two-column before/after feature diff (Today vs Recommended). Both columns list the same differing workloads, so both sides always have content. The right side is colored by direction (gain / loss). Hidden until opened. Skipped when the recommendation is an add-on bundle whose base-only diff would misreport.

Behind it (design doc has the model): a composition matrix, a driver whitelist (only workloads whose change moves the decision — Office desktop apps, endpoint protection, email/collab protection, Defender for Identity, Defender for Cloud Apps, Entra ID tier, device management, compliance/eDiscovery, information protection, Teams Phone, Power BI Pro, Audio Conferencing, Windows OS entitlement, Exchange mailbox tier; always-present or cosmetic workloads excluded), and add-on restoration (workloads an add-on brings back are not shown as lost).

---

## 8. E3 advisory (advisory, not "no security")

Wherever E3 is recommended or kept, show this in the "Watch out" area. It reads as guidance, not a scare — E3 is legitimate when the missing layers are covered elsewhere:
> E3 includes Defender for Endpoint P1 but not Defender for Office 365, so advanced email protection (Safe Links and Safe Attachments) and full endpoint EDR aren't covered by Microsoft in this plan. We recommend covering both. If you already handle them with third-party tools, such as an EDR/MDR/XDR platform or a mail security gateway like Proofpoint, E3 is a sound choice. To cover them with Microsoft, move to E5 or add the E5 Security add-on.

---

## 9. Consolidation target display

Per-group before → after rows. Each row: a muted "Today" panel (current license) and a color-coded "Recommended" panel where the target is the visual hero, with the factors/components rationale beneath. The target is never buried behind the current license name. Change vocabulary and color:

| Change | Color |
|---|---|
| Upgrade | orange |
| Downgrade | red |
| Add-on (base + add-on) | blue |
| Keep | green |
| Flag / monitored exception | amber |

Layout is print-friendly so it can be handed to a client or exec. The goal is a self-serve resolution a non-expert can complete without escalating.

---

## 10. Copy voice

Plain, direct, no filler. No em dashes. No "it's not X, it's Y" contrast structures. Say the thing. Sentence case. Never assert a price — say "confirm current pricing." Match the anti-AI writing style used throughout the prototype copy.

---

*Created 2026-07-07. Interactions and copy trace to `docs/assets/license-advisor/prototype.html`.*
