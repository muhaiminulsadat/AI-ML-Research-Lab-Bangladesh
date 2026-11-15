import { describe, expect, it } from "vitest";
import { DIVISION_LABELS, DIVISION_VALUES, RECRUITMENT_DIVISIONS } from "./recruitment";

describe("recruitment divisions", () => {
  it("offers the five lab divisions without directors", () => {
    expect(RECRUITMENT_DIVISIONS.map((d) => d.label)).toEqual(["Administration", "Research", "ICT", "Law", "Executives"]);
    expect(DIVISION_VALUES).not.toContain("directors");
  });

  it("labels every division value", () => {
    DIVISION_VALUES.forEach((value) => expect(DIVISION_LABELS[value]).toBeTruthy());
  });
});
