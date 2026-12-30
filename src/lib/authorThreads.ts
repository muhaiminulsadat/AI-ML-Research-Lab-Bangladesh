import type { Publication } from "@/lib/research";

export interface ThreadPerson {
  name: string;
  paperIds: string[];
}

export interface Point {
  x: number;
  y: number;
}

export function getThreadPeople(papers: Pick<Publication, "_id" | "authors">[]): ThreadPerson[] {
  const people = new Map<string, string[]>();
  for (const paper of papers) {
    for (const author of paper.authors) {
      const name = author.trim();
      if (!name) continue;
      const paperIds = people.get(name) ?? [];
      if (!paperIds.includes(paper._id)) people.set(name, [...paperIds, paper._id]);
    }
  }
  return [...people].map(([name, paperIds]) => ({ name, paperIds }));
}

export function limitPeople(people: ThreadPerson[], max: number) {
  if (people.length <= max) return { visible: people, hiddenCount: 0 };
  const kept = new Set([...people].sort((a, b) => b.paperIds.length - a.paperIds.length).slice(0, max));
  return { visible: people.filter((person) => kept.has(person)), hiddenCount: people.length - max };
}

export function buildThreadPath(from: Point, to: Point) {
  const reach = Math.round((to.x - from.x) * 0.55);
  return `M${from.x} ${from.y}C${from.x + reach} ${from.y} ${to.x - reach} ${to.y} ${to.x} ${to.y}`;
}
