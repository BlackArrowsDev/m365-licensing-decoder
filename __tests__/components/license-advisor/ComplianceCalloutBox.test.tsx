import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ComplianceCalloutBox } from "@/components/license-advisor/ComplianceCalloutBox";

describe("ComplianceCalloutBox", () => {
  it("should label the callout in title case and the verify prompt as a plain label", () => {
    render(
      <ComplianceCalloutBox
        callout={{
          headline: "Check the tenant",
          rule: "Confirm the workload is licensed.",
          verify: ["Open the admin center"],
        }}
      />,
    );

    const label = screen.getByText("Compliance · Verify");
    expect(label).toHaveClass("font-display", "font-bold", "text-[13px]");
    expect(label.className).not.toMatch(/font-mono|uppercase/);

    const summary = screen.getByText("Verify in your tenant");
    expect(summary).toHaveClass("text-xs", "font-semibold", "text-muted-foreground");
    expect(summary.className).not.toMatch(/font-mono|uppercase/);
  });
});
