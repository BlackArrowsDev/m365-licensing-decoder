import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AddOnInfoTrigger } from "@/components/migration/AddOnInfoTrigger";

describe("AddOnInfoTrigger", () => {
  it("should open on focus", () => {
    render(
      <AddOnInfoTrigger label="About Security add-on">
        Security details
      </AddOnInfoTrigger>,
    );

    const trigger = screen.getByRole("button", { name: "About Security add-on" });
    expect(trigger).toHaveClass("h-5", "w-5", "rounded-[4px]");
    expect(trigger).not.toHaveClass("rounded-full");

    fireEvent.focus(trigger);

    expect(screen.getByRole("tooltip")).toHaveTextContent("Security details");
  });

  it("should toggle on touch", () => {
    render(
      <AddOnInfoTrigger label="About Security add-on">
        Security details
      </AddOnInfoTrigger>,
    );
    const trigger = screen.getByRole("button", { name: "About Security add-on" });

    fireEvent.pointerDown(trigger, { pointerType: "touch" });
    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    fireEvent.pointerDown(trigger, { pointerType: "touch" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
