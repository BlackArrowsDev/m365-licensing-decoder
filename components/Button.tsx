import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { TransitionChevron } from "@/components/TransitionChevron";
import type { ModuleTone } from "@/lib/moduleColors";

export type ButtonVariant = "primary" | "secondary" | "text" | "destructive";

/** Primary fill tone — defaults to Advise magenta (app CTA). */
export type ButtonTone = ModuleTone;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  fullWidth?: boolean;
  rightChevron?: boolean;
  children: ReactNode;
};

const baseClass =
  "inline-flex items-center justify-center gap-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page disabled:pointer-events-none disabled:opacity-50";

const variantClass: Record<Exclude<ButtonVariant, "primary">, string> = {
  secondary:
    "brand-button font-medium text-muted-foreground hover:bg-white/[0.06]",
  text: "brand-button min-h-0 px-1 py-1 font-medium text-muted-foreground hover:text-foreground",
  destructive:
    "brand-button bg-danger text-ink-on-danger hover:opacity-90",
};

/**
 * A theme's primary button color (`--button-primary-*`) wins; without a theme
 * the button takes its module color. Written in full for Tailwind.
 */
const primaryFillClass: Record<ModuleTone, string> = {
  compare:
    "bg-[var(--button-primary-bg,var(--module-compare))] text-[color:var(--button-primary-fg,var(--module-compare-ink))] hover:bg-[var(--button-primary-hover,var(--module-compare-hover))]",
  advise:
    "bg-[var(--button-primary-bg,var(--module-advise))] text-[color:var(--button-primary-fg,var(--module-advise-ink))] hover:bg-[var(--button-primary-hover,var(--module-advise-hover))]",
  visualize:
    "bg-[var(--button-primary-bg,var(--module-visualize))] text-[color:var(--button-primary-fg,var(--module-visualize-ink))] hover:bg-[var(--button-primary-hover,var(--module-visualize-hover))]",
};


export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      tone = "advise",
      fullWidth = true,
      rightChevron = false,
      className = "",
      type = "button",
      children,
      ...rest
    },
    ref,
  ) {
    const widthClass = fullWidth ? "w-full" : "";
    const lookClass =
      variant === "primary"
        ? `brand-button ${primaryFillClass[tone]}`
        : variantClass[variant];
    const classes = [baseClass, lookClass, widthClass, className]
      .filter(Boolean)
      .join(" ");

    return (
      <button ref={ref} type={type} className={classes} {...rest}>
        {children}
        {rightChevron ? <TransitionChevron /> : null}
      </button>
    );
  },
);
