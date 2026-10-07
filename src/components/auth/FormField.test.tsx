// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Mail } from "lucide-react";
import FormField from "./FormField";

describe("FormField", () => {
  it("renders label and input associated by id", () => {
    render(<FormField id="email" label="Email Address" type="email" />);

    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveAttribute("id", "email");
  });

  it("renders with icon styling when icon is provided", () => {
    render(<FormField id="email" label="Email Address" icon={Mail} />);

    expect(screen.getByRole("textbox")).toHaveClass("pl-9");
  });

  it("handles disabled state", () => {
    render(<FormField id="email" label="Email Address" disabled />);

    expect(screen.getByRole("textbox")).toBeDisabled();
  });
});
