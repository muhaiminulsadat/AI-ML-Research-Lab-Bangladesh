import { useEffect, useState, type RefObject } from "react";
import { buildThreadPath, type Point, type ThreadPerson } from "@/lib/authorThreads";

export interface ThreadLine {
  key: string;
  paperId: string;
  name: string;
  path: string;
}

interface ThreadLayout {
  width: number;
  height: number;
  startX: number;
  endX: number;
  lines: ThreadLine[];
}

const emptyLayout: ThreadLayout = { width: 0, height: 0, startX: 0, endX: 0, lines: [] };

export function useThreadLines(containerRef: RefObject<HTMLElement | null>, people: ThreadPerson[]) {
  const [layout, setLayout] = useState(emptyLayout);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const box = container.getBoundingClientRect();
      const collect = (attribute: "threadPaper" | "threadPerson", selector: string) => {
        const points = new Map<string, Point>();
        container.querySelectorAll<HTMLElement>(selector).forEach((node) => {
          if (node.getClientRects().length === 0) return;
          const rect = node.getBoundingClientRect();
          points.set(node.dataset[attribute] ?? "", {
            x: Math.round(rect.left - box.left + rect.width / 2),
            y: Math.round(rect.top - box.top + rect.height / 2),
          });
        });
        return points;
      };
      const papers = collect("threadPaper", "[data-thread-paper]");
      const names = collect("threadPerson", "[data-thread-person]");

      const lines = people.flatMap((person) =>
        person.paperIds.flatMap((paperId) => {
          const from = papers.get(paperId);
          const to = names.get(person.name);
          if (!from || !to) return [];
          return [{ key: `${paperId}-${person.name}`, paperId, name: person.name, path: buildThreadPath(from, to) }];
        }),
      );
      setLayout({
        width: box.width,
        height: box.height,
        startX: [...papers.values()][0]?.x ?? 0,
        endX: [...names.values()][0]?.x ?? 0,
        lines,
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, people]);

  return layout;
}
