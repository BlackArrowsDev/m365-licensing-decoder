import type { ReactNode } from "react";

export type HeaderBandVariant = "full" | "card";

type HeaderBandProps = {
  variant: HeaderBandVariant;
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

/**
 * Title band for a page header or the top of a card. Colors come from the
 * header tokens (full) or the card band tokens (card), so themes restyle it.
 * The caller supplies any landmark role; this renders a plain div.
 */
export function HeaderBand({
  variant,
  title,
  subtitle,
  leading,
  trailing,
  className,
}: HeaderBandProps) {
  const classes = [
    "brand-display",
    variant === "card"
      ? "bg-[var(--card-band-bg)] text-[color:var(--card-band-fg)]"
      : "bg-header-bg text-header-fg",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-header-band className={classes}>
      <div
        className={`flex items-center gap-3 pb-3 pt-4 ${variant === "card" ? "px-[var(--card-band-inset)]" : "px-4"}`}
      >
        {leading}
        <div className="min-w-0 flex-1">
          <div>{title}</div>
          {subtitle ? <div className="text-header-muted">{subtitle}</div> : null}
        </div>
        {trailing}
      </div>
    </div>
  );
}
