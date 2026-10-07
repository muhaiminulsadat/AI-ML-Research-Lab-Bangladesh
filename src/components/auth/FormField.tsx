import { ComponentType, ComponentProps } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FormFieldProps extends ComponentProps<typeof Input> {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
}

export default function FormField({
  id,
  label,
  icon: Icon,
  disabled,
  className,
  ...props
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        )}
        <Input
          id={id}
          disabled={disabled}
          className={cn(Icon && "pl-9", className)}
          {...props}
        />
      </div>
    </div>
  );
}
