import { describe, it, expect } from "vitest";
import { buildTrustedOrigins, toOrigins } from "./trusted-origins";

describe("toOrigins", () => {
  it("adds the www twin for an apex domain", () => {
    expect(toOrigins("https://mlai-research-bd.org")).toEqual([
      "https://mlai-research-bd.org",
      "https://www.mlai-research-bd.org",
    ]);
  });

  it("adds the apex twin for a www domain", () => {
    expect(toOrigins("https://www.mlai-research-bd.org")).toEqual([
      "https://www.mlai-research-bd.org",
      "https://mlai-research-bd.org",
    ]);
  });

  it("strips trailing slashes, paths, whitespace and quotes", () => {
    expect(toOrigins(' "https://www.example.org/some/path/" ')).toEqual([
      "https://www.example.org",
      "https://example.org",
    ]);
  });

  it("keeps localhost and IP origins without a twin", () => {
    expect(toOrigins("http://localhost:3000")).toEqual(["http://localhost:3000"]);
    expect(toOrigins("http://127.0.0.1:3000")).toEqual(["http://127.0.0.1:3000"]);
  });

  it("does not add a www twin to other subdomains", () => {
    expect(toOrigins("https://app.vercel.app")).toEqual(["https://app.vercel.app"]);
  });

  it("passes wildcard patterns through unchanged", () => {
    expect(toOrigins("https://*.vercel.app")).toEqual(["https://*.vercel.app"]);
  });

  it("returns nothing for empty or invalid values", () => {
    expect(toOrigins(undefined)).toEqual([]);
    expect(toOrigins("   ")).toEqual([]);
    expect(toOrigins("not a url")).toEqual([]);
  });
});

describe("buildTrustedOrigins", () => {
  it("trusts both www and apex in production from a single base URL", () => {
    const origins = buildTrustedOrigins({
      NODE_ENV: "production",
      NEXT_PUBLIC_BASE_URL: "https://mlai-research-bd.org/",
    });

    expect(origins).toEqual(["https://mlai-research-bd.org", "https://www.mlai-research-bd.org"]);
  });

  it("merges comma-separated extra origins and removes duplicates", () => {
    const origins = buildTrustedOrigins({
      NODE_ENV: "production",
      NEXT_PUBLIC_BASE_URL: "https://www.example.org",
      BETTER_AUTH_URL: "https://example.org",
      BETTER_AUTH_TRUSTED_ORIGINS: "https://app.vercel.app, https://example.org",
    });

    expect(origins).toEqual([
      "https://www.example.org",
      "https://example.org",
      "https://app.vercel.app",
    ]);
  });

  it("includes dev origins outside production only", () => {
    expect(buildTrustedOrigins({ NODE_ENV: "development" })).toContain("http://localhost:3000");
    expect(buildTrustedOrigins({ NODE_ENV: "production" })).toEqual([]);
  });
});
