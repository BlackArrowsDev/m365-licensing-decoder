import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QuestionStep } from "@/components/license-advisor/QuestionStep";

describe("QuestionStep", () => {
  it("should dim coming-soon options and show a soon chip next to the title", () => {
    const onSelect = vi.fn();

    render(
      <QuestionStep
        title="What kind of organization is this license for?"
        whyIntro="Microsoft licenses businesses under separate catalogs."
        glossary={[]}
        onSelect={onSelect}
        options={[
          {
            value: "commercial",
            label: "Commercial / business",
            desc: "Default. Any private-sector company.",
          },
          {
            value: "gov",
            label: "Government",
            desc: "US government entity (GCC / G-tier).",
            terminal: "coming_soon",
          },
          {
            value: "edu",
            label: "Education",
            desc: "Accredited academic institution (A-tier).",
            terminal: "coming_soon",
          },
          {
            value: "nonprofit",
            label: "Non-profit",
            desc: "Registered charity, Microsoft-eligible.",
            terminal: "coming_soon",
          },
        ]}
      />,
    );

    const government = screen.getByRole("option", { name: /Government/i });
    expect(within(government).getByText("soon")).toBeInTheDocument();
    expect(government).toHaveClass("option-coming-soon");
    expect(government).toHaveAttribute("aria-disabled", "true");

    const education = screen.getByRole("option", { name: /Education/i });
    expect(within(education).getByText("soon")).toBeInTheDocument();
    expect(education).toHaveClass("option-coming-soon");

    const nonprofit = screen.getByRole("option", { name: /Non-profit/i });
    expect(within(nonprofit).getByText("soon")).toBeInTheDocument();
    expect(nonprofit).toHaveClass("option-coming-soon");

    const commercial = screen.getByRole("option", {
      name: /Commercial \/ business/i,
    });
    expect(within(commercial).queryByText("soon")).not.toBeInTheDocument();
    expect(commercial).not.toHaveClass("option-coming-soon");
  });

  it("should not fire onSelect for coming-soon options", () => {
    const onSelect = vi.fn();

    render(
      <QuestionStep
        title="What kind of organization is this license for?"
        whyIntro="Microsoft licenses businesses under separate catalogs."
        glossary={[]}
        onSelect={onSelect}
        options={[
          {
            value: "gov",
            label: "Government",
            desc: "US government entity (GCC / G-tier).",
            terminal: "coming_soon",
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("option", { name: /Government/i }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
