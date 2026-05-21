import { ImageIcon } from "lucide-react";

export default function ActivityEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="size-14 rounded-2xl bg-muted/40 border border-border/50 flex items-center justify-center mb-4">
        <ImageIcon className="size-6 text-muted-foreground/50" />
      </div>
      <p className="text-sm font-medium text-foreground mb-1">
        No past activities yet
      </p>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
        Once a workshop is marked as past, it will appear here so you can manage
        its gallery images.
      </p>
    </div>
  );
}
