import { describe, expect, it } from "vitest";
import { terminalSafeText } from "@/lib/terminalText";

describe("terminalSafeText", () => {
  it("should render C0 and C1 controls as visible escapes", () => {
    const controls = String.fromCodePoint(
      0x00, 0x07, 0x0a, 0x0d, 0x1b, 0x1f, 0x7f, 0x80, 0x9b, 0x9c, 0x9d, 0x9f,
    );
    expect(terminalSafeText(controls)).toBe(
      "\\u0000\\u0007\\u000a\\u000d\\u001b\\u001f\\u007f\\u0080\\u009b\\u009c\\u009d\\u009f",
    );
  });

  it("should preserve ordinary printable text", () => {
    expect(terminalSafeText("Example Co — light theme / 東京")).toBe("Example Co — light theme / 東京");
  });
});
