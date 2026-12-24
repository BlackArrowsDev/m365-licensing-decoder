import { describe, it, expect } from "vitest";
import { skipLinkLeftClass } from "@/lib/sidebarExpand";

describe("skipLinkLeftClass", () => {
  it("should align with collapsed main padding when the sidebar is collapsed", () => {
    expect(skipLinkLeftClass(true)).toBe("left-[calc(4rem+1rem)]");
  });

  it("should align with expanded main padding when the sidebar is expanded", () => {
    expect(skipLinkLeftClass(false)).toBe("left-[calc(16rem+1rem)]");
  });
});
