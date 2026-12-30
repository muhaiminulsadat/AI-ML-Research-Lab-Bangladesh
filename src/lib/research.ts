export type PublicationStatus = "published" | "ongoing";
export type StatusFilter = "all" | PublicationStatus;

export interface Publication {
  _id: string;
  title: string;
  authors: string[];
  status: PublicationStatus;
  venue?: string;
  date?: string | Date | null;
  abstract?: string;
  paperUrl?: string;
  codeUrl?: string;
  tags: string[];
}

export interface PublicationFilters {
  search: string;
  status: StatusFilter;
  topic: string | null;
}

export const UNDATED = "Undated";

export const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "ongoing", label: "In progress" },
];

export type PublicationDetail = "paperUrl" | "abstract" | "venue" | "tags";

const DETAIL_LABELS: Record<PublicationDetail, string> = {
  paperUrl: "Paper link",
  abstract: "Abstract",
  venue: "Venue",
  tags: "Tags",
};

export function getMissingDetails(pub: Publication) {
  return (Object.keys(DETAIL_LABELS) as PublicationDetail[])
    .filter((field) => {
      const value = pub[field];
      return Array.isArray(value) ? value.length === 0 : !value?.trim();
    })
    .map((field) => ({ field, label: DETAIL_LABELS[field] }));
}

export function filterPublications(publications: Publication[], { search, status, topic }: PublicationFilters) {
  const query = search.trim().toLowerCase();
  return publications.filter((pub) => {
    const matchesSearch =
      !query ||
      pub.title.toLowerCase().includes(query) ||
      pub.authors.some((a) => a.toLowerCase().includes(query)) ||
      pub.tags.some((t) => t.toLowerCase().includes(query)) ||
      Boolean(pub.venue?.toLowerCase().includes(query));
    const matchesStatus = status === "all" || pub.status === status;
    const matchesTopic = !topic || pub.tags.includes(topic);
    return matchesSearch && matchesStatus && matchesTopic;
  });
}

export function getYear(pub: Publication) {
  if (!pub.date) return UNDATED;
  const date = new Date(pub.date);
  return Number.isNaN(date.getTime()) ? UNDATED : String(date.getFullYear());
}

export function groupByYear(publications: Publication[]) {
  const groups = new Map<string, Publication[]>();
  for (const pub of publications) {
    const year = getYear(pub);
    groups.set(year, [...(groups.get(year) ?? []), pub]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === UNDATED ? 1 : b === UNDATED ? -1 : Number(b) - Number(a)))
    .map(([year, items]) => ({
      year,
      items: [...items].sort((x, y) => new Date(y.date ?? 0).getTime() - new Date(x.date ?? 0).getTime()),
    }));
}

export function getTopics(publications: Publication[]) {
  const counts = new Map<string, number>();
  for (const pub of publications) for (const tag of pub.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getResearchStats(publications: Publication[]) {
  return {
    total: publications.length,
    published: publications.filter((p) => p.status === "published").length,
    ongoing: publications.filter((p) => p.status === "ongoing").length,
    authors: new Set(publications.flatMap((p) => p.authors.map((a) => a.trim()))).size,
    venues: new Set(publications.map((p) => p.venue?.trim()).filter(Boolean)).size,
  };
}

export function buildCitation(pub: Publication) {
  const year = getYear(pub);
  const parts = [`${pub.authors.join(", ")}.`, `"${pub.title}."`];
  if (pub.venue) parts.push(`${pub.venue},`);
  parts.push(year === UNDATED ? "n.d." : `${year}.`);
  return parts.join(" ");
}

export function getVenueCode(venue?: string) {
  const code = venue?.match(/\(([^)]+)\)\s*$/)?.[1]?.trim();
  return code || null;
}

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter((part) => /^[A-Za-z]/.test(part))
    .slice(-2)
    .map((part) => part[0].toUpperCase())
    .join("");
}
