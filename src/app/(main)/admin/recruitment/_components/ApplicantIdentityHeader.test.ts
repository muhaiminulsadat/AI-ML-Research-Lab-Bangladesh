import { describe, expect, it } from "vitest";
import { toWhatsAppNumber } from "./ApplicantIdentityHeader";

describe("toWhatsAppNumber", () => {
  it("strips symbols from international numbers", () => expect(toWhatsAppNumber("+880 1998-761247")).toBe("8801998761247"));
  it("adds the Bangladesh code to local numbers", () => expect(toWhatsAppNumber("01998761247")).toBe("8801998761247"));
  it("returns empty for empty input", () => expect(toWhatsAppNumber("")).toBe(""));
});
