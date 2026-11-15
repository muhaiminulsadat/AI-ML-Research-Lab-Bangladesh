import { describe, expect, it } from "vitest";
import { getSafeRedirect } from "./safeRedirect";

describe("getSafeRedirect", () => {
  it("allows same-site paths", () => {
    expect(getSafeRedirect("/join")).toBe("/join");
    expect(getSafeRedirect("/courses/abc?tab=1")).toBe("/courses/abc?tab=1");
  });

  it("falls back for empty values", () => {
    expect(getSafeRedirect(null)).toBe("/dashboard");
    expect(getSafeRedirect(undefined)).toBe("/dashboard");
    expect(getSafeRedirect("")).toBe("/dashboard");
  });

  it("blocks external and protocol-relative urls", () => {
    expect(getSafeRedirect("https://evil.com")).toBe("/dashboard");
    expect(getSafeRedirect("//evil.com")).toBe("/dashboard");
    expect(getSafeRedirect("/\\evil.com")).toBe("/dashboard");
    expect(getSafeRedirect("javascript:alert(1)")).toBe("/dashboard");
  });

  it("uses a custom fallback", () => expect(getSafeRedirect("//x", "/")).toBe("/"));
});
