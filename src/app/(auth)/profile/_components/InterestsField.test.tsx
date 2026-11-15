// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useProfileForm } from "@/stores/profileForm.store";
import InterestsField from "./InterestsField";

const tags = () => useProfileForm.getState().values.researchInterests;

describe("InterestsField", () => {
  beforeEach(() =>
    useProfileForm.getState().init({ id: "u", name: "A", email: "a@b.c", researchInterests: ["ML"], socialLinks: {} }),
  );

  it("adds a tag with Enter and with a comma", async () => {
    render(<InterestsField />);
    const input = screen.getByLabelText("Interests");
    await userEvent.type(input, "NLP{Enter}CV,");
    expect(tags()).toEqual(["ML", "NLP", "CV"]);
    expect(input).toHaveValue("");
  });

  it("ignores blank and duplicate entries", async () => {
    render(<InterestsField />);
    await userEvent.type(screen.getByLabelText("Interests"), "   {Enter}ml{Enter}");
    expect(tags()).toEqual(["ML"]);
  });

  it("removes a tag from its button", async () => {
    render(<InterestsField />);
    await userEvent.click(screen.getByRole("button", { name: "Remove ML" }));
    expect(tags()).toEqual([]);
    expect(screen.queryByText("ML")).not.toBeInTheDocument();
  });

  it("removes the last tag with Backspace on an empty input", async () => {
    render(<InterestsField />);
    await userEvent.type(screen.getByLabelText("Interests"), "{Backspace}");
    expect(tags()).toEqual([]);
  });

  it("commits a pending draft on blur", async () => {
    render(<InterestsField />);
    await userEvent.type(screen.getByLabelText("Interests"), "RL");
    await userEvent.tab();
    expect(tags()).toEqual(["ML", "RL"]);
  });
});
