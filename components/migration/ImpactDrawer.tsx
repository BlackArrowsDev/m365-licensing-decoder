"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useComparisonAddOns } from "@/components/migration/ComparisonAddOnContext";
import { PlanTransitionLabel } from "@/components/PlanTransitionLabel";
import type { FeatureBuyBack } from "@/lib/frontlineBuyBack";
import { formatUsd } from "@/lib/migrationPresentation";
import type { RowImpactPresentation } from "@/lib/migrationRowImpact";
import {
  pricePerUserForPurchaseOption,
  type PurchaseOption,
} from "@/lib/pricingDisplay";
import type { ImpactSeverity, ImpactType } from "@/lib/types";
import { SOLID_PILL } from "@/lib/solidFill";

function cn(...parts: (string | false | undefined | null)[]): string {
  return parts.filter(Boolean).join(" ");
}

export interface DrawerState {
  featureName: string;
  fromPlanName: string;
  toPlanName: string;
  impact: RowImpactPresentation;
  buyBack?: FeatureBuyBack;
}

// ─── Severity ────────────────────────────────────────────────────────────────

function severityLabel(s: ImpactSeverity): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const IMPACT_TILE_CLASS =
  "inline-flex items-center rounded-[4px] px-2 py-0.5 text-xs font-semibold leading-none";

function severityClasses(severity: ImpactSeverity): string {
  switch (severity) {
    case "critical":
      return "bg-danger text-ink-on-danger";
    case "high":
      return "bg-warning text-ink-on-warning";
    case "medium":
      return "border border-warning text-status-warning-text";
    case "low":
      return SOLID_PILL.muted;
  }
}

// ─── Impact type icons ────────────────────────────────────────────────────────

function ImpactSectionHeader({
  type,
  label,
}: {
  type: ImpactType | "compliance" | "addon";
  label: string;
}) {
  const icon =
    type === "user" ? (
      /* person */
      <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 20 20" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 10a4 4 0 100-8 4 4 0 000 8zm-6 8a6 6 0 0112 0H4z" />
      </svg>
    ) : type === "admin" ? (
      /* shield */
      <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 20 20" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 2l6 2.5V10c0 4-3 6.5-6 8-3-1.5-6-4-6-8V4.5L10 2z" />
      </svg>
    ) : (
      /* document / scale */
      <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 20 20" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm0 5h8m-8 3h5" />
      </svg>
    );

  return (
    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
      {icon}
      {label}
    </div>
  );
}

function NoteSection({
  type,
  label,
  note,
}: {
  type: ImpactType | "compliance" | "addon";
  label: string;
  note: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-page p-4">
      <ImpactSectionHeader type={type} label={label} />
      <div className="text-sm leading-relaxed text-muted-foreground">{note}</div>
    </div>
  );
}

