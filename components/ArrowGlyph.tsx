export const ARROW_GLYPH_DIRECTIONS = [
  "up",
  "down",
  "left",
  "right",
  "up-right",
  "down-right",
  "down-left",
  "up-left",
] as const;

export type ArrowGlyphDirection = (typeof ARROW_GLYPH_DIRECTIONS)[number];

const ROTATION: Record<ArrowGlyphDirection, number> = {
  up: 270,
  down: 90,
  left: 180,
  right: 0,
  "up-right": 315,
  "down-right": 45,
  "down-left": 135,
  "up-left": 225,
};

type ArrowGlyphProps = {
  direction: ArrowGlyphDirection;
  className?: string;
};

/** Geometric arrow drawn in currentColor. Hidden because nearby words carry the meaning. */
export function ArrowGlyph({ direction, className }: ArrowGlyphProps) {
  const classes = ["shrink-0", className].filter(Boolean).join(" ");

  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
      className={classes}
    >
      <g transform={`rotate(${ROTATION[direction]} 12 12)`}>
        <path d="M4 12H14M9 7L17 12L9 17" />
      </g>
    </svg>
  );
}
