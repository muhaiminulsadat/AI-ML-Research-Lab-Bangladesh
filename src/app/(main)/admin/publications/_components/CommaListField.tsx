"use client";

import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCommaList, parseCommaList } from "@/lib/commaList";
import { cn } from "@/lib/utils";

type CommaListFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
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
      <Input
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        disabled={disabled}
      />
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {items.map((item) => (
            <span
              key={item}
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md border",
                chipClassName,
              )}
            >
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(formatCommaList(items.filter((v) => v !== item)))}
                disabled={disabled}
                className="hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
