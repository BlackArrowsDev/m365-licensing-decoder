"use client";

import { useInfoTooltip } from "@/components/migration/AddOnInfoTrigger";
import { useComparisonAddOns } from "@/components/migration/ComparisonAddOnContext";
import type { FrontlineAddOn } from "@/lib/frontlineAddOns";
import { formatUsd } from "@/lib/migrationPresentation";
import { pricePerUserForPurchaseOption } from "@/lib/pricingDisplay";

function AddOnDetails({ addOn }: { addOn: FrontlineAddOn }) {
  return (
    <div className="space-y-2">
      <p className="font-medium text-foreground">
        {addOn.name}
        {addOn.alsoKnownAs ? `, formerly ${addOn.alsoKnownAs}` : ""}
      </p>
      {addOn.includes.length > 0 ? (
        <p>Also includes {addOn.includes.join(", ")}.</p>
      ) : null}
      {addOn.caution ? <p className="text-warning">{addOn.caution}</p> : null}
    </div>
  );
}

export function AddOnSwitches({ addOns }: { addOns: FrontlineAddOn[] }) {
  const comparisonAddOns = useComparisonAddOns();
  if (!comparisonAddOns || addOns.length === 0) return null;

  const { option, enabledAddOnIds, toggleAddOn } = comparisonAddOns;

  return (
    <div
      className="inline-flex max-w-full flex-wrap items-center gap-3 text-xs font-medium"
      role="group"
      aria-label="Frontline add-ons"
    >
      {addOns.map((addOn) => {
        const price = pricePerUserForPurchaseOption(addOn, option);
        const switchLabel =
          price == null
            ? `${addOn.label} price not yet confirmed`
            : `${addOn.label} +${formatUsd(price)}`;
        const isEnabled = enabledAddOnIds.includes(addOn.id);
        return (
          <AddOnSwitch
            key={addOn.id}
            label={switchLabel}
            isEnabled={isEnabled}
            onToggle={() => toggleAddOn(addOn.id)}
            addOn={addOn}
          />
        );
      })}
    </div>
  );
}

function AddOnSwitch({
  label,
  isEnabled,
  onToggle,
  addOn,
}: {
  label: string;
  isEnabled: boolean;
  onToggle: () => void;
  addOn: FrontlineAddOn;
}) {
  const { triggerRef, scheduleReveal, revealNow, scheduleHide, tooltip } = useInfoTooltip();
  const tone = isEnabled
    ? "border-[var(--brand-fill)] bg-[var(--brand-fill)] text-[color:var(--brand-fill-ink)]"
    : "border-border bg-surface text-muted-foreground";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="switch"
        aria-checked={isEnabled}
        onClick={onToggle}
        onMouseEnter={scheduleReveal}
        onMouseLeave={scheduleHide}
        onFocus={revealNow}
        onBlur={scheduleHide}
        className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 transition sm:px-3 ${tone}`}
      >
        {label}
      </button>
      {tooltip(<AddOnDetails addOn={addOn} />)}
    </>
  );
}
