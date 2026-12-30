import { describe, expect, it } from "vitest";
import { buildCitation, filterPublications, getInitials, getMissingDetails, getResearchStats, getTopics, getVenueCode, groupByYear, UNDATED, type Publication } from "./research";

const make = (over: Partial<Publication>): Publication => ({
  _id: "1",
  title: "Offline IoT Health Monitor",
  authors: ["Rahman", "Dhar"],
  status: "published",
  venue: "ICCIT",
  date: "2026-06-01",
  tags: ["IoT"],
  ...over,
});

const pubs = [
  make({ _id: "a" }),
  make({ _id: "b", title: "Bangla LLM", authors: ["Sadat", "Rahman"], status: "ongoing", venue: "", date: "2025-03-01", tags: ["NLP", "IoT"] }),
  make({ _id: "c", title: "Draft", date: null, tags: [] }),
];

describe("filterPublications", () => {
  it("matches search across title, author, venue and tag", () => {
    expect(filterPublications(pubs, { search: "bangla", status: "all", topic: null }).map((p) => p._id)).toEqual(["b"]);
    expect(filterPublications(pubs, { search: "sadat", status: "all", topic: null })).toHaveLength(1);
    expect(filterPublications(pubs, { search: "iccit", status: "all", topic: null })).toHaveLength(2);
  });

  it("combines status and topic", () => {
    expect(filterPublications(pubs, { search: "", status: "ongoing", topic: "IoT" }).map((p) => p._id)).toEqual(["b"]);
    expect(filterPublications(pubs, { search: "", status: "published", topic: "NLP" })).toEqual([]);
  });

  it("returns everything for empty filters and handles an empty list", () => {
    expect(filterPublications(pubs, { search: "  ", status: "all", topic: null })).toHaveLength(3);
    expect(filterPublications([], { search: "x", status: "all", topic: null })).toEqual([]);
  });
});

describe("groupByYear", () => {
  it("orders years newest first with undated last", () => {
    expect(groupByYear(pubs).map((g) => g.year)).toEqual(["2026", "2025", UNDATED]);
  });

  it("treats invalid dates as undated", () => {
    expect(groupByYear([make({ date: "not-a-date" })])[0].year).toBe(UNDATED);
  });
});

describe("getTopics", () => {
  it("counts tags and sorts by frequency then name", () => {
    expect(getTopics(pubs)).toEqual([
      { tag: "IoT", count: 2 },
      { tag: "NLP", count: 1 },
    ]);
  });
});

describe("getResearchStats", () => {
  it("counts statuses, unique authors and venues", () => {
    expect(getResearchStats(pubs)).toEqual({ total: 3, published: 2, ongoing: 1, authors: 3, venues: 1 });
  });

  it("returns zeros for no publications", () => {
    expect(getResearchStats([])).toEqual({ total: 0, published: 0, ongoing: 0, authors: 0, venues: 0 });
  });
});

describe("buildCitation", () => {
  it("formats authors, title, venue and year", () => {
    expect(buildCitation(pubs[0])).toBe('Rahman, Dhar. "Offline IoT Health Monitor." ICCIT, 2026.');
  });

  it("omits a missing venue and marks undated work", () => {
    expect(buildCitation(make({ venue: undefined, date: null }))).toBe('Rahman, Dhar. "Offline IoT Health Monitor." n.d.');
  });
});

describe("getVenueCode", () => {
  it("reads a trailing bracketed acronym", () => expect(getVenueCode("2026 5th Conference on Big Data and IoT (ICCBI)")).toBe("ICCBI"));
  it("returns null without brackets or venue", () => {
    expect(getVenueCode("NeurIPS")).toBeNull();
    expect(getVenueCode(undefined)).toBeNull();
    expect(getVenueCode("Conf ()")).toBeNull();
  });
});

describe("getInitials", () => {
  it("uses the last two name parts and skips honorific dots", () => expect(getInitials("Md. Mostafizur Rahman")).toBe("MR"));
  it("handles single names and empty input", () => {
    expect(getInitials("Apurbo")).toBe("A");
    expect(getInitials("  ")).toBe("");
  });
});

describe("getMissingDetails", () => {
  it("lists empty, blank and absent details", () => {
    const pub = make({ paperUrl: undefined, abstract: "  ", venue: "", tags: [] });
    expect(getMissingDetails(pub).map((d) => d.field)).toEqual(["paperUrl", "abstract", "venue", "tags"]);
  });
  it("returns nothing for a complete paper without code", () => {
    expect(getMissingDetails(make({ paperUrl: "https://x.pdf", abstract: "Text" }))).toEqual([]);
  });
});
