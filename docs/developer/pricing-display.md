# Pricing display (three NCE purchase options)

This app shows what a customer actually pays. Microsoft's New Commerce Experience
separates **billing term** (how long you commit: one month, one year, or three
years) from **billing plan** (how often you pay within that term: upfront,
monthly, or annual). Those combine into three purchase options this catalog
models. A fourth option — the three-year (`P3Y`) term — is out of scope until
those figures are verified.

## YAML source of truth

`Plan.pricePerUser` in `data/plans/*.yaml` is the **USD per user per month**
price for an **annual term paid upfront** (Microsoft commercial with-Teams list).
The other two options are stored beside it:

| Field | Purchase option | NCE term + plan | Multiplier |
|--------|-----------------|-----------------|------------|
| `pricePerUser` | Annual term, paid upfront | `P1Y` + upfront | 1.00× (baseline) |
| `pricePerUserAnnualBilledMonthly` | Annual term, billed monthly | `P1Y` + monthly plan | **1.05×** |
| `pricePerUserMonthlyTerm` | Monthly term, no commitment | `P1M` | **1.20×** |

Either derived field may be `null` when Microsoft does not sell that option for
the SKU (documented exceptions include Intune, Defender for Cloud, some Phone
System and Calling plans, and various standalone Exchange Online products).
None of the eight catalog SKUs is in that set: every plan carries all three
prices as numbers.

Provenance lives on `data/catalog-manifest.yaml` under `pricing`:

- `sourceUrl` / `effectiveDate` / `verifiedDate` — July 2026 commercial list
  baseline.
- `billingPlanPremiumSourceUrl` / `billingPlanPremiumEffectiveDate` — the +5%
  monthly-billing-plan premium (Microsoft, effective 2025-04-01).

Do not store or display partner/distributor cost. Retail (`suggestedRetailPrice`)
figures only.

## Why annual-billed-monthly is a distinct price

The 5% figure is Microsoft policy, not a distributor markup. Effective
2025-04-01: monthly billing plans on annual and triennial subscriptions are
priced 5% higher than the upfront option for the same term. A customer who
picks "billed monthly" is still locked for twelve months; they are not buying
the month-to-month term.

The 20% figure is the monthly-term (`P1M`) premium over the annual-term upfront
price. That option has no commitment.

Those are different decisions. The UI must never show a monthly-term amount
under a "billed monthly" label.

Sources:

- 5% monthly-billing-plan premium —
  [March 2025 Partner Center announcement](https://learn.microsoft.com/partner-center/announcements/2025-march#republished-march-2025-nce-license-based-price-list-preview-for-expected-price-changes-in-april-2025)
- NCE term vs billing plan —
  [New commerce license-based pricing](https://learn.microsoft.com/partner-center/pricing/pricing-and-offers#new-commerce-license-based-pricing)
- July 2026 commercial list baseline —
  [2026 M365 packaging and pricing updates](https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates)

A [2022 billing-scenarios example](https://learn.microsoft.com/partner-center/billing/common-billing-scenarios-onetime-recurring)
shows Office 365 E3 at the same effective price for monthly and upfront annual
billing. That page predates the April 2025 change and is superseded by the
March 2025 announcement.

## UI control

`PlanComparisonControls` offers three segments. Logic lives in
`lib/pricingDisplay.ts`.

| Segment | Shown amount | Label under the amount |
|---------|--------------|------------------------|
| **Annual, upfront** | `pricePerUser` | `/user/month, annual term paid upfront` |
| **Annual, monthly** | `pricePerUserAnnualBilledMonthly` | `/user/month, annual term billed monthly` |
| **Month-to-month** | `pricePerUserMonthlyTerm` | `/user/month, month-to-month` |

When either selected plan has a `null` for the chosen option, the control
**forces `annual-upfront`**, greys out that segment (`aria-disabled`), and
shows `monthToMonthUnavailableHint(from, to, option)` on hover. The hint names
the **plan**, not the family — whether a term exists is a per-SKU fact. An
option is enabled only when **both** plans support it
(`comparisonSupportsMonthToMonth`).

A single **Save X% …** chip appears on the selected option when a cheaper
annual-upfront price is still available. Month-to-month names the destination
("Save 17% with an annual term, paid upfront"); annual billed monthly names the
remaining step ("Save 5% by paying upfront"). Annual upfront itself has no chip.
Percentages come from `annualUpfrontSavingsFraction()` (`1 - 1/1.2` and
`1 - 1/1.05`) via `annualUpfrontSavingsPromoLabel()`, never from a literal. If
either compared SKU lacks an annual-upfront price, no chip renders on any option.
Styled as **status chips**: small radius (`rounded-md`, not a pill),
JetBrains Mono 11px uppercase, `max-w-full` so the longer promo can wrap on a
phone instead of overflowing the card, solid success fill with dark ink from
`lib/solidFill.ts` (the same treatment as the risk callout's severity label).

## Plan dropdown order and swap-on-conflict

Dropdown options are ordered by `sortPlansForComparison()` in `lib/planOrdering.ts`:
**family order** from `data/families.yaml` (Business → Enterprise → Frontline), then
**ascending `pricePerUser`** within each family (good → better → best).

Both dropdowns list every plan. Selecting the plan already chosen on the other side
**swaps** the pair (via `resolvePlanComparisonSelection` in `lib/planComparisonSelection.ts`).
A **Swap** control between the dropdowns does the same explicitly (`swapPlanComparison`).

Same-plan URLs (`/migrate/e3/e3`) still exist in static params. They show an editorial
`SamePlanComparisonPrompt` plus the plan controls only — research, risk, and the feature
table stay hidden until the pair differs.

## Limitations

- Not localized currency; not regional/tax-accurate.
- Confirm amounts in the Microsoft purchase flow before quoting customers.
- Three-year (`P3Y`) terms are not modeled.
