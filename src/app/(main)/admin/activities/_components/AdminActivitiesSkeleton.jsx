import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function SkeletonRow() {
  return (
    <TableRow className="border-border/40">
      <TableCell className="py-4 pl-6">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg bg-muted/60 shrink-0" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-48 bg-muted/60" />
            <Skeleton className="h-3 w-32 bg-muted/40" />
          </div>
        </div>
      </TableCell>
      <TableCell className="py-4">
        <Skeleton className="h-4 w-24 bg-muted/60" />
      </TableCell>
      <TableCell className="py-4">
        <Skeleton className="h-5 w-20 rounded-full bg-muted/60" />
      </TableCell>
      <TableCell className="py-4 pr-6">
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-8 w-20 rounded-md bg-muted/60" />
          <Skeleton className="h-8 w-28 rounded-md bg-muted/60" />
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function AdminActivitiesSkeleton() {
  return (
    <div className="rounded-xl border border-border/50 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-border/40 bg-muted/20 hover:bg-muted/20">
            <TableHead className="pl-6 h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-[420px]">
              Activity
            </TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Date
            </TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Gallery
            </TableHead>
            <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right pr-6">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(4)].map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
