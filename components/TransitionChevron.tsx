import { SignArrow } from "@/components/subway/SignArrow";

type TransitionChevronProps = {
  className?: string;
};

/** Right-pointing plan arrow. Callers keep the className prop. */
export function TransitionChevron({
  className = "h-4 w-4 shrink-0",
}: TransitionChevronProps) {
  return <SignArrow direction="right" className={className} />;
}
