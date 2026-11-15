import { cacheLife, cacheTag } from "next/cache";
import { hashString } from "./paperCover";

export type CoverPhoto = {
  id: string;
  url: string;
  color: string | null;
  alt: string;
  author: string;
  authorUrl: string;
  photoUrl: string;
};

type UnsplashPhoto = {
  id: string;
  color?: string | null;
  alt_description?: string | null;
  urls: { raw: string };
  links: { html: string };
  user: { name: string; links: { html: string } };
};

const API_URL = "https://api.unsplash.com/search/photos";
const COVER_QUERY = process.env.UNSPLASH_COVER_QUERY || "misty mountain landscape";
const POOL_PAGES = [1, 2, 3];
const REFERRAL = "utm_source=ai_ml_lab&utm_medium=referral";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isUnsplashPhoto(value: unknown): value is UnsplashPhoto {
  if (!isRecord(value) || typeof value.id !== "string") return false;
  const { urls, links, user } = value;
  return (
    isRecord(urls) && typeof urls.raw === "string" &&
    isRecord(links) && typeof links.html === "string" &&
    isRecord(user) && typeof user.name === "string" &&
    isRecord(user.links) && typeof user.links.html === "string"
  );
}

function withReferral(url: string): string {
  return `${url}${url.includes("?") ? "&" : "?"}${REFERRAL}`;
}

export function toCoverPhoto(photo: UnsplashPhoto): CoverPhoto {
  return {
    id: photo.id,
    url: `${photo.urls.raw}&w=1600&h=560&fit=crop&crop=entropy&q=80&auto=format`,
    color: photo.color ?? null,
    alt: photo.alt_description ?? "",
    author: photo.user.name,
    authorUrl: withReferral(photo.user.links.html),
    photoUrl: withReferral(photo.links.html),
  };
}

export function pickCoverPhoto(pool: CoverPhoto[], seed: string): CoverPhoto | null {
  return pool.length ? pool[hashString(seed) % pool.length] : null;
}

async function fetchPage(page: number, key: string): Promise<CoverPhoto[]> {
  const params = new URLSearchParams({
    query: COVER_QUERY,
    orientation: "landscape",
    content_filter: "high",
    per_page: "30",
    page: String(page),
  });
  const response = await fetch(`${API_URL}?${params}`, {
    headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
  });
  if (!response.ok) throw new Error(`Unsplash responded ${response.status}`);
  const body: unknown = await response.json();
  const results = isRecord(body) && Array.isArray(body.results) ? body.results : [];
  return results.filter(isUnsplashPhoto).map(toCoverPhoto);
}

async function getCoverPool(): Promise<CoverPhoto[]> {
  "use cache";
  cacheLife("days");
  cacheTag("unsplash-covers");
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return [];
  const settled = await Promise.allSettled(POOL_PAGES.map((page) => fetchPage(page, key)));
  const pages = settled.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
  if (!pages.length) {
    const failure = settled.find((result) => result.status === "rejected");
    throw failure?.reason ?? new Error("Unsplash returned no pages");
  }
  const unique = new Map(pages.flat().map((photo) => [photo.id, photo]));
  return [...unique.values()];
}

export async function getCoverPhoto(seed: string): Promise<CoverPhoto | null> {
  try {
    return pickCoverPhoto(await getCoverPool(), seed);
  } catch (error) {
    console.error("Unsplash cover fetch failed:", error);
    return null;
  }
}
