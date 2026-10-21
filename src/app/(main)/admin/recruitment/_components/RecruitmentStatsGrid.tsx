import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Clock, Star, CheckCircle, XCircle } from "lucide-react";

import { RecruitmentStats } from "@/constants/recruitment";

interface RecruitmentStatsGridProps {
  stats: RecruitmentStats;
}

export default function RecruitmentStatsGrid({
  stats,
}: RecruitmentStatsGridProps) {
  const cards = [
    {
      title: "Total",
      count: stats.total,
      icon: Users,
      color: "text-foreground",
    },
    {
      title: "Pending",
      count: stats.pending + stats.under_review,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Shortlisted",
      count: stats.shortlisted,
      icon: Star,
      color: "text-blue-500",
    },
    {
      title: "Accepted",
      count: stats.accepted,
      icon: CheckCircle,
      color: "text-emerald-500",
    },
    {
      title: "Rejected",
      count: stats.rejected,
      icon: XCircle,
      color: "text-rose-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.title} className="border-border/60 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-1 p-3.5">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {c.title}
              </CardTitle>
              <Icon className={`w-3.5 h-3.5 ${c.color}`} />
            </CardHeader>
            <CardContent className="p-3.5 pt-0">
              <div className="text-2xl font-bold">{c.count}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
