"use client";

import { Users, Clock, Star, CheckCircle, XCircle } from "lucide-react";
import { RecruitmentStats } from "@/constants/recruitment";

interface RecruitmentStatsGridProps {
  stats: RecruitmentStats;
  activeStatus?: string;
  onSelectStatus?: (status: string) => void;
}

export default function RecruitmentStatsGrid({
  stats,
  activeStatus = "all",
  onSelectStatus,
}: RecruitmentStatsGridProps) {
  const cards = [
    {
      id: "all",
      title: "Total",
      count: stats.total,
      icon: Users,
      color: "text-zinc-400",
      accent: "hover:border-white/20",
      activeRing: "ring-1 ring-white/30 border-white/30 bg-white/[0.04]",
    },
    {
      id: "pending",
      title: "Pending",
      count: stats.pending + stats.under_review,
      icon: Clock,
      color: "text-amber-400",
      accent: "hover:border-amber-500/30",
      activeRing: "ring-1 ring-amber-500/40 border-amber-500/40 bg-amber-500/[0.04]",
    },
    {
      id: "shortlisted",
      title: "Shortlisted",
      count: stats.shortlisted,
      icon: Star,
      color: "text-indigo-400",
      accent: "hover:border-indigo-500/30",
      activeRing: "ring-1 ring-indigo-500/40 border-indigo-500/40 bg-indigo-500/[0.04]",
    },
    {
      id: "accepted",
      title: "Accepted",
      count: stats.accepted,
      icon: CheckCircle,
      color: "text-emerald-400",
      accent: "hover:border-emerald-500/30",
      activeRing: "ring-1 ring-emerald-500/40 border-emerald-500/40 bg-emerald-500/[0.04]",
    },
    {
      id: "rejected",
      title: "Rejected",
      count: stats.rejected,
      icon: XCircle,
      color: "text-rose-400",
      accent: "hover:border-rose-500/30",
      activeRing: "ring-1 ring-rose-500/40 border-rose-500/40 bg-rose-500/[0.04]",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((c) => {
        const Icon = c.icon;
        const isActive = activeStatus === c.id;

        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelectStatus?.(c.id)}
            className={`rounded-xl border p-3.5 text-left transition-all active:scale-[0.98] cursor-pointer ${
              isActive
                ? c.activeRing
                : `border-white/[0.08] bg-[#0c0d15] ${c.accent}`
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">
                {c.title}
              </span>
              <Icon className={`h-3.5 w-3.5 ${c.color}`} />
            </div>
            <div className="mt-1.5 text-2xl font-bold tracking-tight text-white font-sans">
              {c.count}
            </div>
          </button>
        );
      })}
    </div>
  );
}
