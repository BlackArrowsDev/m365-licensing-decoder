import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import {
  SIDEBAR_TRANSITION_EASING,
  SIDEBAR_WIDTH_TRANSITION_MS,
} from "@/lib/sidebarExpand";

const globalsCss = readFileSync(
  resolve(__dirname, "../../app/globals.css"),
  "utf8",
);

describe("sidebar expand label animation", () => {
  it("should keep labels on one line so row height does not thrash while expanding", () => {
    expect(globalsCss).toMatch(
      /\.sidebar-labels-visible\s*\{[^}]*white-space:\s*nowrap/,
    );
    expect(globalsCss).toMatch(
      /\.sidebar-labels-hidden\s*\{[^}]*white-space:\s*nowrap/,
    );
    expect(globalsCss).not.toMatch(
      /\.sidebar-labels-visible\s*\{[^}]*overflow-wrap:\s*anywhere/,
    );
    expect(globalsCss).not.toMatch(
      /\.sidebar-labels-visible\s*\{[^}]*white-space:\s*normal/,
    );
  });

  it("should use one width timing for open and close", () => {
    expect(globalsCss).toContain(
      `--sidebar-motion-duration: ${SIDEBAR_WIDTH_TRANSITION_MS}ms`,
    );
    expect(globalsCss).toContain(
      `--sidebar-motion-easing: ${SIDEBAR_TRANSITION_EASING}`,
    );
    expect(globalsCss).not.toContain(".sidebar-motion-collapse");
    expect(globalsCss).toContain(
      "transition: width var(--sidebar-motion-duration) var(--sidebar-motion-easing)",
    );
    expect(globalsCss).toMatch(
      /\.sidebar-label-transition\s*\{[^}]*opacity var\(--sidebar-motion-duration\) var\(--sidebar-motion-easing\)/,
    );
    expect(globalsCss).toMatch(
      /\.sidebar-labels-visible\s*\{[^}]*transition-delay:\s*0ms/,
    );
  });

  it("should expand labels via grid 0fr/1fr instead of max-width wrap", () => {
    expect(globalsCss).toMatch(
      /\.sidebar-nav-item-expanded\s*\{[^}]*grid-template-columns:\s*auto 1fr/,
    );
    expect(globalsCss).toMatch(
      /\.sidebar-nav-item-collapsed\s*\{[^}]*grid-template-columns:\s*auto 0fr/,
    );
  });
});
