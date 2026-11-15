// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useProfileDialogs } from "@/stores/profileDialogs.store";
import ProfileActions from "./ProfileActions";

describe("ProfileActions", () => {
  beforeEach(() => useProfileDialogs.setState({ active: null }));

  it("renders both actions without opening anything", () => {
    render(<ProfileActions />);
    expect(screen.getByRole("button", { name: "Password" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Profile" })).toBeInTheDocument();
    expect(useProfileDialogs.getState().active).toBeNull();
  });

  it("opens the edit dialog", async () => {
    render(<ProfileActions />);
    await userEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
    expect(useProfileDialogs.getState().active).toBe("edit");
  });

  it("opens the password dialog", async () => {
    render(<ProfileActions />);
    await userEvent.click(screen.getByRole("button", { name: "Password" }));
    expect(useProfileDialogs.getState().active).toBe("password");
  });
});
