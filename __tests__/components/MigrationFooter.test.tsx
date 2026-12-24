import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MigrationFooter } from "@/components/migration/MigrationFooter";

describe("MigrationFooter", () => {
  it("should show research baseline, pricing caveat, and last updated date", () => {
    render(<MigrationFooter lastUpdated="April 7, 2026" />);

    expect(
      screen.getByText(/Microsoft Modern Work Plan Comparison materials and the July 2026 commercial pricelist/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/MSRP in USD/i)).toBeInTheDocument();
    expect(screen.getByText(/verify with Microsoft/i)).toBeInTheDocument();
    expect(screen.getByText(/Last updated April 7, 2026/)).toBeInTheDocument();
  });
});
