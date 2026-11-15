// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ApplicationTicket, { toCode } from "./ApplicationTicket";

const props = {
  referenceId: "6af987ce",
  name: "Sadat",
  origin: "East West University (EWU)",
  destination: "Research Division",
  fields: [{ label: "Degree", value: "PhD" }],
};

describe("toCode", () => {
  it("prefers the bracketed abbreviation", () => expect(toCode("East West University (EWU)")).toBe("EWU"));
  it("builds initials and skips filler words and symbols", () => expect(toCode("ICT & Engineering")).toBe("IE"));
  it("caps at four letters", () => expect(toCode("Bangladesh University of Engineering and Technology")).toBe("BUET"));
  it("returns empty for empty input", () => expect(toCode("")).toBe(""));
});

describe("ApplicationTicket", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders route, applicant, fields and reference", () => {
    render(<ApplicationTicket {...props} onCopy={vi.fn()} />);
    expect(screen.getByText("EWU")).toBeInTheDocument();
    expect(screen.getByText("RD")).toBeInTheDocument();
    expect(screen.getByText("Sadat")).toBeInTheDocument();
    expect(screen.getByText("PhD")).toBeInTheDocument();
    expect(screen.getByText("6af987ce")).toBeInTheDocument();
    expect(screen.getByText("No. F987CE")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("calls onCopy when copy is pressed", async () => {
    const onCopy = vi.fn();
    render(<ApplicationTicket {...props} onCopy={onCopy} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy reference ID" }));
    expect(onCopy).toHaveBeenCalledOnce();
  });

  it("hides the stub without a reference", () => {
    render(<ApplicationTicket {...props} referenceId={null} onCopy={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Copy reference ID" })).not.toBeInTheDocument();
  });
});
