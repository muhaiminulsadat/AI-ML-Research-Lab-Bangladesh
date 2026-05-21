import {Skeleton} from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminActivitiesSkeleton() {
  return (
    <div className="bg-[#090A0F] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 bg-muted/30">
            <TableHead className="w-[300px]">
              <Skeleton className="h-4 w-24 bg-white/5" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-16 mx-auto bg-white/5" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-20 mx-auto bg-white/5" />
            </TableHead>
            <TableHead className="text-right pr-6">
              <Skeleton className="h-4 w-16 ml-auto bg-white/5" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i} className="border-white/5">
              <TableCell className="py-4">
                <Skeleton className="h-5 w-48 bg-white/5" />
              </TableCell>
              <TableCell className="py-4 text-center items-center flex justify-center">
                <Skeleton className="h-4 w-24 bg-white/5" />
              </TableCell>
              <TableCell className="py-4 text-center items-center justify-center">
                <div className="flex justify-center">
                  <Skeleton className="h-6 w-16 rounded-full bg-white/5" />
                </div>
              </TableCell>
              <TableCell className="py-4 text-right pr-6 items-center">
                <div className="flex justify-end gap-2">
                  <Skeleton className="h-8 w-8 rounded-md bg-white/5" />
                  <Skeleton className="h-8 w-8 rounded-md bg-white/5" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
