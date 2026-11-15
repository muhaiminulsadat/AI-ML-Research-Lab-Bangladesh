import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InterestPickerProps {
  options: readonly string[];
  selected: string[];
  onToggle: (interest: string) => void;
}

export default function InterestPicker({
  options,
  selected,
  onToggle,
}: InterestPickerProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <p id="interests-label" className="text-[13px] font-medium text-foreground/90">
          Interest Areas
        </p>
        <span className="text-xs tabular-nums text-muted-foreground">
          {selected.length} selected
        </span>
      </div>
      <div role="group" aria-labelledby="interests-label" className="flex flex-wrap gap-2">
        {options.map((interest) => {
          const isOn = selected.includes(interest);
          return (
            <Button
              key={interest}
              type="button"
              variant="outline"
              aria-pressed={isOn}
              onClick={() => onToggle(interest)}
              className={cn(
                "h-9 rounded-full px-3.5 text-[13px] transition-[border-color,background-color,color,transform] duration-150 ease-out active:scale-[0.97]",
                isOn
                  ? "border-primary bg-primary/10 text-foreground hover:bg-primary/15 dark:border-primary dark:bg-primary/10 dark:hover:bg-primary/15"
                  : "text-muted-foreground",
              )}
            >
              {isOn && <Check aria-hidden className="size-3.5 text-primary" />}
              {interest}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
