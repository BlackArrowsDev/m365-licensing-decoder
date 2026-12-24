import { ArrowGlyph } from "@/components/ArrowGlyph";

type TransitionChevronProps = {
  className?: string;
};

/** Right-pointing plan arrow. Callers keep the className prop. */
export function TransitionChevron({
  className = "h-4 w-4 shrink-0",
}: TransitionChevronProps) {
  return <ArrowGlyph direction="right" className={className} />;
}
