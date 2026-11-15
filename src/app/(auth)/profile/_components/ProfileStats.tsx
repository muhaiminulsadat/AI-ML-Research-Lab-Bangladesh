import { BookOpen, CalendarDays, CircleCheck, Gauge, type LucideIcon } from "lucide-react";
import { formatMemberSince, type EnrollmentSummary } from "@/lib/profile";

type Stat = { icon: LucideIcon; value: string; label: string };

type ProfileStatsProps = {
  summary: EnrollmentSummary;
  joinedAt?: string | Date | null;
};

export default function ProfileStats({ summary, joinedAt }: ProfileStatsProps) {
  const since = formatMemberSince(joinedAt);
  const stats: Stat[] = [
    { icon: BookOpen, value: String(summary.enrolled), label: "courses" },
    { icon: CircleCheck, value: String(summary.completed), label: "completed" },
    { icon: Gauge, value: `${summary.avgProgress}%`, label: "avg progress" },
    ...(since ? [{ icon: CalendarDays, value: since, label: "member since" }] : []),
  ];

  return (
    <dl className="grid w-full grid-cols-2 gap-y-4 sm:flex sm:w-auto sm:items-center sm:gap-y-0">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col items-center px-2 text-center sm:border-l sm:px-5 sm:first:border-l-0 sm:first:pl-0"
        >
          <dt className="order-2 text-xs text-muted-foreground">{stat.label}</dt>
          <dd className="order-1 flex items-center gap-1.5 text-base font-semibold tabular-nums">
            <stat.icon className="size-4 text-muted-foreground" aria-hidden />
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
