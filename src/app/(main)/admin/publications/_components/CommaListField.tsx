"use client";

import { X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatCommaList, parseCommaList } from "@/lib/commaList";
import { cn } from "@/lib/utils";

type CommaListFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  chipClassName?: string;
};

export default function CommaListField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  invalid = false,
  disabled = false,
  chipClassName,
}: CommaListFieldProps) {
  const items = parseCommaList(value);

  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}{" "}
        <span className="text-muted-foreground text-xs font-normal">(Comma-separated)</span>
      </Label>
      <Textarea
        id={id}
        rows={1}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, ", "))}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className="min-h-11 resize-none py-2.5 text-base sm:min-h-9 sm:py-2 sm:text-sm"
      />
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {items.map((item) => (
            <span
              key={item}
              className={cn(
                "inline-flex items-center gap-1 max-w-full text-xs font-medium py-0.5 pl-2 pr-0.5 rounded-md border",
                chipClassName,
              )}
            >
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(formatCommaList(items.filter((v) => v !== item)))}
                disabled={disabled}
                className="grid size-7 place-items-center rounded transition-colors hover:text-foreground cursor-pointer sm:size-5"
              >
                <X aria-hidden className="size-3.5 sm:size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
