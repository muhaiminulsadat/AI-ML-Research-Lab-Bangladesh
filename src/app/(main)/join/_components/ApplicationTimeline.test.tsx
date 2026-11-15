// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ApplicationTimeline from "./ApplicationTimeline";

describe("ApplicationTimeline", () => {
  it("lists stages without the rejected status and marks pending as current by default", () => {
    render(<ApplicationTimeline />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(screen.queryByText("Rejected")).not.toBeInTheDocument();
    expect(items[0]).toHaveAttribute("aria-current", "step");
  });

  it("marks the given status as current", () => {
    render(<ApplicationTimeline current="shortlisted" />);
    expect(screen.getByText("Shortlisted").closest("li")).toHaveAttribute("aria-current", "step");
  });

  it("falls back to the first stage for an unknown status", () => {
    render(<ApplicationTimeline current="unknown" />);
    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");
  });
});
