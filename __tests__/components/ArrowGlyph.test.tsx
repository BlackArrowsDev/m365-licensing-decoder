import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { ArrowGlyph, type ArrowGlyphDirection } from "@/components/ArrowGlyph";

const ROTATION: Record<ArrowGlyphDirection, number> = {
  right: 0,
  "down-right": 45,
  down: 90,
  "down-left": 135,
  left: 180,
  "up-left": 225,
  up: 270,
  "up-right": 315,
};

const DIRECTIONS = Object.keys(ROTATION) as ArrowGlyphDirection[];

describe("ArrowGlyph", () => {
  it.each(DIRECTIONS)("should render a %s arrow", (direction) => {
    const { container } = render(<ArrowGlyph direction={direction} />);
    const arrow = container.querySelector("svg");

    expect(arrow).toBeInTheDocument();
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("stroke", "currentColor");
    expect(arrow).toHaveAttribute("stroke-linecap", "square");
    expect(arrow?.querySelector("g")).toHaveAttribute(
      "transform",
      `rotate(${ROTATION[direction]} 12 12)`,
    );
  });

  it("should append className on the root", () => {
    const { container } = render(<ArrowGlyph direction="right" className="text-header-fg" />);

    expect(container.querySelector("svg")).toHaveClass("text-header-fg");
  });
});
