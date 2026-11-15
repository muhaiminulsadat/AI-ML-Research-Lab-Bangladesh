// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ReviewApplicantCard from "./ReviewApplicantCard";

const base = { name: "Muhaiminul Islam Sadat", email: "a@b.com", institution: "BUET", department: "CE", tags: ["PhD"] };

describe("ReviewApplicantCard", () => {
  it("renders name, email, institution, department and tags", () => {
    render(<ReviewApplicantCard {...base} />);
    expect(screen.getByText(base.name)).toBeInTheDocument();
    expect(screen.getByText("a@b.com")).toBeInTheDocument();
    expect(screen.getByText("BUET")).toBeInTheDocument();
    expect(screen.getByText(/CE/)).toBeInTheDocument();
    expect(screen.getByText("PhD")).toBeInTheDocument();
  });

  it("uses the first two initials", () => {
    render(<ReviewApplicantCard {...base} />);
    expect(screen.getByText("MI")).toBeInTheDocument();
  });

  it("handles extra whitespace and no tags or department", () => {
    render(<ReviewApplicantCard {...base} name="  sadat  " department="" tags={[]} />);
    expect(screen.getByText("S")).toBeInTheDocument();
    expect(screen.queryByText(/·/)).not.toBeInTheDocument();
  });
});
