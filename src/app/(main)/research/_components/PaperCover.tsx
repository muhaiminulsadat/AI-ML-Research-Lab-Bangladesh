import { useMemo } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { buildCoverGraph, COVER_HEIGHT, COVER_WIDTH } from "@/lib/paperCover";

interface PaperCoverProps {
  seed: string;
  date: Date | null;
  code: string | null;
  isPublished: boolean;
}

export default function PaperCover({ seed, date, code, isPublished }: PaperCoverProps) {
  const graph = useMemo(() => buildCoverGraph(seed), [seed]);
  const tone = isPublished ? "text-primary" : "text-warning";

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-border bg-background">
      <svg
        aria-hidden
        viewBox={`0 0 ${COVER_WIDTH} ${COVER_HEIGHT}`}
        className={cn("absolute inset-0 size-full transition-transform duration-500 ease-out group-hover:scale-[1.04]", tone)}
      >
        {graph.edges.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={graph.nodes[a].x}
            y1={graph.nodes[a].y}
            x2={graph.nodes[b].x}
            y2={graph.nodes[b].y}
            stroke="currentColor"
            strokeOpacity={a === graph.hub || b === graph.hub ? 0.55 : 0.22}
            strokeWidth={0.8}
          />
        ))}
        {graph.nodes.map((node, i) => (
          <circle
            key={i}
            cx={node.x}
            cy={node.y}
            r={i === graph.hub ? node.r + 1.6 : node.r}
            fill="currentColor"
            fillOpacity={i === graph.hub ? 1 : 0.6}
          />
        ))}
        <circle
          cx={graph.nodes[graph.hub].x}
          cy={graph.nodes[graph.hub].y}
          r={graph.nodes[graph.hub].r + 6}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.35}
          strokeWidth={0.8}
        />
      </svg>

      {code && (
        <span className="absolute left-2 top-2 rounded bg-card px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-foreground">
          {code}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 border-t border-border bg-card px-2 py-1.5 text-center">
        {date ? (
          <>
            <p className={cn("text-[10px] font-semibold uppercase leading-none tracking-wide", tone)}>{format(date, "MMM")}</p>
            <p className="text-base font-bold leading-tight tabular-nums text-foreground">{format(date, "yyyy")}</p>
          </>
        ) : (
          <p className="py-1 text-[11px] text-muted-foreground">Undated</p>
        )}
      </div>
    </div>
  );
}
