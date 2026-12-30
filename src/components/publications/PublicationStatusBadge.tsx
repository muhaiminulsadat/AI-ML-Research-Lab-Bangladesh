import { Badge } from "@/components/ui/badge";
import { STATUS_OPTIONS, type PublicationStatus } from "@/lib/research";
import { cn } from "@/lib/utils";

export default function PublicationStatusBadge({ status }: { status: PublicationStatus }) {
  const isPublished = status === "published";
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5", isPublished ? "border-success/30 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning")}
    >
      <span className={cn("size-1.5 rounded-full", isPublished ? "bg-success" : "animate-pulse bg-warning")} />
      {STATUS_OPTIONS.find((option) => option.value === status)?.label}
    </Badge>
  );
}
