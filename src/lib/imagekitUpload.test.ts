import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { upload, type UploadResponse } from "@imagekit/next";
import { uploadToImageKit } from "./imagekitUpload";

vi.mock("@imagekit/next", () => ({ upload: vi.fn() }));

const uploaded = (url: string): UploadResponse => ({
  url,
  $ResponseMetadata: { statusCode: 200, requestId: "r", headers: {} },
});
const file = new File(["x"], "me.png", { type: "image/png" });
const json = (body: unknown, ok = true) => ({
  ok,
  headers: new Headers({ "content-type": "application/json" }),
  json: async () => body,
  text: async () => JSON.stringify(body),
});

describe("uploadToImageKit", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("authenticates, uploads with options, reports progress and cache-busts the url", async () => {
    fetchMock.mockResolvedValue(json({ token: "t", signature: "s", expire: 9 }));
    vi.mocked(upload).mockImplementation(async (options) => {
      options.onProgress?.({ loaded: 50, total: 100 } as ProgressEvent);
      return uploaded("https://ik.io/me.png");
    });
    const onProgress = vi.fn();
    const result = await uploadToImageKit({ file, folder: "profiles", fileName: "profile-1", useUniqueFileName: false, onProgress });
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({ file, fileName: "profile-1", folder: "profiles", useUniqueFileName: false, token: "t", signature: "s", expire: 9 }),
    );
    expect(onProgress).toHaveBeenCalledWith(50);
    expect(result.url).toMatch(/^https:\/\/ik\.io\/me\.png\?t=\d+$/);
  });

  it("defaults the file name to the file's own name", async () => {
    fetchMock.mockResolvedValue(json({ token: "t", signature: "s", expire: 9 }));
    vi.mocked(upload).mockResolvedValue(uploaded("u"));
    await uploadToImageKit({ file });
    expect(upload).toHaveBeenCalledWith(expect.objectContaining({ fileName: "me.png", folder: "/", useUniqueFileName: true }));
  });

  it("rejects a non-JSON auth response", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue({ ok: true, headers: new Headers({ "content-type": "text/html" }), text: async () => "<html>" });
    await expect(uploadToImageKit({ file })).rejects.toThrow("Invalid response from auth endpoint");
    expect(upload).not.toHaveBeenCalled();
  });

  it("rejects failed or incomplete auth with the server message", async () => {
    fetchMock.mockResolvedValueOnce(json({ message: "Unauthorized" }, false));
    await expect(uploadToImageKit({ file })).rejects.toThrow("Unauthorized");
    fetchMock.mockResolvedValueOnce(json({ token: "t" }));
    await expect(uploadToImageKit({ file })).rejects.toThrow("Failed to authenticate");
  });
});
