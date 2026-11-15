import type { LucideIcon } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

interface ChoiceGroupProps<T extends string> {
  id: string;
  label: string;
  required?: boolean;
  options: readonly ChoiceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
  size?: "md" | "lg";
  className?: string;
}

export default function ChoiceGroup<T extends string>({
  id,
  label,
  required,
  options,
  value,
  onChange,
  error,
  size = "md",
  className,
}: ChoiceGroupProps<T>) {
  const labelId = `${id}-label`;

  const handleChange = (next: string) => {
    const match = options.find((opt) => opt.value === next);
    if (match) onChange(match.value);
  };

  return (
    <div className="space-y-2.5">
      <p id={labelId} className="text-[13px] font-medium text-foreground/90">
        {label}
        {required && (
          <span aria-hidden className="ml-1 text-primary">
            *
          </span>
        )}
      </p>
      <RadioGroup
        aria-labelledby={labelId}
        value={value}
        onValueChange={handleChange}
        className={cn("grid gap-2", className)}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <label
              key={opt.value}
              htmlFor={`${id}-${opt.value}`}
              className={cn(
                "group/choice flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-background/40 px-3.5 text-[13px] font-medium text-muted-foreground transition-[border-color,background-color,color,transform] duration-150 ease-out hover:border-foreground/25 hover:text-foreground active:scale-[0.97] has-[[aria-checked=true]]:border-primary has-[[aria-checked=true]]:bg-primary/10 has-[[aria-checked=true]]:text-foreground",
                size === "lg" ? "min-h-14 py-3" : "min-h-11 py-2",
              )}
            >
              <RadioGroupItem id={`${id}-${opt.value}`} value={opt.value} className="border-muted-foreground/50" />
              {Icon && (
                <Icon
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-colors group-has-[[aria-checked=true]]/choice:text-primary"
                />
              )}
              <span className="leading-tight">{opt.label}</span>
            </label>
          );
        })}
      </RadioGroup>
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
