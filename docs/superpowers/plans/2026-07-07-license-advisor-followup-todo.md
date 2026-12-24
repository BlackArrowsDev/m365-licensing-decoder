# Advise — implementation checklist

Build order for `/advise`. Reference: `docs/superpowers/specs/2026-07-07-license-advisor-design.md` (logic), `docs/superpowers/plans/2026-07-07-license-advisor-ui-mockup.md` (UI/copy), and `docs/assets/license-advisor/prototype.html` (behavioral source of truth — when in doubt, match the prototype).

## 1. Routing core (no UI) — `lib/licenseAdvisor.ts`
- [ ] `Answers` and `Recommendation` types (design §4.1–4.2).
- [ ] Pure `resolve(answers): Recommendation` matching the prototype (design §3, §4.3).
- [ ] `classify(fromKey, toKey)` with the Business Premium → E3 downgrade override (design §4.4).
- [ ] Add-on bridge selection: ≤300 → Business Premium bridges; >300 → E3 + E5 add-ons; security and compliance both → full E5 (design §3.5).
- [ ] Mixed-estate conflict scan (Entra ID P1 gap first) and resolution walk (design §3.6).
- [ ] Rationale builders: decision factors, components, and the driver-level comparison with add-on restoration (design §5, UI §7).
- [ ] Composition data as a typed constant (or `data/license-advisor.yaml`) matching the `Composition` shape (design §5), marked as a snapshot tracing to `research/bundles/`. Do not invent SKU contents.

## 2. Tests — `__tests__/lib/`
- [ ] Cover the acceptance checks (design §7) before building UI.
- [ ] Mirror the prototype's headless harness cases (S1–S8 plus the fixes: BP→E3 = downgrade, validate-E3 ≤300 → Business Premium, E5 → BP + Teams Phone keeps Teams Phone, net-new "Not sure" names the Standard/Basic alternative, no-security add-on probe attaches add-ons).

## 3. UI — `components/license-advisor/` (thin layer over the core)
- [ ] Question flow (design §3): gates, net-new tree, transition intents, mixed-estate walk.
- [ ] Compliance callouts on the sign-in/device and advanced-capability questions (UI §3) — the standout element on those screens.
- [ ] Collapsed "Why we're asking" + glossary rule (UI §4).
- [ ] "How do I find this?" (UI §6), dropped on compliance questions.
- [ ] Multi-select "None — skip" control, with the current-licensing exception (UI §5).
- [ ] Result screens: factors → components → collapsed comparison, badges, "How we rank" note, E3 advisory (UI §2, §7, §8).
- [ ] Consolidation target: before → after panels with the change colors (UI §9).
- [ ] Follow existing `LicensingAppShell` / Tailwind conventions; do not restyle from scratch.

## Hard rules (apply throughout)
- [ ] Compliance-first ranking (design §2).
- [ ] Every path resolves to a specific bundle — no dead ends.
- [ ] Never assert a price; say "confirm current pricing."
- [ ] Business Premium → E3 never renders as an upgrade.
- [ ] E3 advisory is advisory, not a "no security" warning.
- [ ] Routing core stays decoupled from React so it can be unit-tested and reused by the fact-checking layer.
- [ ] Ask before introducing new dependencies.

## Open items to confirm with the research owner
- [ ] Promote the two Conditional Access facts (exclusions per identity; security defaults all-or-nothing) into `research/taxonomy/prerequisite-patterns.md` so the advisor traces to the spine (design §5).
- [ ] Add-on bridge compositions (Purview Suite for Business Premium, E-tier E5 add-ons) are directional until fully enumerated — keep them flagged in the UI.

---

*Created 2026-07-07.*
