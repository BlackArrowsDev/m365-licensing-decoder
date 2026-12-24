import { describe, it, expect } from "vitest";
import { overlayAboveAnchorStyle } from "@/lib/overlayAboveAnchor";

const viewport = { innerHeight: 800, innerWidth: 1280 };

describe("overlayAboveAnchorStyle", () => {
  it("should pin the overlay above the trigger in viewport coordinates", () => {
    const style = overlayAboveAnchorStyle(
      { top: 200, left: 40, right: 180 },
      { gap: 8, align: "left", viewport },
    );

    expect(style.position).toBe("fixed");
    expect(style.bottom).toBe(608);
    expect(style.left).toBe(40);
    expect(style.right).toBeUndefined();
  });

  it("should right-align to the trigger without using left", () => {
    const style = overlayAboveAnchorStyle(
      { top: 200, left: 40, right: 180 },
      { gap: 8, align: "right", viewport },
    );

    expect(style.right).toBe(1100);
    expect(style.left).toBeUndefined();
  });
});