function BuyBackSection({
  buyBack,
  option,
}: {
  buyBack: FeatureBuyBack;
  option: PurchaseOption;
}) {
  if (buyBack.state === "not-confirmed") {
    return (
      <NoteSection
        type="addon"
        label="Add-on"
        note="Add-on coverage not confirmed."
      />
    );
  }
  if (buyBack.state === "not-restored") {
    return (
      <NoteSection
        type="addon"
        label="Add-on"
        note="Not restored by the Frontline add-ons shown here."
      />
    );
  }

  const addOn = buyBack.addOn!;
  const price = pricePerUserForPurchaseOption(addOn, option);
  const restoration =
    buyBack.state === "restored-above"
      ? `Restored at ${buyBack.restoredValue}. You had ${buyBack.startingValue}.`
      : "Restored at your previous level.";
  return (
    <NoteSection
      type="addon"
      label="Add-on"
      note={
        <div className="space-y-2">
          <p>
            <span className="font-medium text-foreground">
              {addOn.label} restores this row with {addOn.name}
            </span>
            {addOn.alsoKnownAs ? `, formerly ${addOn.alsoKnownAs}` : ""}.
          </p>
          <p>{restoration}</p>
          <p>
            At the selected Billing option, it costs{" "}
            {price == null ? "an amount not yet confirmed" : formatUsd(price)} per
            user per month.
          </p>
          {addOn.includes.length > 0 ? (
            <div>
              <p>It also includes:</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {addOn.includes.map((capability) => (
                  <li key={capability}>{capability}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {addOn.caution ? <p className="text-warning">{addOn.caution}</p> : null}
        </div>
      }
    />
  );
}

// ─── Drawer ───────────────────────────────────────────────────────────────────

export function ImpactDrawer({
  state,
  onClose,
}: {
  state: DrawerState | null;
  onClose: () => void;
}) {
  const comparisonAddOns = useComparisonAddOns();
  const option = comparisonAddOns?.option ?? "annual-upfront";
  const closeRef = useRef<HTMLButtonElement>(null);

  // Focus the close button when drawer opens
  useEffect(() => {
    if (state) {
      closeRef.current?.focus();
    }
  }, [state]);

  // ESC key closes the drawer
  useEffect(() => {
    if (!state) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [state, onClose]);

  const isOpen = !!state;

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={state ? `Impact detail: ${state.featureName}` : "Impact detail"}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col",
          "border-l border-border bg-surface shadow-2xl shadow-black/60",
          "transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        {state && (
          <DrawerContent
            state={state}
            option={option}
            onClose={onClose}
            closeRef={closeRef}
          />
        )}
      </aside>
    </>
  );
}

function DrawerContent({
  state,
  option,
  onClose,
  closeRef,
}: {
  state: DrawerState;
  option: PurchaseOption;
  onClose: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const { featureName, fromPlanName, toPlanName, impact, buyBack } = state;

  const hasUserNote       = !!impact.userFacingNote;
  const hasAdminNote      = !!impact.adminFacingNote;
  const hasComplianceNote = !!impact.complianceFacingNote;
  const hasAnyNote        = hasUserNote || hasAdminNote || hasComplianceNote;

  return (
    <>
      {/* ── Header ── */}
      <div className="flex-none border-b border-border px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              <PlanTransitionLabel from={fromPlanName} to={toPlanName} />
            </p>
            <h2 className="text-base font-bold leading-snug text-foreground">{featureName}</h2>

            {/* Severity + type pills */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {impact.severity && (
                <span
                  className={cn(
                    IMPACT_TILE_CLASS,
                    "uppercase tracking-wider",
                    severityClasses(impact.severity),
                  )}
                >
                  {severityLabel(impact.severity)}
                </span>
              )}
              {impact.kind === "breaking" && (
                <span className={`${IMPACT_TILE_CLASS} bg-danger text-ink-on-danger`}>
                  Breaking Change
                </span>
              )}
              {impact.kind === "downgrade" && (
                <span className={`${IMPACT_TILE_CLASS} bg-warning text-ink-on-warning`}>
                  Capability Reduced
                </span>
              )}
            </div>
          </div>

          {/* Close button */}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close impact detail"
            className="mt-0.5 flex-none rounded-lg p-1.5 text-muted-foreground hover:bg-page hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 20 20" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="space-y-4">

          {/* Regression callout */}
          {impact.isRegression && (
            <div className="rounded-lg border border-orange-500/40 bg-orange-950/20 px-4 py-3">
              <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-orange-300">
                <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 20 20" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 3L2 17h16L10 3zm0 5v4m0 2v1" />
                </svg>
                Known Regression
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                This transition moves to a nominally higher plan yet reduces this capability.
                Review carefully before proceeding — the impact is counterintuitive.
              </p>
            </div>
          )}

          {/* User Impact */}
          {hasUserNote && (
            <NoteSection
              type="user"
              label="User Impact"
              note={impact.userFacingNote!}
            />
          )}

          {/* Admin / IT Impact */}
          {hasAdminNote && (
            <NoteSection
              type="admin"
              label="Admin / IT Impact"
              note={impact.adminFacingNote!}
            />
          )}

          {/* Compliance Impact */}
          {hasComplianceNote && (
            <NoteSection
              type="compliance"
              label="Compliance Impact"
              note={impact.complianceFacingNote!}
            />
          )}

          {/* Fallback: plain row note when no structured sections */}
          {!hasAnyNote && impact.message && (
            <div className="rounded-lg border border-border bg-page p-4">
              <p className="text-sm leading-relaxed text-muted-foreground">{impact.message}</p>
            </div>
          )}

          {buyBack ? <BuyBackSection buyBack={buyBack} option={option} /> : null}

          {/* Separator + disclaimer nudge */}
          <div className="border-t border-border pt-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Impact assessments are based on Microsoft licensing research.
              Verify current entitlements with your Microsoft account team before migration.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
