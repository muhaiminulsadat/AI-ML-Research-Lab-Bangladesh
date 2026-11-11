"use client";

import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface RecruitmentAdminFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  division: string;
  onDivisionChange: (division: string) => void;
}

const statusOptions = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

const divisionOptions = [
  { value: "all", label: "All Divisions" },
  { value: "research", label: "Research" },
  { value: "ict_engineering", label: "ICT" },
  { value: "operations_admin", label: "Operations" },
];

export default function RecruitmentAdminFilter({
  search,
  onSearchChange,
  status,
  onStatusChange,
  division,
  onDivisionChange,
}: RecruitmentAdminFilterProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
        <Input
          placeholder="Search applicants..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 pr-8 h-9 text-xs border-white/[0.08] bg-[#0c0d15] text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-white/20 rounded-lg"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-2.5 text-zinc-500 hover:text-zinc-300"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#0c0d15] p-0.5">
          {divisionOptions.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => onDivisionChange(d.value)}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-md transition-all active:scale-[0.97]",
                division === d.value
                  ? "bg-white/15 text-white shadow-xs font-semibold"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#0c0d15] p-0.5">
          {statusOptions.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => onStatusChange(s.value)}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-md transition-all active:scale-[0.97]",
                status === s.value
                  ? "bg-white/15 text-white shadow-xs font-semibold"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
