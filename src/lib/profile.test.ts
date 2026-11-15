import { describe, expect, it } from "vitest";
import { formatMemberSince, getInitials, summarizeEnrollments, type ProfileEnrollment } from "./profile";

const course = { _id: "c1", title: "Deep Learning" };

describe("getInitials", () => {
  it("takes the first two initials", () => expect(getInitials("sadat hossain khan")).toBe("SH"));
  it("handles extra whitespace", () => expect(getInitials("  ada   lovelace ")).toBe("AL"));
  it("returns ? for empty or missing names", () => {
    expect(getInitials("")).toBe("?");
    expect(getInitials(null)).toBe("?");
  });
});

describe("summarizeEnrollments", () => {
  it("counts enrolled, completed and averages progress", () => {
    const list: ProfileEnrollment[] = [
      { _id: "1", progress: 100, isCompleted: true, course },
      { _id: "2", progress: 25, course },
      { _id: "3", progress: 30, course },
    ];
    expect(summarizeEnrollments(list)).toEqual({ enrolled: 3, completed: 1, avgProgress: 52 });
  });
  it("clamps out-of-range progress", () => {
    const list: ProfileEnrollment[] = [
      { _id: "1", progress: 140, course },
      { _id: "2", progress: -20, course },
    ];
    expect(summarizeEnrollments(list).avgProgress).toBe(50);
  });
  it("returns zeros for empty input", () => {
    expect(summarizeEnrollments([])).toEqual({ enrolled: 0, completed: 0, avgProgress: 0 });
    expect(summarizeEnrollments()).toEqual({ enrolled: 0, completed: 0, avgProgress: 0 });
  });
});

describe("formatMemberSince", () => {
  it("formats dates and ISO strings as month and year", () => {
    expect(formatMemberSince("2025-11-03T10:00:00.000Z")).toBe("Nov 2025");
    expect(formatMemberSince(new Date("2024-01-31T23:00:00.000Z"))).toBe("Jan 2024");
  });
  it("returns null for missing or invalid values", () => {
    expect(formatMemberSince(null)).toBeNull();
    expect(formatMemberSince("not-a-date")).toBeNull();
  });
});
