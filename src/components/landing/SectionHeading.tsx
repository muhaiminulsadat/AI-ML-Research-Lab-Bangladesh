import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: ReactNode;
  eyebrow?: string;
  description?: ReactNode;
  id?: string;
  align?: "start" | "center";
}

export default function SectionHeading({ title, eyebrow, description, id, align = "start" }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-col items-center gap-4 text-center", align === "start" && "sm:items-start sm:text-left")}>
      {eyebrow && (
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary/70">
          {"//"} {eyebrow}
        </p>
      )}
      <h2 id={id} className="text-balance text-3xl font-bold leading-none tracking-tighter text-foreground sm:text-4xl">
        {title}
      </h2>
      {description && <p className="max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>}
    </div>
  );
}
