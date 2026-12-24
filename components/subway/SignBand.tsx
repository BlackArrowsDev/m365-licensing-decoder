import type { ReactNode } from "react";

export type SignBandVariant = "full" | "card";

type SignBandProps = {
  variant: SignBandVariant;
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

/**
 * Header band with a rule 6px from the top. By default it is black with a 2px
 * white rule; a theme recolors it through the sign and card-band tokens and
 * may hide the rule (`--sign-rule-height`).
 * The caller supplies any landmark role; this renders a plain div.
 */
export function SignBand({
  variant,
  title,
  subtitle,
  leading,
  trailing,
  className,
}: SignBandProps) {
  const classes = [
    "brand-display relative",
    variant === "card"
      ? "rounded-t-[6px] bg-[var(--card-band-bg)] text-[color:var(--card-band-fg)]"
      : "bg-sign-bg text-sign-fg",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <div
        data-sign-rule
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[6px] h-[var(--sign-rule-height)] bg-sign-fg"
      />
      <div
        className={`flex items-center gap-3 pb-3 pt-4 ${variant === "card" ? "px-[var(--card-band-inset)]" : "px-4"}`}
      >
        {leading}
        <div className="min-w-0 flex-1">
          <div>{title}</div>
          {subtitle ? <div className="text-sign-muted">{subtitle}</div> : null}
        </div>
        {trailing}
      </div>
    </div>
  );
}
