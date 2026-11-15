// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StepProgress from "./StepProgress";

describe("StepProgress", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the current step title and count", () => {
    render(<StepProgress currentStep={2} />);
    expect(screen.getByText("Track & commitment")).toBeInTheDocument();
    expect(screen.getByText("2/4")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Step 2: Track" })).toHaveAttribute("aria-current", "step");
  });

  it("lets the user jump back to a completed step", async () => {
    const onStepClick = vi.fn();
    render(<StepProgress currentStep={3} onStepClick={onStepClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Step 1: Academic" }));
    expect(onStepClick).toHaveBeenCalledWith(1);
  });

  it("disables current and upcoming steps", () => {
    render(<StepProgress currentStep={2} onStepClick={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Step 2: Track" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Step 4: Review" })).toBeDisabled();
  });

  it("locks all steps once submitted", () => {
    render(<StepProgress currentStep={4} isComplete onStepClick={vi.fn()} />);
    expect(screen.getByText("Submitted")).toBeInTheDocument();
    screen.getAllByRole("button").forEach((b) => expect(b).toBeDisabled());
  });
});
