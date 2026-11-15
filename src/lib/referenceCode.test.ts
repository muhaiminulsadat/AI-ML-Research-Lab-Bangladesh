import { describe, expect, it } from "vitest";
import { formatReferenceCode } from "./referenceCode";

describe("formatReferenceCode", () => {
  it("formats year and padded sequence", () => expect(formatReferenceCode(2026, 42)).toBe("RCT-26-0042"));
  it("keeps sequences longer than four digits", () => expect(formatReferenceCode(2026, 12345)).toBe("RCT-26-12345"));
  it("pads single digit years", () => expect(formatReferenceCode(2005, 1)).toBe("RCT-05-0001"));
  it("rejects zero, negative and fractional sequences", () => {
    expect(() => formatReferenceCode(2026, 0)).toThrow();
    expect(() => formatReferenceCode(2026, -1)).toThrow();
    expect(() => formatReferenceCode(2026, 1.5)).toThrow();
  });
});
