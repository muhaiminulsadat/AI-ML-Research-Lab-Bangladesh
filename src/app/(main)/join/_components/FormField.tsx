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

interface FieldLabelProps {
  id?: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  children: ReactNode;
}

interface FieldErrorProps {
  id?: string;
  message?: string;
}

export function fieldAria(id: string, error?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

export function FieldLabel({ id, htmlFor, required, optional, children }: FieldLabelProps) {
  return (
    <Label id={id} htmlFor={htmlFor} className="gap-1 text-[13px] text-foreground/90">
      {children}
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
  );
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs font-medium text-destructive">
      {message}
    </p>
  );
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
        <FieldLabel htmlFor={id} required={required} optional={optional}>
          {label}
        </FieldLabel>
        {meta}
      </div>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
