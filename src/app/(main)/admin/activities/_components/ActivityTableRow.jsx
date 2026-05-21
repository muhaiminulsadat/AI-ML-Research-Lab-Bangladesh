import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { CalendarDays, Edit2, Eye, ImageIcon } from "lucide-react";
import Link from "next/link";

export default function ActivityTableRow({ activity }) {
  const imageCount = activity.gallery_images?.length || 0;
  const hasImages = imageCount > 0;

  return (
    <TableRow className="border-border/40 hover:bg-muted/30 transition-all duration-200 group">
      <TableCell className="py-4 pl-6">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 size-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <ImageIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {activity.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {activity.slug}
            </p>
          </div>
        </div>
      </TableCell>

      <TableCell className="py-4">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground whitespace-nowrap">
          <CalendarDays className="size-3.5 shrink-0 text-primary/60" />
          <span>
            {activity.start_date
              ? format(new Date(activity.start_date), "MMM d, yyyy")
              : "TBD"}
          </span>
        </div>
      </TableCell>

      <TableCell className="py-4">
        <Badge
          variant="outline"
          className={
            hasImages
              ? "gap-1.5 bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-medium"
              : "gap-1.5 bg-muted/50 text-muted-foreground border-border/50 font-normal"
          }
        >
          <ImageIcon className="size-3" />
          {imageCount} {imageCount === 1 ? "Image" : "Images"}
        </Badge>
      </TableCell>

      <TableCell className="py-4 pr-6">
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href={`/activity/${activity.slug}`} target="_blank">
              <Eye className="size-3.5" />
              Preview
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs border-border/60 hover:border-primary/40 hover:text-primary transition-all"
            asChild
          >
            <Link href={`/admin/activities/${activity._id}/edit`}>
              <Edit2 className="size-3.5" />
              Edit Gallery
            </Link>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
