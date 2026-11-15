import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCoverPhoto, isUnsplashPhoto, pickCoverPhoto, toCoverPhoto, type CoverPhoto } from "./unsplash";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const raw = (id: string) => ({
  id,
  color: "#334455",
  alt_description: "misty hills",
  urls: { raw: `https://images.unsplash.com/photo-${id}?ixid=abc` },
  links: { html: `https://unsplash.com/photos/${id}` },
  user: { name: `Author ${id}`, links: { html: `https://unsplash.com/@a${id}` } },
});

const page = (ids: string[]) => ({ ok: true, status: 200, json: async () => ({ results: [...ids.map(raw), { id: "broken" }] }) });

describe("isUnsplashPhoto", () => {
  it("accepts a complete photo", () => expect(isUnsplashPhoto(raw("1"))).toBe(true));
  it("rejects partial or non-object values", () => {
    expect(isUnsplashPhoto({ id: "x", urls: {} })).toBe(false);
    expect(isUnsplashPhoto(null)).toBe(false);
    expect(isUnsplashPhoto("photo")).toBe(false);
  });
});

describe("toCoverPhoto", () => {
  it("builds a cropped url and referral credit links", () => {
    const photo = toCoverPhoto(raw("9"));
    expect(photo.url).toContain("photo-9?ixid=abc&w=1600&h=560&fit=crop");
    expect(photo.authorUrl).toBe("https://unsplash.com/@a9?utm_source=ai_ml_lab&utm_medium=referral");
    expect(photo.photoUrl).toBe("https://unsplash.com/photos/9?utm_source=ai_ml_lab&utm_medium=referral");
    expect(photo).toMatchObject({ author: "Author 9", color: "#334455", alt: "misty hills" });
  });
  it("defaults missing color and alt", () => {
    const photo = toCoverPhoto({ ...raw("2"), color: null, alt_description: null });
    expect(photo.color).toBeNull();
    expect(photo.alt).toBe("");
  });
});

describe("pickCoverPhoto", () => {
  const pool = ["a", "b", "c", "d", "e"].map((id) => toCoverPhoto(raw(id)));
  it("is stable for the same seed", () => expect(pickCoverPhoto(pool, "user-1")).toBe(pickCoverPhoto(pool, "user-1")));
  it("spreads different seeds across the pool", () => {
    const picked = new Set(["u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8"].map((s) => pickCoverPhoto(pool, s)?.id));
    expect(picked.size).toBeGreaterThan(1);
  });
  it("returns null for an empty pool", () => expect(pickCoverPhoto([] as CoverPhoto[], "x")).toBeNull());
});

describe("getCoverPhoto", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("UNSPLASH_ACCESS_KEY", "test-key");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns null without calling the API when no key is set", async () => {
    vi.stubEnv("UNSPLASH_ACCESS_KEY", "");
    expect(await getCoverPhoto("user-1")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches a deduplicated pool with the client key and picks a valid photo", async () => {
    fetchMock.mockResolvedValueOnce(page(["1", "2"])).mockResolvedValueOnce(page(["2", "3"])).mockResolvedValueOnce(page(["4"]));
    const photo = await getCoverPhoto("user-1");
    expect(["1", "2", "3", "4"]).toContain(photo?.id);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("orientation=landscape");
    expect(init.headers.Authorization).toBe("Client-ID test-key");
  });

  it("keeps working when only some pages fail", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 }).mockResolvedValueOnce(page(["7"])).mockRejectedValueOnce(new Error("net"));
    expect((await getCoverPhoto("user-1"))?.id).toBe("7");
  });

  it("returns null and logs when every page fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue({ ok: false, status: 403 });
    expect(await getCoverPhoto("user-1")).toBeNull();
    expect(error).toHaveBeenCalledWith("Unsplash cover fetch failed:", expect.any(Error));
  });
});
