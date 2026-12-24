import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { TransitionChevron } from "@/components/TransitionChevron";
import {
  modulePrimaryFillClass,
  type ModuleTone,
} from "@/lib/moduleColors";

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
    "rounded-[6px] px-5 py-3 font-medium text-muted-foreground hover:bg-white/[0.06]",
  text: "rounded-[6px] px-1 py-1 font-medium text-muted-foreground hover:text-foreground",
  destructive:
    "rounded-[6px] bg-danger px-5 py-3 text-ink-on-danger hover:opacity-90",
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
        ? `rounded-[6px] px-5 py-3 font-display ${modulePrimaryFillClass(tone)}`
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
