import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  title: string;
  className?: string;
  children: ReactNode;
}

export default function FormSection({
  title,
  className,
  children,
}: FormSectionProps) {
  return (
    <fieldset className="space-y-5 border-t border-border pt-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-5 w-full text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {title}
      </legend>
      <div className={cn("clear-both space-y-5", className)}>{children}</div>
    </fieldset>
  );
}
