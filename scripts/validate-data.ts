import {
  loadAllPlans,
  loadCatalogManifest,
  loadCategories,
  loadFamilies,
  loadTiers,
} from "../lib/plans";
import { validateAsymmetricFeatures } from "../lib/asymmetricFeatureGuard";
import { validateTransitionAdvisoriesData } from "../lib/transitionAdvisoryConfig";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validate(): void {
  const plans = loadAllPlans();
  const categoryIds = new Set(loadCategories().map((c) => c.id));
  const familyIds = new Set(loadFamilies().map((f) => f.id));
  const tierIds = new Set(loadTiers().map((t) => t.id));
  const errors: string[] = [];

  try {
    const manifest = loadCatalogManifest();
    if (typeof manifest.version !== "number")
      errors.push("catalog-manifest: version must be a number");
    if (!manifest.lastUpdated || !ISO_DATE.test(manifest.lastUpdated))
      errors.push("catalog-manifest: lastUpdated must be YYYY-MM-DD");
    else {
      const [y, mo, da] = manifest.lastUpdated.split("-").map(Number);
      const dt = new Date(Date.UTC(y, mo - 1, da));
      if (
        dt.getUTCFullYear() !== y ||
        dt.getUTCMonth() !== mo - 1 ||
        dt.getUTCDate() !== da
      ) {
        errors.push("catalog-manifest: lastUpdated is not a valid calendar date");
      }
    }
    if (!manifest.pricing) {
      errors.push("catalog-manifest: pricing metadata is required");
    } else {
      if (!manifest.pricing.sourceUrl?.startsWith("https://"))
        errors.push("catalog-manifest: pricing.sourceUrl must be an https URL");
      if (!manifest.pricing.effectiveDate || !ISO_DATE.test(manifest.pricing.effectiveDate))
        errors.push("catalog-manifest: pricing.effectiveDate must be YYYY-MM-DD");
      if (!manifest.pricing.verifiedDate || !ISO_DATE.test(manifest.pricing.verifiedDate))
        errors.push("catalog-manifest: pricing.verifiedDate must be YYYY-MM-DD");
      if (!manifest.pricing.billingPlanPremiumSourceUrl?.startsWith("https://"))
        errors.push(
          "catalog-manifest: pricing.billingPlanPremiumSourceUrl must be an https URL",
        );
      if (
        !manifest.pricing.billingPlanPremiumEffectiveDate ||
        !ISO_DATE.test(manifest.pricing.billingPlanPremiumEffectiveDate)
      ) {
        errors.push(
          "catalog-manifest: pricing.billingPlanPremiumEffectiveDate must be YYYY-MM-DD",
        );
      }
    }
  } catch (e) {
    errors.push(
      `catalog-manifest: ${e instanceof Error ? e.message : String(e)}`,
    );
  }

  const planIds = plans.map((p) => p.id);
  const dupes = planIds.filter((id, i) => planIds.indexOf(id) !== i);
  if (dupes.length) errors.push(`Duplicate plan IDs: ${dupes.join(", ")}`);

  const planIdSet = new Set(plans.map((p) => p.id));
  errors.push(...validateTransitionAdvisoriesData(planIdSet));

  for (const plan of plans) {
    if (!plan.id) errors.push("Plan missing id");
    if (!plan.name) errors.push(`${plan.id}: missing name`);
    if (!familyIds.has(plan.family))
      errors.push(`${plan.id}: invalid family "${plan.family}"`);
    if (typeof plan.pricePerUser !== "number")
      errors.push(`${plan.id}: pricePerUser not a number`);
    if (
      plan.pricePerUserAnnualBilledMonthly !== null &&
      typeof plan.pricePerUserAnnualBilledMonthly !== "number"
    ) {
      errors.push(
        `${plan.id}: pricePerUserAnnualBilledMonthly must be a number or null`,
      );
    }
    if (
      plan.pricePerUserMonthlyTerm !== null &&
      typeof plan.pricePerUserMonthlyTerm !== "number"
    ) {
      errors.push(`${plan.id}: pricePerUserMonthlyTerm must be a number or null`);
    }
    if (!plan.features?.length) errors.push(`${plan.id}: no features`);

    const featureIds = new Set<string>();
    for (const f of plan.features ?? []) {
      if (featureIds.has(f.id))
        errors.push(`${plan.id}: duplicate feature "${f.id}"`);
      featureIds.add(f.id);
      if (!categoryIds.has(f.category))
        errors.push(
          `${plan.id}/${f.id}: invalid category "${f.category}"`
        );
      if (!tierIds.has(f.tier))
        errors.push(`${plan.id}/${f.id}: invalid tier "${f.tier}"`);
    }
  }

  errors.push(...validateAsymmetricFeatures(plans));

  if (errors.length) {
    console.error(
      "Validation FAILED:\n" + errors.map((e) => `  - ${e}`).join("\n")
    );
    process.exit(1);
  }

  console.log(
    `Validated ${plans.length} plans, catalog manifest, and transition advisories. All OK.`,
  );
}

validate();
