import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { SidebarModuleMark } from "@/components/SidebarModuleMark";
import {
  SIDEBAR_COLLAPSE_SOFT_CLOSE_MS,
  SIDEBAR_COLLAPSE_TRANSITION_MS,
  SIDEBAR_MODULE_MARK_EDGE_FADE_PX,
  SIDEBAR_MODULE_MARK_EXPANDED_PX,
  sidebarMotionTransition,
} from "@/lib/sidebarExpand";

function markByName(name: string): HTMLElement {
  const mark = [...document.querySelectorAll("[data-sidebar-module-mark]")].find(
    (node) => node.textContent?.replace(/\s/g, "") === name,
  );
  if (!(mark instanceof HTMLElement)) {
    throw new Error(`Missing module mark ${name}`);
  }
  return mark;
}

describe("SidebarModuleMark", () => {
  it("should show only the letter circle while collapsed", () => {
    render(
      <SidebarModuleMark expanded={false} name="Compare" tone="compare" />,
    );

    const mark = markByName("Compare");
    const word = mark.querySelector("[data-module-mark-word]");
    expect(mark).toHaveAttribute("data-expanded", "false");
    expect(mark).toHaveClass(
      "brand-mark",
      "bg-[var(--module-compare)]",
      "text-[color:var(--module-compare-ink)]",
      "h-10",
      "overflow-hidden",
    );
    expect(mark).toHaveStyle({ width: "40px" });
    expect(mark).toHaveTextContent("Compare");
    expect(word?.textContent).toBe("ompare");
    expect(word).toHaveStyle({ width: `${SIDEBAR_MODULE_MARK_EXPANDED_PX}px` });
  });

  it("should accordion the letter into the full word when expanded", () => {
    render(
      <SidebarModuleMark expanded name="Advise" tone="advise" />,
    );

    const mark = markByName("Advise");
    expect(mark).toHaveAttribute("data-expanded", "true");
    expect(mark).toHaveClass("bg-[var(--module-advise)]", "text-[color:var(--module-advise-ink)]");
    expect(mark).toHaveStyle({
      width: `${SIDEBAR_MODULE_MARK_EXPANDED_PX}px`,
    });
    expect(mark.style.transition).toBe(sidebarMotionTransition("width"));
    expect(mark.querySelector("[data-module-mark-word]")).toHaveStyle({
      width: `${SIDEBAR_MODULE_MARK_EXPANDED_PX}px`,
    });
    expect(mark).toHaveTextContent("Advise");
  });

  it("should give Compare and Visualize the same expanded pill width", () => {
    render(
      <>
        <SidebarModuleMark expanded name="Compare" tone="compare" />
        <SidebarModuleMark expanded name="Visualize" tone="visualize" />
      </>,
    );

    const compare = markByName("Compare");
    const visualize = markByName("Visualize");
    expect(compare).toHaveStyle({ width: `${SIDEBAR_MODULE_MARK_EXPANDED_PX}px` });
    expect(visualize).toHaveStyle({ width: `${SIDEBAR_MODULE_MARK_EXPANDED_PX}px` });
  });

  it("should center the letter in the collapsed circle", () => {
    render(<SidebarModuleMark expanded={false} name="Compare" tone="compare" />);

    const letter = markByName("Compare").querySelector("[data-module-mark-letter]");
    expect(letter).toHaveClass("justify-center");
    expect(letter).not.toHaveClass("justify-end");
    expect(letter).toHaveClass("bg-[var(--module-compare)]");
  });

  it("should dissolve trailing letters at the clip instead of slicing them", () => {
    render(<SidebarModuleMark expanded name="Compare" tone="compare" />);

    const clip = markByName("Compare").querySelector("[data-module-mark-clip]");
    const mask = `linear-gradient(to right, black calc(100% - ${SIDEBAR_MODULE_MARK_EDGE_FADE_PX}px), transparent)`;
    expect(clip).toHaveStyle({ maskImage: mask });
  });

  it("should fade the trailing letters during the soft close", () => {
    render(<SidebarModuleMark expanded={false} name="Compare" tone="compare" />);

    const rest = markByName("Compare").querySelector("[data-module-mark-rest]");
    expect(rest).toHaveStyle({
      opacity: "0",
      transitionDuration: `${SIDEBAR_COLLAPSE_SOFT_CLOSE_MS}ms`,
      transitionDelay: `${SIDEBAR_COLLAPSE_TRANSITION_MS - SIDEBAR_COLLAPSE_SOFT_CLOSE_MS}ms`,
    });
  });

  it("should show the trailing letters immediately while open", () => {
    render(<SidebarModuleMark expanded name="Advise" tone="advise" />);

    const rest = markByName("Advise").querySelector("[data-module-mark-rest]");
    expect(rest).toHaveStyle({
      opacity: "1",
      transitionDuration: "0ms",
      transitionDelay: "0ms",
    });
  });

  it("should let the open word show through the letter slot", () => {
    render(<SidebarModuleMark expanded name="Advise" tone="advise" />);

    const letter = markByName("Advise").querySelector("[data-module-mark-letter]");
    expect(letter).toHaveClass("justify-center");
    expect(letter).not.toHaveClass("bg-[var(--module-advise)]");
  });

  it("should keep Visualize on the orange line", () => {
    render(
      <SidebarModuleMark expanded={false} name="Visualize" tone="visualize" />,
    );

    const mark = markByName("Visualize");
    expect(mark).toHaveClass("bg-[var(--module-visualize)]", "text-[color:var(--module-visualize-ink)]");
    expect(mark?.className).not.toMatch(/\bborder\b|\bshadow\b|\bopacity\b/);
  });
});
