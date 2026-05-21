import {Suspense} from "react";
import {getActivityWorkshops} from "@/actions/workshop.action";
import {getCurrentUser} from "@/lib/auth";
import {redirect} from "next/navigation";
import {Button} from "@/components/ui/button";
import {Badge} from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {format} from "date-fns";
import {Edit, Eye} from "lucide-react";
import AdminActivitiesSkeleton from "./_components/AdminActivitiesSkeleton";

async function AdminActivitiesFetcher() {
  const {data: activities = []} = await getActivityWorkshops();

  return (
    <div className="bg-[#090A0F] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 bg-muted/30 hover:bg-muted/30">
            <TableHead className="w-[300px] h-12 uppercase text-[10px] tracking-wider text-muted-foreground">
              Activity Title
            </TableHead>
            <TableHead className="h-12 uppercase text-[10px] tracking-wider text-muted-foreground text-center">
              Dates
            </TableHead>
            <TableHead className="h-12 uppercase text-[10px] tracking-wider text-muted-foreground text-center">
              Gallery Images
            </TableHead>
            <TableHead className="text-right pr-6 h-12 uppercase text-[10px] tracking-wider text-muted-foreground">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {activities.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="h-24 text-center text-muted-foreground"
              >
                No past workshops available yet. Once a workshop is marked as
                past, it will appear here automatically.
              </TableCell>
            </TableRow>
          ) : (
            activities.map((activity) => (
              <TableRow
                key={activity._id}
                className="border-white/5 hover:bg-white/[0.02] transition-colors group"
              >
                <TableCell className="font-semibold text-foreground py-4">
                  <span className="line-clamp-1">{activity.title}</span>
                </TableCell>
                <TableCell className="py-4 text-center text-sm text-muted-foreground whitespace-nowrap">
                  {activity.start_date
                    ? format(new Date(activity.start_date), "MMM d, yyyy")
                    : "TBD"}
                </TableCell>
                <TableCell className="py-4 text-center">
                  <Badge
                    variant="outline"
                    className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                  >
                    {activity.gallery_images?.length || 0} Images
                  </Badge>
                </TableCell>
                <TableCell className="py-4 text-right pr-6">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      asChild
                    >
                      <Link href={`/activity/${activity.slug}`} target="_blank">
                        <Eye className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      asChild
                    >
                      <Link href={`/admin/activities/${activity._id}/edit`}>
                        <Edit className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default async function AdminActivitiesPage() {
  const {user} = await getCurrentUser();
  if (user?.role !== "admin") redirect("/");

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Activity Gallery
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage gallery images for past workshops and events.
          </p>
        </div>
      </div>

      <Suspense fallback={<AdminActivitiesSkeleton />}>
        <AdminActivitiesFetcher />
      </Suspense>
    </div>
  );
}
