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
      <TableCell className="py-4 pl-4 sm:pl-6 max-w-[200px] sm:max-w-none">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 size-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <ImageIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors pr-2">
              {activity.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate pr-2">
              {activity.slug}
            </p>
          </div>
        </div>
      </TableCell>

      <TableCell className="py-4 hidden md:table-cell">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground whitespace-nowrap">
          <CalendarDays className="size-3.5 shrink-0 text-primary/60" />
          <span>
            {activity.start_date
              ? format(new Date(activity.start_date), "MMM d, yyyy")
              : "TBD"}
          </span>
        </div>
      </TableCell>

      <TableCell className="py-4 hidden sm:table-cell">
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

      <TableCell className="py-4 pr-4 sm:pr-6">
        <div className="flex items-center justify-end gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 sm:w-auto p-0 sm:px-3 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href={`/activity/${activity.slug}`} target="_blank">
              <Eye className="size-3.5" />
              <span className="hidden xl:inline">Preview</span>
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 sm:w-auto p-0 sm:px-3 gap-1.5 text-xs border-border/60 hover:border-primary/40 hover:text-primary transition-all"
            asChild
          >
            <Link href={`/admin/activities/${activity._id}/edit`}>
              <Edit2 className="size-3.5" />
              <span className="hidden sm:inline">Edit Gallery</span>
            </Link>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
