import { LINE_CLASSES, type LineName } from "@/lib/lineIdentity";

export type IdentityMarkSize = "xs" | "sm" | "md" | "lg" | "xl";

const BULLET_SIZE_CLASS: Record<IdentityMarkSize, string> = {
  xs: "h-[16px] w-[16px] text-[10px]",
  sm: "h-[20px] w-[20px] text-[12px]",
  md: "h-[28px] w-[28px] text-[16px]",
  lg: "h-[40px] w-[40px] text-[24px]",
  xl: "h-[56px] w-[56px] text-[34px]",
};

type IdentityMarkProps = {
  line: LineName;
  letter: string;
  size: IdentityMarkSize;
  label: string;
  unavailable?: boolean;
  className?: string;
};

/**
 * Solid identity mark: a circle by default, the theme's corner radius otherwise
 * (`--mark-radius`). Color comes from the line map; status never changes it.
 */
export function IdentityMark({
  line,
  letter,
  size,
  label,
  unavailable = false,
  className,
}: IdentityMarkProps) {
  const tone = unavailable ? LINE_CLASSES.gray : LINE_CLASSES[line];
  const classes = [
    "brand-mark inline-flex shrink-0 items-center justify-center font-display font-bold leading-none",
    BULLET_SIZE_CLASS[size],
    tone.fill,
    tone.ink,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span role="img" aria-label={label} className={classes}>
      {letter}
    </span>
  );
}
