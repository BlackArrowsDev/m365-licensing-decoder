import { describe, it, expect } from "vitest";
import { createScrollLeftSynchronizer } from "@/lib/syncScrollLeft";

function scroller(scrollLeft: number): HTMLElement {
  const el = document.createElement("div");
  el.scrollLeft = scrollLeft;
  return el;
}

describe("createScrollLeftSynchronizer", () => {
  it("should copy scrollLeft from the source onto the other scroller", () => {
    const source = scroller(80);
    const target = scroller(0);
    const sync = createScrollLeftSynchronizer();

    sync(source, [target]);

    expect(target.scrollLeft).toBe(80);
  });

  it("should not write when the target already matches", () => {
    const source = scroller(12);
    const target = scroller(12);
    const writes: number[] = [];
    Object.defineProperty(target, "scrollLeft", {
      get: () => 12,
      set: (value: number) => {
        writes.push(value);
      },
      configurable: true,
    });
    const sync = createScrollLeftSynchronizer();

    sync(source, [target]);

    expect(writes).toEqual([]);
  });

  it("should ignore the re-entrant scroll caused by writing scrollLeft", () => {
    const a = scroller(0);
    const b = scroller(40);
    const sync = createScrollLeftSynchronizer();
    let writes = 0;

    Object.defineProperty(a, "scrollLeft", {
      get() {
        return (this as { _left?: number })._left ?? 0;
      },
      set(value: number) {
        (this as { _left?: number })._left = value;
        writes += 1;
        sync(a, [b]);
      },
      configurable: true,
    });

    sync(b, [a]);

    expect(a.scrollLeft).toBe(40);
    expect(writes).toBe(1);
  });
});
