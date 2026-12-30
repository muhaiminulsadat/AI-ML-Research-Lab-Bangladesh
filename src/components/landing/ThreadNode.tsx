import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ThreadNodeProps extends HTMLAttributes<HTMLSpanElement> {
  variant: "paper" | "person";
  isLit: boolean;
}

export default function ThreadNode({ variant, isLit, className, ...props }: ThreadNodeProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "block shrink-0 rounded-full outline-background transition-[background-color,transform] duration-200",
        variant === "paper" ? "size-3 bg-primary outline-4" : "size-2 bg-muted-foreground outline-3",
        isLit && "scale-125 bg-primary",
        className,
      )}
      {...props}
    />
  );
}
