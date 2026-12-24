import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { AdvisorFlow } from "@/components/license-advisor/AdvisorFlow";
import { loadLicenseAdvisorData } from "@/lib/licenseAdvisorData";

function expectPrimaryButton(button: HTMLElement) {
  expect(button).toHaveClass("w-full");
  expect(button).toHaveClass("rounded-[6px]");
  expect(button.className).toMatch(/--module-advise/);
  expect(button).not.toHaveClass("rounded-full");
}

function expectSecondaryButton(button: HTMLElement) {
  expect(button).toHaveClass("w-full");
  expect(button).toHaveClass("text-muted-foreground");
  expect(button.className).not.toMatch(/border-border|bg-surface|bg-\[var\(--cta\)\]/);
}

function expectTextButton(button: HTMLElement) {
  expect(button).toHaveClass("text-muted-foreground");
  expect(button).not.toHaveClass("w-full");
  expect(button.className).not.toMatch(/bg-\[var\(--cta\)\]/);
}

describe("AdvisorFlow start screen", () => {
  const data = loadLicenseAdvisorData();

  it("should present the licensing tool intro copy and a full-width Start button", () => {
    render(<AdvisorFlow data={data} />);

    expect(
      screen.getByRole("heading", { name: "The right license. Every time." }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/One clear recommendation\. No guesswork\./i),
    ).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Starting fresh?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Already licensed?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Compliance first." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Works both ways." })).toBeInTheDocument();

    const start = screen.getByRole("button", { name: "Start" });
    expect(start).toBeInTheDocument();
    expectPrimaryButton(start);
    expect(start.textContent).not.toMatch(/→/);
  });
});

describe("AdvisorFlow action buttons", () => {
  const data = loadLicenseAdvisorData();

  it("should render Back as text and use stacked full-width buttons on multi-select steps", () => {
    render(<AdvisorFlow data={data} />);

    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("option", { name: /Commercial \/ business/i }));
    fireEvent.click(screen.getByRole("option", { name: /Fresh start/i }));

    const back = screen.getByRole("button", { name: "Back" });
    expectTextButton(back);

    fireEvent.click(screen.getByRole("option", { name: /Under 300 and staying there/i }));
    fireEvent.click(screen.getByRole("option", { name: /security defaults are enough/i }));
    fireEvent.click(screen.getByRole("option", { name: /Browser \/ mobile is enough/i }));

    const continueButton = screen.getByRole("button", { name: "Continue" });
    const skip = screen.getByRole("button", { name: "Skip" });

    expectPrimaryButton(continueButton);
    expectSecondaryButton(skip);
  });
});

describe("AdvisorFlow header start over", () => {
  const data = loadLicenseAdvisorData();

  function advanceToScaleQuestion() {
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("option", { name: /Commercial \/ business/i }));
    fireEvent.click(screen.getByRole("option", { name: /Fresh start/i }));
  }

  function headerStartOverButton() {
    const header = screen.getByRole("navigation", { name: /license advisor progress/i });
    return within(header).getByRole("button", { name: "Start over" });
  }

  it("should show Start over as a text link in the header row with answer pills", () => {
    render(<AdvisorFlow data={data} />);
    advanceToScaleQuestion();

    expect(screen.getByText("Segment:")).toBeInTheDocument();
    expect(screen.getByText("Entry:")).toBeInTheDocument();
    expectTextButton(headerStartOverButton());
  });

  it("should require confirmation before clearing flow state", () => {
    render(<AdvisorFlow data={data} />);
    advanceToScaleQuestion();

    fireEvent.click(headerStartOverButton());

    expect(screen.getByRole("dialog", { name: "Start over?" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Will this cover more than 300 people, now or in your planning horizon?",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Segment:")).toBeInTheDocument();

    const confirm = within(screen.getByRole("dialog")).getByRole("button", {
      name: "Start over",
    });
    expectPrimaryButton(confirm);
    expectSecondaryButton(screen.getByRole("button", { name: "Cancel" }));

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Segment:")).toBeInTheDocument();
  });

  it("should reset to the license advisor start page when start over is confirmed", () => {
    render(<AdvisorFlow data={data} />);
    advanceToScaleQuestion();

    fireEvent.click(headerStartOverButton());
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Start over" }));

    expect(
      screen.getByRole("heading", { name: "The right license. Every time." }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: /license advisor progress/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Segment:")).not.toBeInTheDocument();
  });

  it("should dismiss the dialog with Escape without resetting", () => {
    render(<AdvisorFlow data={data} />);
    advanceToScaleQuestion();

    fireEvent.click(headerStartOverButton());
    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Segment:")).toBeInTheDocument();
  });
});

describe("AdvisorFlow segment question", () => {
  const data = loadLicenseAdvisorData();

  it("should not show portal help on the organization type question", () => {
    render(<AdvisorFlow data={data} />);

    fireEvent.click(screen.getByRole("button", { name: "Start" }));

    expect(
      screen.getByRole("heading", {
        name: "What kind of organization is this license for?",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText("How do I find this?")).not.toBeInTheDocument();
  });

  it("should show soon chips on Government, Education, and Non-profit", () => {
    render(<AdvisorFlow data={data} />);

    fireEvent.click(screen.getByRole("button", { name: "Start" }));

    for (const name of [/Government/i, /Education/i, /Non-profit/i]) {
      const option = screen.getByRole("option", { name });
      expect(within(option).getByText("soon")).toBeInTheDocument();
      expect(option).toHaveAttribute("aria-disabled", "true");
    }
  });
});

describe("AdvisorFlow multi-select navigation", () => {
  const data = loadLicenseAdvisorData();

  function advanceToCurrentLicenses() {
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("option", { name: /Commercial \/ business/i }));
    fireEvent.click(screen.getByRole("option", { name: /We already have licensing/i }));
  }

  it("should keep multi-select choices after backing out of the next step", () => {
    render(<AdvisorFlow data={data} />);
    advanceToCurrentLicenses();

    const premium = screen.getByRole("checkbox", { name: /Business Premium/i });
    fireEvent.click(premium);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      screen.getByRole("heading", {
        name: "What's the main thing you're trying to do?",
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByRole("checkbox", { name: /Business Premium/i })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(
      screen.getByRole("heading", {
        name: "What's the main thing you're trying to do?",
      }),
    ).toBeInTheDocument();
  });
});

describe("AdvisorFlow entry path switching", () => {
  const data = loadLicenseAdvisorData();

  it("should not apply net-new answers after switching to the transition path", () => {
    render(<AdvisorFlow data={data} />);

    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("option", { name: /Commercial \/ business/i }));
    fireEvent.click(screen.getByRole("option", { name: /Fresh start/i }));
    fireEvent.click(screen.getByRole("option", { name: /Yes, more than 300/i }));

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("option", { name: /We already have licensing/i }));

    fireEvent.click(screen.getByRole("checkbox", { name: /Business Basic/i }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(screen.getByRole("option", { name: /Gain capabilities/i }));
    fireEvent.click(screen.getByRole("option", { name: /Installed desktop Office apps/i }));

    expect(
      screen.getByRole("heading", { name: "Business Standard" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /Microsoft 365 E5/i })).not.toBeInTheDocument();
  });
});
