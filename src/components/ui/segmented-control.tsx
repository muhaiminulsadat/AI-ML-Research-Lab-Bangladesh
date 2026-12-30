import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

export default function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
  className,
}: SegmentedControlProps<T>) {
  const handleChange = (next: string) => {
    const match = options.find((opt) => opt.value === next);
    if (match) onChange(match.value);
  };

  return (
    <RadioGroupPrimitive.Root
      aria-label={label}
      value={value}
      onValueChange={handleChange}
      disabled={disabled}
      className={cn("grid auto-cols-fr grid-flow-col gap-1 rounded-lg border border-border bg-card p-1", className)}
    >
      {options.map((opt) => (
        <RadioGroupPrimitive.Item
          key={opt.value}
          value={opt.value}
          className="flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[13px] font-medium text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-secondary data-[state=checked]:text-foreground sm:h-8"
        >
          {opt.label}
          {opt.count !== undefined && (
            <span className="text-[11px] tabular-nums text-muted-foreground">{opt.count}</span>
          )}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
