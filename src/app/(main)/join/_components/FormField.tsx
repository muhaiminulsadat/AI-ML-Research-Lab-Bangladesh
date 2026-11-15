import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function fieldAria(id: string, error?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

export default function FormField({
  id,
  label,
  required,
  optional,
  error,
  meta,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id} className="gap-1 text-[13px] text-foreground/90">
          {label}
          {required && (
            <span aria-hidden className="text-primary">
              *
            </span>
          )}
          {optional && (
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              Optional
            </span>
          )}
        </Label>
        {meta}
      </div>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
