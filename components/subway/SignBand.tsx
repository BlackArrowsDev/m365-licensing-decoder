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
 * Black header band with a 2px rule 6px from the top.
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
    "relative bg-sign-bg font-display font-bold text-sign-fg",
    variant === "card" ? "rounded-t-[6px]" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <div
        data-sign-rule
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[6px] h-[2px] bg-sign-fg"
      />
      <div className="flex items-center gap-3 px-4 pb-3 pt-4">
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
