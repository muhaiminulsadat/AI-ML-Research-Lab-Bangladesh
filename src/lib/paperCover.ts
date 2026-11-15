export interface CoverNode {
  x: number;
  y: number;
  r: number;
}

export interface CoverGraph {
  nodes: CoverNode[];
  edges: [number, number][];
  hub: number;
}

export const COVER_WIDTH = 120;
export const COVER_HEIGHT = 160;

export function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed: number) {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildCoverGraph(seedText: string, count = 11): CoverGraph {
  const random = createRandom(hashString(seedText));
  const pad = 14;
  const nodes: CoverNode[] = Array.from({ length: Math.max(2, count) }, () => ({
    x: pad + random() * (COVER_WIDTH - pad * 2),
    y: pad + random() * (COVER_HEIGHT - pad * 2 - 34),
    r: 1.6 + random() * 2.2,
  }));

  const distance = (a: CoverNode, b: CoverNode) => Math.hypot(a.x - b.x, a.y - b.y);
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((node, i) => {
    nodes
      .map((other, j) => ({ j, d: distance(node, other) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push(i < j ? [i, j] : [j, i]);
        }
      });
  });

  const degree = nodes.map((_, i) => edges.filter(([a, b]) => a === i || b === i).length);
  const hub = degree.indexOf(Math.max(...degree));
  return { nodes, edges, hub };
}
