import { beforeEach, describe, expect, it } from "vitest";
import { useProfileDialogs } from "./profileDialogs.store";

describe("profileDialogs store", () => {
  beforeEach(() => useProfileDialogs.setState({ active: null }));

  it("starts with no dialog open", () => {
    expect(useProfileDialogs.getState().active).toBeNull();
  });

  it("opens a dialog and switches between them", () => {
    useProfileDialogs.getState().open("edit");
    expect(useProfileDialogs.getState().active).toBe("edit");
    useProfileDialogs.getState().open("password");
    expect(useProfileDialogs.getState().active).toBe("password");
  });

  it("closes the active dialog and is safe to close twice", () => {
    useProfileDialogs.getState().open("edit");
    useProfileDialogs.getState().close();
    useProfileDialogs.getState().close();
    expect(useProfileDialogs.getState().active).toBeNull();
  });
});
