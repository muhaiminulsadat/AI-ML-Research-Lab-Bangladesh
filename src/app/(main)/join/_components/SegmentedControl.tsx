import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { FieldError, FieldLabel } from "./FormField";

interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  id: string;
  label: string;
  optional?: boolean;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
  className?: string;
}

export default function SegmentedControl<T extends string>({
  id,
  label,
  optional,
  options,
  value,
  onChange,
  error,
  className,
}: SegmentedControlProps<T>) {
  const labelId = `${id}-label`;

  const handleChange = (next: string) => {
    const match = options.find((opt) => opt.value === next);
    if (match) onChange(match.value);
  };

  return (
    <div className="space-y-2">
      <FieldLabel id={labelId} optional={optional}>
        {label}
      </FieldLabel>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={value}
        onValueChange={handleChange}
        className={cn("grid gap-1 rounded-lg border border-border bg-background p-1", className)}
      >
        {options.map((opt) => (
          <RadioGroupPrimitive.Item
            key={opt.value}
            id={`${id}-${opt.value}`}
            value={opt.value}
            className="h-8 cursor-pointer truncate rounded-md px-2.5 text-[13px] font-medium text-muted-foreground outline-none transition-[background-color,color,box-shadow,transform] duration-150 ease-out hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] data-[state=checked]:bg-secondary data-[state=checked]:text-foreground data-[state=checked]:shadow-[0_1px_2px_rgb(0_0_0/0.4),inset_0_0_0_1px_oklch(1_0_0/0.08)]"
          >
            {opt.label}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
      <FieldError message={error} />
    </div>
  );
}
