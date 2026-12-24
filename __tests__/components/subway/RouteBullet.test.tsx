import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RouteBullet } from "@/components/subway/RouteBullet";

const SIZES = [
  ["xs", "h-[16px]", "w-[16px]", "text-[10px]"],
  ["sm", "h-[20px]", "w-[20px]", "text-[12px]"],
  ["md", "h-[28px]", "w-[28px]", "text-[16px]"],
  ["lg", "h-[40px]", "w-[40px]", "text-[24px]"],
  ["xl", "h-[56px]", "w-[56px]", "text-[34px]"],
] as const;

describe("RouteBullet", () => {
  it.each(SIZES)("should render a %s bullet at the spec size", (size, height, width, letter) => {
    render(
      <RouteBullet line="purple" letter="S" size={size} label="Security add-on" />,
    );

    const bullet = screen.getByRole("img", { name: "Security add-on" });
    expect(bullet).toHaveTextContent("S");
    expect(bullet).toHaveClass(
      height,
      width,
      letter,
      "rounded-full",
      "bg-line-purple",
      "text-line-purple-ink",
      "font-display",
      "font-bold",
    );
    expect(bullet.className).not.toMatch(/\bborder\b|\bshadow\b|\bopacity\b/);
  });

  it("should render the gray line when unavailable", () => {
    render(
      <RouteBullet
        line="turquoise"
        letter="C"
        size="sm"
        label="Compliance add-on"
        unavailable
      />,
    );

    const bullet = screen.getByRole("img", { name: "Compliance add-on" });
    expect(bullet).toHaveTextContent("C");
    expect(bullet).toHaveClass("bg-line-gray", "text-line-gray-ink");
    expect(bullet).not.toHaveClass("bg-line-turquoise", "text-line-turquoise-ink");
  });

  it("should append className on the root", () => {
    render(
      <RouteBullet
        line="brown"
        letter="V"
        size="xs"
        label="Teams Phone add-on"
        className="ml-1"
      />,
    );

    expect(screen.getByRole("img", { name: "Teams Phone add-on" })).toHaveClass("ml-1");
  });
});
