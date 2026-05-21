import { Suspense } from "react";
import { getActivityWorkshops } from "@/actions/workshop.action";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import AdminActivitiesSkeleton from "./_components/AdminActivitiesSkeleton";
import ActivityTableRow from "./_components/ActivityTableRow";
import ActivityEmptyState from "./_components/ActivityEmptyState";
import { Images } from "lucide-react";

async function AdminActivitiesFetcher() {
  const { data: activities = [] } = await getActivityWorkshops();

  const totalImages = activities.reduce(
    (sum, a) => sum + (a.gallery_images?.length || 0),
    0
  );
  const activitiesWithImages = activities.filter(
    (a) => (a.gallery_images?.length || 0) > 0
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Activities"
          value={activities.length}
          description="Past workshops & events"
        />
        <StatCard
          label="With Gallery"
          value={activitiesWithImages}
          description="Have uploaded images"
          accent
        />
        <StatCard
          label="Total Images"
          value={totalImages}
          description="Across all galleries"
          className="hidden sm:flex"
        />
      </div>

      <div className="rounded-xl border border-border/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/40 bg-muted/20 hover:bg-muted/20">
              <TableHead className="pl-6 h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-full sm:w-[420px]">
                Activity
              </TableHead>
              <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden md:table-cell">
                Date
              </TableHead>
              <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:table-cell">
                Gallery
              </TableHead>
              <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right pr-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <td colSpan={4}>
                  <ActivityEmptyState />
                </td>
              </TableRow>
            ) : (
              activities.map((activity) => (
                <ActivityTableRow key={activity._id} activity={activity} />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function StatCard({ label, value, description, accent, className = "" }) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-xl border p-4 ${
        accent
          ? "border-primary/20 bg-primary/5"
          : "border-border/50 bg-muted/20"
      } ${className}`}
    >
      <span className="text-2xl font-bold tracking-tight">{value}</span>
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </div>
  );
}

export default async function AdminActivitiesPage() {
  const { user } = await getCurrentUser();
  if (user?.role !== "admin") redirect("/");

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Images className="size-4 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              Activity Gallery
            </h1>
          </div>
          <p className="text-sm text-muted-foreground pl-10">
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
