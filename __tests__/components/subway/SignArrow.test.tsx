import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { SignArrow, type SignArrowDirection } from "@/components/subway/SignArrow";

const ROTATION: Record<SignArrowDirection, number> = {
  right: 0,
  "down-right": 45,
  down: 90,
  "down-left": 135,
  left: 180,
  "up-left": 225,
  up: 270,
  "up-right": 315,
};

const DIRECTIONS = Object.keys(ROTATION) as SignArrowDirection[];

describe("SignArrow", () => {
  it.each(DIRECTIONS)("should render a %s arrow", (direction) => {
    const { container } = render(<SignArrow direction={direction} />);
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
    const { container } = render(<SignArrow direction="right" className="text-sign-fg" />);

    expect(container.querySelector("svg")).toHaveClass("text-sign-fg");
  });
});
