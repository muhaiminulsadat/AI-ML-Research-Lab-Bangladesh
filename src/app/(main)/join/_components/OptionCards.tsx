import { Check, type LucideIcon } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { FieldError, FieldLabel } from "./FormField";

interface CardOption<T extends string> {
  value: T;
  label: string;
  icon: LucideIcon;
}

interface OptionCardsProps<T extends string> {
  id: string;
  label: string;
  options: readonly CardOption<T>[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
  className?: string;
}

export default function OptionCards<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
  error,
  className,
}: OptionCardsProps<T>) {
  const labelId = `${id}-label`;

  const handleChange = (next: string) => {
    const match = options.find((opt) => opt.value === next);
    if (match) onChange(match.value);
  };

  return (
    <div className="space-y-2">
      <FieldLabel id={labelId}>{label}</FieldLabel>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={value}
        onValueChange={handleChange}
        className={cn("grid gap-2.5", className)}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <RadioGroupPrimitive.Item
              key={opt.value}
              id={`${id}-${opt.value}`}
              value={opt.value}
              className="group/card relative flex min-h-24 cursor-pointer flex-col justify-between gap-4 rounded-lg border border-border bg-background p-4 text-left outline-none transition-[border-color,background-color,transform] duration-150 ease-out hover:border-foreground/20 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] data-[state=checked]:border-primary data-[state=checked]:bg-primary/[0.06]"
            >
              <Icon aria-hidden className="size-5 text-muted-foreground transition-colors group-data-[state=checked]/card:text-primary" />
              <span className="text-sm font-medium text-foreground">{opt.label}</span>
              <span
                aria-hidden
                className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full border border-border transition-colors group-data-[state=checked]/card:border-primary group-data-[state=checked]/card:bg-primary"
              >
                <Check className="size-3 text-primary-foreground opacity-0 transition-opacity group-data-[state=checked]/card:opacity-100" strokeWidth={3} />
              </span>
            </RadioGroupPrimitive.Item>
          );
        })}
      </RadioGroupPrimitive.Root>
      <FieldError message={error} />
    </div>
  );
}
